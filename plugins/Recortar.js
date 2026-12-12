import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import { execFile } from 'child_process';
import { promisify } from 'util';

const execFileAsync = promisify(execFile);
const mp3Sessions = new Map();
const cropSessions = new Map();
const MODES = {
  '1': { name: 'Cuadrado 1:1', ratio: 1, width: 720, height: 720 },
  '2': { name: 'Vertical 9:16 (historias/reels)', ratio: 9 / 16, width: 720, height: 1280 },
  '3': { name: 'Original/libre (sin cambiar proporción)', ratio: null, width: null, height: null },
  '4': { name: 'Horizontal 16:9 (YouTube/pantalla)', ratio: 16 / 9, width: 1280, height: 720 },
  '5': { name: 'Retrato 4:5 (publicación)', ratio: 4 / 5, width: 720, height: 900 },
  '6': { name: 'Retrato 3:4', ratio: 3 / 4, width: 720, height: 960 },
  '7': { name: 'Horizontal 4:3 (clásico)', ratio: 4 / 3, width: 960, height: 720 },
  '8': { name: 'Horizontal 3:2 (foto)', ratio: 3 / 2, width: 1080, height: 720 },
  '9': { name: 'Vertical 2:3 (retrato)', ratio: 2 / 3, width: 720, height: 1080 },
  '10': { name: 'Panorámico 21:9', ratio: 21 / 9, width: 1260, height: 540 }
};
const cropHelp = `✂️ *RECORTAR MULTIMEDIA — FORMATOS DISPONIBLES*

Respondé al contenido con el comando correspondiente:
1. */recortar 1* — Cuadrado 1:1 (stickers, perfil).
2. */recortar 2* — Vertical 9:16 (historias y reels).
3. */recortar 3* — Original/libre (conserva el encuadre y proporción).
4. */recortar 4* — Horizontal 16:9 (YouTube y pantallas).
5. */recortar 5* — Retrato 4:5 (publicaciones).
6. */recortar 6* — Retrato 3:4.
7. */recortar 7* — Horizontal 4:3 (formato clásico).
8. */recortar 8* — Horizontal 3:2 (fotografía).
9. */recortar 9* — Vertical 2:3 (retrato).
10. */recortar 10* — Panorámico 21:9.

*Cómo usar:* respondé a una foto, video o sticker y escribí /recortar para ver esta guía; luego enviá el número elegido. También podés responder directamente con /recortar 4, por ejemplo.

Admite fotos, videos, stickers estáticos/animados y stickers con audio creados por /ss. Para audio/MP3, respondé al audio con /recortar mp3. Para cancelar una selección: /recortar cancelar.`;

function unwrap(message) {
  let m = message;
  for (let i = 0; i < 12 && m && typeof m === 'object'; i++) {
    if (m.audioStickerMessage?.message) { m = m.audioStickerMessage.message; continue; }
    const key = ['ephemeralMessage','viewOnceMessage','viewOnceMessageV2','viewOnceMessageV2Extension','documentWithCaptionMessage','editedMessage'].find(k => m[k]?.message);
    if (!key) break;
    m = m[key].message;
  }
  return m || {};
}

function findContextInfo(value, depth = 0) {
  if (!value || typeof value !== 'object' || depth > 8) return null;
  if (value.contextInfo?.quotedMessage) return value.contextInfo.quotedMessage;
  for (const child of Object.values(value)) {
    if (child && typeof child === 'object') {
      const found = findContextInfo(child, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

function detectMedia(content) {
  const m = unwrap(content || {});
  if (m.audioStickerMessage?.message?.stickerMessage) {
    const node = m.audioStickerMessage.message.stickerMessage;
    return { node, kind: 'sticker', dlType: 'sticker', mime: 'image/webp', animated: !!node.isAnimated, audioSticker: true };
  }
  if (m.stickerMessage) return { node: m.stickerMessage, kind: 'sticker', dlType: 'sticker', mime: 'image/webp', animated: !!m.stickerMessage.isAnimated };
  if (m.videoMessage) return { node: m.videoMessage, kind: 'video', dlType: 'video', mime: m.videoMessage.mimetype || 'video/mp4' };
  if (m.imageMessage) return { node: m.imageMessage, kind: 'image', dlType: 'image', mime: m.imageMessage.mimetype || 'image/jpeg' };
  if (m.audioMessage) return { node: m.audioMessage, kind: 'audio', dlType: 'audio', mime: m.audioMessage.mimetype || 'audio/ogg' };
  if (m.documentMessage) {
    const mime = String(m.documentMessage.mimetype || '').toLowerCase();
    if (mime.startsWith('video/')) return { node: m.documentMessage, kind: 'video', dlType: 'document', mime };
    if (mime.startsWith('image/')) return { node: m.documentMessage, kind: /webp/.test(mime) ? 'sticker' : 'image', dlType: 'document', mime, animated: false };
    if (mime.startsWith('audio/')) return { node: m.documentMessage, kind: 'audio', dlType: 'document', mime };
  }
  return null;
}

function getQuoted(msg, quotedMessage) {
  if (quotedMessage) return unwrap(quotedMessage.message || quotedMessage);
  return unwrap(findContextInfo(msg.message || {}) || {});
}

async function downloadMedia(conn, info) {
  let download = conn?.wa?.downloadContentFromMessage || global.wa?.downloadContentFromMessage;
  if (!download) {
    const mod = await import('@whiskeysockets/baileys');
    download = mod.downloadContentFromMessage || mod.default?.downloadContentFromMessage;
  }
  if (typeof download !== 'function') throw new Error('Baileys no expuso downloadContentFromMessage.');
  const stream = await download(info.node, info.dlType);
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const buffer = Buffer.concat(chunks);
  if (!buffer.length) throw new Error('El archivo multimedia llegó vacío.');
  return buffer;
}

function parseTime(value) {
  const s = String(value || '').trim();
  if (!/^\d+(?::[0-5]?\d){0,2}(?:\.\d{1,3})?$/.test(s)) return NaN;
  const parts = s.split(':').map(Number);
  if (parts.length === 1) return parts[0];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return parts[0] * 3600 + parts[1] * 60 + parts[2];
}
function fmtTime(seconds) {
  const n = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(n / 60)).padStart(2,'0')}:${String(n % 60).padStart(2,'0')}`;
}
async function probeDuration(file) {
  const { stdout } = await execFileAsync('ffprobe', ['-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',file], { timeout: 30000, maxBuffer: 1024 * 1024 });
  const duration = Number(String(stdout).trim());
  if (!Number.isFinite(duration) || duration <= 0) throw new Error('No pude determinar la duración del contenido.');
  return duration;
}

async function handleMp3(msg, ctx, quoted) {
  const { conn, text = '', command } = ctx;
  const chat = msg.key.remoteJid;
  const sender = msg.key.participant || msg.key.remoteJid;
  const key = `${conn?.user?.id || 'bot'}:${chat}:${sender}`;
  const parts = String(text).trim().split(/\s+/).filter(Boolean);
  const sub = (parts[1] || '').toLowerCase();
  let session = mp3Sessions.get(key);
  if (session && Date.now() - session.createdAt > 15 * 60 * 1000) {
    mp3Sessions.delete(key);
    session = null;
  }

  if (sub === 'fin' && session?.step === 'end') {
    const end = parseTime(parts[2]);
    if (!Number.isFinite(end)) return conn.sendMessage(chat, { text: '⏱️ Formato inválido. Escribí el final como `01:20` o `80` segundos usando `/recortar mp3 fin 01:20`.' }, { quoted: msg });
    if (end <= session.start) return conn.sendMessage(chat, { text: '⚠️ El final tiene que ser posterior al inicio. Volvé a indicar `/recortar mp3 fin 01:20`.' }, { quoted: msg });
    if (end > session.duration) return conn.sendMessage(chat, { text: `⚠️ El audio dura ${fmtTime(session.duration)}. El final no puede superar esa duración.` }, { quoted: msg });
    mp3Sessions.delete(key);
    let workDir;
    try {
      workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lucio-mp3-'));
      const input = path.join(workDir, 'audio.input');
      const output = path.join(workDir, 'fragmento.mp3');
      fs.writeFileSync(input, session.buffer);
      await execFileAsync('ffmpeg', ['-y','-ss',String(session.start),'-i',input,'-t',String(end - session.start),'-vn','-c:a','libmp3lame','-q:a','3','-ar','44100','-ac','2',output], { timeout: 180000, maxBuffer: 1024 * 1024 * 10 });
      const result = fs.readFileSync(output);
      if (!result.length) throw new Error('FFmpeg generó un archivo vacío.');
      return conn.sendMessage(chat, { audio: result, mimetype: 'audio/mpeg', fileName: 'audio-recortado.mp3', ptt: false }, { quoted: msg });
    } catch (e) {
      console.error('[recortar mp3]', e);
      return conn.sendMessage(chat, { text: `❌ No pude recortar el audio: ${e.message || e}` }, { quoted: msg });
    } finally { if (workDir) fs.rmSync(workDir, { recursive: true, force: true }); }
  }

  if (sub === 'inicio' && session?.step === 'start') {
    const start = parseTime(parts[2]);
    if (!Number.isFinite(start) || start >= session.duration) return conn.sendMessage(chat, { text: `⚠️ Inicio inválido. El audio dura ${fmtTime(session.duration)}. Indicá, por ejemplo: /recortar mp3 inicio 00:35` }, { quoted: msg });
    session.start = start;
    session.step = 'end';
    return conn.sendMessage(chat, { text: `✅ Inicio: *${fmtTime(start)}*.

Ahora indicá hasta dónde recortar. Podés escribir directamente 01:20 o usar /recortar mp3 fin 01:20.` }, { quoted: msg });
  }

  if (sub === 'fin' && !session) return conn.sendMessage(chat, { text: 'Primero respondé a un audio con `/recortar mp3` para iniciar el recorte.' }, { quoted: msg });

  if (sub === 'inicio' && !session) return conn.sendMessage(chat, { text: 'Primero respondé a un audio con `/recortar mp3` para iniciar el recorte.' }, { quoted: msg });

  if (sub === 'cancelar') {
    mp3Sessions.delete(key);
    return conn.sendMessage(chat, { text: '🗑️ Recorte de audio cancelado.' }, { quoted: msg });
  }

  const media = quoted || detectMedia(msg.message);
  if (!media || media.kind !== 'audio') return conn.sendMessage(chat, { text: '🎵 Para usar `/recortar mp3`, respondé directamente a un audio o archivo MP3 con ese comando.' }, { quoted: msg });
  let workDir;
  try {
    const buffer = await downloadMedia(conn, media);
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lucio-mp3-probe-'));
    const input = path.join(workDir, 'audio.input');
    fs.writeFileSync(input, buffer);
    const duration = await probeDuration(input);
    mp3Sessions.set(key, { buffer, duration, step: 'start', createdAt: Date.now() });
    return conn.sendMessage(chat, { text: `🎵 *RECORTAR MP3*

Audio detectado: *${fmtTime(duration)}*.

¿Desde qué minuto y segundo querés empezar?
Podés responder directamente 00:35 (mm:ss), 00:01:20 (hh:mm:ss) o usar /recortar mp3 inicio 00:35.

Después te voy a pedir el tiempo final. Para cancelar, escribí cancelar.` }, { quoted: msg });
  } catch (e) {
    console.error('[recortar mp3 init]', e);
    return conn.sendMessage(chat, { text: `❌ No pude preparar el audio: ${e.message || e}` }, { quoted: msg });
  } finally { if (workDir) fs.rmSync(workDir, { recursive: true, force: true }); }
}

function cropGeometry(width, height, ratio) {
  if (!ratio) return { left: 0, top: 0, width, height };
  let w = width, h = height;
  if (width / height > ratio) w = Math.max(1, Math.floor(height * ratio));
  else h = Math.max(1, Math.floor(width / ratio));
  return { left: Math.max(0, Math.floor((width - w) / 2)), top: Math.max(0, Math.floor((height - h) / 2)), width: w, height: h };
}

const handler = async (msg, ctx) => {
  const { conn, quotedMessage } = ctx;
  const chat = msg.key.remoteJid;
  const text = String(ctx.text || '').trim();
  const args = text.split(/\s+/).filter(Boolean);
  if ((args[0] || '').toLowerCase() === 'mp3') return handleMp3(msg, ctx, detectMedia(getQuoted(msg, quotedMessage)));

  const explicitMode = !!(args[0] && MODES[args[0]]);
  const modeKey = explicitMode ? args[0] : '1';
  const mode = MODES[modeKey];
  const direct = detectMedia(msg.message);
  const quoted = detectMedia(getQuoted(msg, quotedMessage));
  let media = direct || quoted;
  const sender = msg.key.participant || msg.key.remoteJid;
  const cropKey = `${conn?.user?.id || 'bot'}:${chat}:${sender}`;
  let cachedBuffer = null;
  let pendingCrop = cropSessions.get(cropKey);
  if (pendingCrop && Date.now() - pendingCrop.createdAt > 15 * 60 * 1000) {
    cropSessions.delete(cropKey);
    pendingCrop = null;
  }
  if ((args[0] || '').toLowerCase() === 'cancelar') {
    cropSessions.delete(cropKey);
    return conn.sendMessage(chat, { text: '🗑️ Selección de recorte cancelada.' }, { quoted: msg });
  }
  if (!media && pendingCrop && explicitMode) {
    media = pendingCrop.media;
    cachedBuffer = pendingCrop.buffer;
    cropSessions.delete(cropKey);
  }
  if (media && !explicitMode && !pendingCrop) {
    try {
      const buffer = await downloadMedia(conn, media);
      cropSessions.set(cropKey, { media, buffer, createdAt: Date.now() });
      return conn.sendMessage(chat, { text: `${cropHelp}\n\n⏳ Tenés 15 minutos para elegir. La selección queda vinculada al contenido que enviaste.` }, { quoted: msg });
    } catch (e) {
      return conn.sendMessage(chat, { text: `❌ No pude descargar el contenido para prepararlo: ${e.message || e}` }, { quoted: msg });
    }
  }
  if (!media) {
    return conn.sendMessage(chat, { text: cropHelp }, { quoted: msg });
  }

  let workDir;
  try {
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lucio-recortar-'));
    const input = path.join(workDir, `${crypto.randomBytes(8).toString('hex')}.input`);
    fs.writeFileSync(input, cachedBuffer || await downloadMedia(conn, media));
    try { await conn.sendMessage(chat, { react: { text: '✂️', key: msg.key } }); } catch {}

    const videoFilter = () => {
      const ratio = mode.ratio;
      const crop = ratio ? `crop=w='if(gt(iw/ih,${ratio}),trunc(ih*${ratio}/2)*2,trunc(iw/2)*2)':h='if(gt(iw/ih,${ratio}),trunc(ih/2)*2,trunc(iw/${ratio}/2)*2)':x='(iw-ow)/2':y='(ih-oh)/2'` : 'null';
      const scale = mode.width && mode.height
        ? `scale=${mode.width}:${mode.height}:flags=lanczos:force_divisible_by=2`
        : 'scale=1280:1280:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos';
      return `${crop},${scale},setsar=1,format=yuv420p`;
    };
    const sendVideo = async (source, caption) => {
      const output = path.join(workDir, 'recortado.mp4');
      await execFileAsync('ffmpeg', ['-y','-i',source,'-map','0:v:0','-map','0:a?','-vf',videoFilter(),'-fps_mode','vfr','-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-threads','2','-c:a','aac','-b:a','128k','-movflags','+faststart',output], { timeout: 600000, maxBuffer: 1024*1024*30 });
      const result = fs.readFileSync(output);
      if (!result.length) throw new Error('FFmpeg generó un video vacío.');
      await conn.sendMessage(chat, { video: result, mimetype: 'video/mp4', caption }, { quoted: msg });
    };

    if (media.kind === 'video') {
      await sendVideo(input, `✂️ Video recortado: ${mode.name}. Se conserva la duración original.`);
    } else {
      const sharpModule = await import('sharp');
      const sharp = sharpModule.default || sharpModule;
      // Abrir stickers como animación permite detectar todas sus páginas aunque Baileys
      // no haya marcado isAnimated en el mensaje.
      const isSticker = media.kind === 'sticker';
      const image = sharp(input, isSticker ? { animated: true } : {});
      const meta = await image.metadata();
      const height = meta.pageHeight || meta.height;
      if (!meta.width || !height) throw new Error('No pude leer las dimensiones del contenido.');
      const geometry = cropGeometry(meta.width, height, mode.ratio);
      const animated = isSticker && ((Number(meta.pages) || 1) > 1 || !!media.animated);

      if (isSticker && animated) {
        const durationMs = Array.isArray(meta.delay) && meta.delay.length
          ? meta.delay.reduce((sum, delay) => sum + Number(delay || 0), 0)
          : 0;
        const durationSeconds = durationMs / 1000;
        const targetWidth = mode.width || 512;
        const targetHeight = mode.height || 512;

        // Para stickers animados normales, Sharp conserva las páginas y sus
        // retardos directamente al escribir WebP. Evitamos el paso intermedio
        // WebP -> GIF -> WebP con FFmpeg, que era lento y podía perder frames.
        if (durationSeconds > 10) {
          const croppedGif = path.join(workDir, 'animacion-recortada.gif');
          await image.extract(geometry)
            .resize(targetWidth, targetHeight, {
              fit: 'contain',
              background: { r: 0, g: 0, b: 0, alpha: 0 },
              withoutEnlargement: false
            })
            .gif({
              loop: 0,
              ...(Array.isArray(meta.delay) && meta.delay.length ? { delay: meta.delay } : {})
            })
            .toFile(croppedGif);

          // WhatsApp no admite stickers animados tan largos; MP4 mantiene
          // toda la animación en lugar de cortar o descartar fotogramas.
          await sendVideo(croppedGif, `✂️ Animación larga recortada: ${mode.name}. Duración aproximada: ${Math.round(durationSeconds)} s. Se envía como video para conservar toda la animación.`);
        } else {
          const croppedWebp = path.join(workDir, 'recortado.webp');
          await image.extract(geometry)
            .resize(targetWidth, targetHeight, {
              fit: 'contain',
              background: { r: 0, g: 0, b: 0, alpha: 0 },
              withoutEnlargement: false
            })
            .webp({
              quality: 75,
              effort: 2,
              loop: 0,
              ...(Array.isArray(meta.delay) && meta.delay.length ? { delay: meta.delay } : {})
            })
            .toFile(croppedWebp);

          const result = fs.readFileSync(croppedWebp);
          if (!result.length) throw new Error('No se pudo generar el sticker animado recortado.');
          await conn.sendMessage(chat, { sticker: result }, { quoted: msg });
        }
      } else if (isSticker) {
        const result = await image.extract(geometry)
          .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .webp({ quality: 75, effort: 4 }).toBuffer();
        await conn.sendMessage(chat, { sticker: result }, { quoted: msg });
      } else {
        const result = await image.extract(geometry).jpeg({ quality: 88, mozjpeg: true }).toBuffer();
        await conn.sendMessage(chat, { image: result, caption: `✂️ Imagen recortada: ${mode.name}.` }, { quoted: msg });
      }
    }
    try { await conn.sendMessage(chat, { react: { text: '✅', key: msg.key } }); } catch {}
  } catch (e) {
    console.error('[recortar]', e);
    await conn.sendMessage(chat, { text: `❌ No pude recortar el contenido: ${e.message || e}` }, { quoted: msg });
  } finally { if (workDir) fs.rmSync(workDir, { recursive: true, force: true }); }
};

// Captura las respuestas de texto sin prefijo durante el flujo interactivo de MP3.
// El núcleo principal y el de subbots llaman este hook solo cuando no hay comando.
handler.onMessage = async (msg, { conn, messageText }) => {
  const chat = msg?.key?.remoteJid;
  const sender = msg?.key?.participant || chat;
  const key = `${conn?.user?.id || 'bot'}:${chat}:${sender}`;
  const session = mp3Sessions.get(key);
  if (!session) return false;
  if (Date.now() - session.createdAt > 15 * 60 * 1000) {
    mp3Sessions.delete(key);
    return false;
  }
  const value = String(messageText || msg?.message?.conversation || msg?.message?.extendedTextMessage?.text || '').trim();
  if (!value) return false;
  if (/^(cancelar|cancel|salir)$/i.test(value)) {
    mp3Sessions.delete(key);
    await conn.sendMessage(chat, { text: '🗑️ Recorte de audio cancelado.' }, { quoted: msg });
    return true;
  }
  const commandText = session.step === 'start' ? `mp3 inicio ${value}` : `mp3 fin ${value}`;
  await handleMp3(msg, { conn, text: commandText }, null);
  return true;
};

handler.command = ['recortar', 'recorta'];
export default handler;
