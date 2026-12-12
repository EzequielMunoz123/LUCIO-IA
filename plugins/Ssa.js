import { fileURLToPath as __fileURLToPath } from 'url';
const __filename = __fileURLToPath(import.meta.url);
const __dirname = __filename.substring(0, __filename.lastIndexOf('/'));
// plugins/Ssa.js — Sticker (estático o animado) con audio complementario
// Comandos: .ssa / .ss
//
// Crea un sticker que suena al tocarlo (máx. 60 s de audio, igual al largo del sticker), con la misma
// leyenda del comando .s (quién lo mandó hacer, bot creador y fecha).
//
//  • Video  → sticker animado con el audio del propio video (todo en 1 paso).
//  • Imagen / sticker → abre una sesión de 60 s; manda o responde un
//    audio / nota de voz / video y el bot lo pega al sticker.
//  • Imagen con .ssa respondiendo a un audio → se une directo.
//
// Basado en "Audio Sticker" de Nimzz, adaptado a LUCIO-IA 1.5.0.
import fs from 'fs';
import path from 'path';
import Crypto from 'crypto';
import { execFile } from 'child_process';
import { promisify } from 'util';
import webp from 'node-webpmux';
import { canal } from "../disenos.js";

const execFileAsync = promisify(execFile);
const MAX_DURATION = 60;      // segundos máximos de audio / video
const SESSION_SECONDS = 60;   // tiempo para mandar el audio
const MAX_STICKER_BYTES = 900 * 1024;

// === Carpeta temporal ===
const tempFolder = path.join(__dirname, "../tmp/");
if (!fs.existsSync(tempFolder)) fs.mkdirSync(tempFolder, { recursive: true });

// Sesiones activas: "chat:remitente" → { stickerBuffer, isAnimated, conn, ... }
const sessions = new Map();
// Sockets (bot principal / subbots) que ya tienen el listener de audio
const listening = new WeakSet();

// === Baileys (import dinámico, igual que otros plugins) ===
let baileysMod = null;
async function getBaileys() {
  if (baileysMod) return baileysMod;
  const mod = await import("@whiskeysockets/baileys");
  baileysMod = mod.default && Object.keys(mod).length === 1 ? mod.default : mod;
  return baileysMod;
}

// === Helpers ===
function randomFileName(ext) {
  return `${Crypto.randomBytes(6).readUIntLE(0, 6).toString(36)}.${ext}`;
}

function unwrapMessage(m) {
  let n = m;
  const wrappers = [
    "ephemeralMessage", "viewOnceMessage", "viewOnceMessageV2",
    "viewOnceMessageV2Extension", "documentWithCaptionMessage",
    "editedMessage", "deviceSentMessage", "groupMentionedMessage"
  ];
  for (let i = 0; i < 10 && n && typeof n === "object"; i++) {
    let next = null;
    for (const key of wrappers) {
      const candidate = n?.[key]?.message;
      if (candidate && typeof candidate === "object") { next = candidate; break; }
    }
    if (!next) break;
    n = next;
  }
  return n && typeof n === "object" ? n : {};
}

function getContextInfo(content) {
  // Baileys puede colocar contextInfo en extendedTextMessage, captions,
  // botones o dentro de uno o más wrappers. Buscarlo sin asumir un único nivel.
  const queue = [{ value: content, depth: 0 }];
  const seen = new Set();
  while (queue.length) {
    const { value, depth } = queue.shift();
    if (!value || typeof value !== "object" || seen.has(value) || depth > 7) continue;
    seen.add(value);
    if (value.contextInfo && typeof value.contextInfo === "object") return value.contextInfo;
    for (const [key, child] of Object.entries(value)) {
      if (key === "contextInfo") continue;
      if (child && typeof child === "object") queue.push({ value: child, depth: depth + 1 });
    }
  }
  return null;
}

function getQuotedContent(contextInfo) {
  if (!contextInfo?.quotedMessage) return null;
  let quoted = contextInfo.quotedMessage;
  // Algunos adaptadores envuelven el mensaje citado en { message: ... }.
  if (quoted.message && typeof quoted.message === "object" && !detectMedia(quoted)) {
    quoted = quoted.message;
  }
  return unwrapMessage(quoted);
}

function getText(content) {
  return String(
    content?.conversation ||
    content?.extendedTextMessage?.text ||
    content?.imageMessage?.caption ||
    content?.videoMessage?.caption ||
    content?.documentMessage?.caption ||
    ""
  ).trim();
}

// Detecta qué media trae un mensaje (ya desenvuelto)
function detectMedia(content) {
  if (!content) return null;
  if (content.videoMessage) {
    const n = content.videoMessage;
    return { kind: "video", node: n, dlType: "video", mime: n.mimetype || "video/mp4", seconds: Number(n.seconds || 0) };
  }
  if (content.imageMessage) {
    return { kind: "image", node: content.imageMessage, dlType: "image", mime: content.imageMessage.mimetype || "image/jpeg", seconds: 0 };
  }
  if (content.stickerMessage) {
    return { kind: "webp", node: content.stickerMessage, dlType: "sticker", mime: "image/webp", seconds: 0, isAnimated: !!content.stickerMessage.isAnimated };
  }
  if (content.audioMessage) {
    const n = content.audioMessage;
    return { kind: "audio", node: n, dlType: "audio", mime: n.mimetype || "audio/ogg", seconds: Number(n.seconds || 0) };
  }
  if (content.documentMessage) {
    const n = content.documentMessage;
    const mime = String(n.mimetype || "").toLowerCase();
    if (/^audio\//.test(mime)) return { kind: "audio", node: n, dlType: "document", mime, seconds: 0 };
    if (/^video\//.test(mime)) return { kind: "video", node: n, dlType: "document", mime, seconds: 0 };
    if (/^image\//.test(mime)) return { kind: /webp/.test(mime) ? "webp" : "image", node: n, dlType: "document", mime, seconds: 0 };
  }
  return null;
}

const isVisual = (i) => i && (i.kind === "image" || i.kind === "video" || i.kind === "webp");
const isAudioish = (i) => i && (i.kind === "audio" || i.kind === "video");

async function downloadMedia(conn, info) {
  let downloadContentFromMessage = conn?.wa?.downloadContentFromMessage || global.wa?.downloadContentFromMessage;
  if (!downloadContentFromMessage) downloadContentFromMessage = (await getBaileys()).downloadContentFromMessage;
  if (typeof downloadContentFromMessage !== "function") {
    throw new Error("Baileys no expuso downloadContentFromMessage.");
  }
  const stream = await downloadContentFromMessage(info.node, info.dlType);
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  const result = Buffer.concat(chunks);
  if (!result.length) throw new Error(`La descarga de ${info.kind} llegó vacía.`);
  return result;
}

function audioExt(info) {
  if (info.kind === "video") return "mp4";
  if (/ogg|opus/i.test(info.mime)) return "ogg";
  if (/mp4|m4a|aac/i.test(info.mime)) return "m4a";
  if (/wav/i.test(info.mime)) return "wav";
  return "mp3";
}

// === Leyenda (misma lógica que el comando .s) ===
function stickerMetadata(msg) {
  const senderName = msg.pushName || "Usuario Desconocido";
  const fecha = new Date();
  const fechaStr = `${fecha.getDate()}/${fecha.getMonth() + 1}/${fecha.getFullYear()} ${fecha.getHours()}:${fecha.getMinutes()}`;
  return {
    packname: `🎄✨ Lo Mandó Hacer: ${senderName} ✨🎄`,
    author: `🦋Bot: 🎄❦LUCIO-IA 1.5.0❦🎄
🎁 Creador: eze.mz 💻
📅 ${fechaStr}`,
    categories: ["🔊"],
  };
}

async function addExif(webpBuffer, metadata) {
  const json = {
    "sticker-pack-id": "lucio-ia-1.5.0-navidad-2026-ssa",
    "sticker-pack-name": metadata.packname,
    "sticker-pack-publisher": metadata.author,
    emojis: metadata.categories || [""],
  };

  const exifAttr = Buffer.from([
    0x49, 0x49, 0x2A, 0x00,
    0x08, 0x00, 0x00, 0x00,
    0x01, 0x00, 0x41, 0x57,
    0x07, 0x00, 0x00, 0x00,
    0x00, 0x00, 0x16, 0x00,
    0x00, 0x00
  ]);

  const jsonBuff = Buffer.from(JSON.stringify(json), "utf-8");
  const exif = Buffer.concat([exifAttr, jsonBuff]);
  exif.writeUIntLE(jsonBuff.length, 14, 4);

  const img = new webp.Image();
  await img.load(webpBuffer);
  img.exif = exif;
  const finalBuffer = await img.save(null);
  if (finalBuffer.length > MAX_STICKER_BYTES) throw new Error("El sticker supera el límite de WhatsApp después de agregar los metadatos.");
  return finalBuffer;
}

function isWebpAnimated(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 22) return false;
  if (buf.toString("ascii", 12, 16) === "VP8X" && (buf[20] & 0x02) !== 0) return true;
  return buf.includes(Buffer.from("ANMF"));
}

// === Conversión a webp ===
// Encuadre cuadrado sin cortar el contenido: fondo ampliado y desenfocado + imagen completa.
function squareFilter(size = 512, crop = null, fps = null) {
  const foreground = crop ? "crop=" + crop.w + ":" + crop.h + ":" + crop.x + ":" + crop.y + "," : "";
  const rate = fps ? ",fps=" + fps : "";
  return "[0:v]split=2[bg][fg];[bg]scale=" + size + ":" + size + ":force_original_aspect_ratio=increase,crop=" + size + ":" + size + ",gblur=sigma=22[bg];[fg]" + foreground + "scale=" + size + ":" + size + ":force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2" + rate + ",setsar=1[out]";
}

async function detectVideoBorders(input) {
  try {
    const { stderr = "" } = await execFileAsync("ffmpeg", ["-hide_banner", "-t", "2", "-i", input, "-vf", "cropdetect=limit=0.08:round=2:reset=0", "-an", "-f", "null", "-"], { maxBuffer: 1024 * 1024 * 8, timeout: 20000 });
    const matches = [...String(stderr).matchAll(/crop=(\d+):(\d+):(\d+):(\d+)/g)];
    if (!matches.length) return null;
    const [w, h, x, y] = matches[matches.length - 1].slice(1).map(Number);
    const probe = await execFileAsync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=s=x:p=0", input], { maxBuffer: 1024 * 1024, timeout: 15000 });
    const [sw, sh] = String(probe.stdout || "").trim().split("x").map(Number);
    if (!sw || !sh || !w || !h || w * h < sw * sh * 0.78) return null;
    if (w > sw || h > sh || x < 0 || y < 0 || x + w > sw || y + h > sh) return null;
    return { w, h, x, y };
  } catch { return null; }
}

async function imageToWebp(media) {
  const tmpIn = path.join(tempFolder, randomFileName("jpg"));
  const tmpOut = path.join(tempFolder, randomFileName("webp"));
  try {
    fs.writeFileSync(tmpIn, media);
    await execFileAsync("ffmpeg", [
      "-y", "-i", tmpIn,
      "-filter_complex", squareFilter(512),
      "-map", "[out]",
      "-c:v", "libwebp", "-lossless", "0", "-q:v", "80",
      "-frames:v", "1", "-an",
      tmpOut
    ]);
    return fs.readFileSync(tmpOut);
  } finally {
    fs.rmSync(tmpIn, { force: true });
    fs.rmSync(tmpOut, { force: true });
  }
}

async function detectarFpsFuente(input) {
  try {
    const { stdout } = await execFileAsync("ffprobe", [
      "-v", "error", "-select_streams", "v:0",
      "-show_entries", "stream=avg_frame_rate",
      "-of", "default=noprint_wrappers=1:nokey=1", input
    ], { maxBuffer: 1024 * 1024 });
    const valor = String(stdout || "").trim().split(/\s+/)[0];
    if (!valor || valor === "0/0" || valor === "N/A") return 30;
    const [a, b] = valor.split("/").map(Number);
    const fps = b ? a / b : a;
    return Number.isFinite(fps) && fps > 0 ? fps : 30;
  } catch {
    // Si ffprobe no está instalado, no inventamos 60 FPS.
    return 30;
  }
}

export async function videoToWebp(media, seconds = MAX_DURATION, maxBytes = MAX_STICKER_BYTES - 24 * 1024) {
  const tmpIn = path.join(tempFolder, randomFileName("mp4"));
  const tmpOut = path.join(tempFolder, randomFileName("webp"));
  try {
    fs.writeFileSync(tmpIn, media);
    const duracion = Math.max(0.1, Math.min(MAX_DURATION, Number(seconds) || MAX_DURATION));

    // Dos primeras pasadas priorizan calidad visual: 512px/q48 y 448px/q42,
    // ambas a 30 FPS. Si no alcanzan el peso objetivo, recién entonces
    // comienza la compresión más fuerte. Se conserva la duración completa.
    const intentos = [
      { size: 512, fps: 30, q: 48, etapa: "calidad media 1/2" },
      { size: 448, fps: 30, q: 42, etapa: "calidad media 2/2" },
      { size: 384, fps: 30, q: 34, etapa: "compresión 1" },
      { size: 320, fps: 30, q: 30, etapa: "compresión 2" },
      { size: 256, fps: 30, q: 26, etapa: "compresión 3" },
      { size: 224, fps: 30, q: 22, etapa: "compresión 4" },
      { size: 192, fps: 30, q: 18, etapa: "compresión 5" },
      // Solo si aún excede el límite se baja la tasa de cuadros, no la duración.
      { size: 192, fps: 25, q: 18, etapa: "rescate 25 FPS" },
      { size: 192, fps: 20, q: 16, etapa: "rescate 20 FPS" },
      { size: 160, fps: 20, q: 14, etapa: "rescate 160px" },
      { size: 160, fps: 15, q: 12, etapa: "rescate 15 FPS" },
      { size: 128, fps: 15, q: 10, etapa: "último recurso" }
    ];

    let menorTamano = Infinity;
    let menorConfig = null;
    let ultimoError = null;

    for (const intento of intentos) {
      try {
        fs.rmSync(tmpOut, { force: true });
        await execFileAsync("ffmpeg", [
          "-hide_banner", "-loglevel", "error", "-y",
          "-threads", "2", "-filter_threads", "2", "-i", tmpIn,
          "-t", String(duracion),
          "-vf", `fps=${intento.fps},scale=${intento.size}:${intento.size}:force_original_aspect_ratio=increase:flags=fast_bilinear,crop=${intento.size}:${intento.size},setsar=1`,
          "-c:v", "libwebp", "-lossless", "0", "-compression_level", "6",
          "-q:v", String(intento.q), "-loop", "0", "-preset", "picture",
          "-an", "-fps_mode", "passthrough", tmpOut
        ], { maxBuffer: 1024 * 1024 * 12, timeout: 90000, killSignal: "SIGKILL" });

        const candidate = fs.readFileSync(tmpOut);
        if (candidate.length && candidate.length < menorTamano) {
          menorTamano = candidate.length;
          menorConfig = intento;
        }
        if (candidate.length && candidate.length <= maxBytes) {
          console.log(`[ss/ssl] WebP: ${intento.etapa}; ${intento.fps}fps, ${intento.size}px, q${intento.q}, ${candidate.length}/${maxBytes} bytes; duración ${duracion.toFixed(2)}s`);
          return candidate;
        }
        console.log(`[ss/ssl] ${intento.etapa}: ${candidate.length} bytes (${intento.size}px/${intento.fps}fps/q${intento.q}); no entra, probando siguiente nivel.`);
      } catch (e) {
        ultimoError = e;
        console.warn(`[ss/ssl] Falló ${intento.etapa}: `, e.message);
      }
    }

    if (Number.isFinite(menorTamano)) {
      const mejor = menorConfig || {};
      throw new Error(`El WebP supera el límite de WhatsApp incluso después de la compresión progresiva. Menor tamaño: ${Math.ceil(menorTamano / 1024)} KB; objetivo: ${Math.ceil(maxBytes / 1024)} KB. Mejor intento: ${mejor.size}px, ${mejor.fps} FPS, calidad ${mejor.q}. Se conservó la duración de ${duracion.toFixed(2)}s.`);
    }
    const detalle = ultimoError
      ? String(ultimoError.stderr || ultimoError.message || ultimoError).replace(/\\s+/g, " ").trim().slice(-1800)
      : "FFmpeg no produjo un archivo.";
    throw new Error(`Falló la conversión WebP: ${detalle}`);
  } finally {
    fs.rmSync(tmpIn, { force: true });
    fs.rmSync(tmpOut, { force: true });
  }
}
async function buildSticker(buffer, kind, metadata, seconds = MAX_DURATION) {
  let raw = buffer;
  if (kind === "video") raw = await videoToWebp(buffer, seconds);
  else if (kind === "image") raw = await imageToWebp(buffer);
  return await addExif(raw, metadata);
}

// === Audio → OGG/Opus (nota de voz) ===
function parseFfmpegDuration(stderr) {
  const matches = [...String(stderr || "").matchAll(/time=(\d+):(\d+):(\d+(?:\.\d+)?)/g)];
  if (!matches.length) return 0;
  const last = matches[matches.length - 1];
  const sec = Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3]);
  return Number.isFinite(sec) ? sec : 0;
}

async function toOggOpus(buffer, ext, maxSeconds = MAX_DURATION, padToDuration = false) {
  const tmpIn = path.join(tempFolder, randomFileName(ext));
  const tmpOut = path.join(tempFolder, randomFileName("ogg"));
  try {
    fs.writeFileSync(tmpIn, buffer);

    // Comprobar primero que exista una pista real; no confundir un fallo de FFmpeg
    // con un video sin audio.
    const probe = await execFileAsync("ffprobe", [
      "-v", "error", "-select_streams", "a:0",
      "-show_entries", "stream=index", "-of", "csv=p=0", tmpIn
    ], { maxBuffer: 1024 * 1024, timeout: 30000 }).catch(() => ({ stdout: "" }));
    if (!String(probe.stdout || "").trim()) throw new Error("NO_AUDIO");

    const duration = Math.max(0.1, Math.min(MAX_DURATION, Number(maxSeconds) || MAX_DURATION));
    const audioFilter = padToDuration
      ? `aresample=48000:async=1:first_pts=0,apad=whole_dur=${duration},atrim=start=0:duration=${duration},asetpts=N/SR/TB`
      : `aresample=48000:async=1:first_pts=0,atrim=duration=${duration},asetpts=N/SR/TB`;

    let stderr = "";
    try {
      ({ stderr } = await execFileAsync("ffmpeg", [
        "-hide_banner", "-loglevel", "warning", "-y", "-i", tmpIn,
        "-t", String(duration), "-vn", "-map", "0:a:0",
        "-af", audioFilter,
        "-c:a", "libopus", "-b:a", "48k", "-vbr", "on",
        "-compression_level", "10", "-ac", "1", "-ar", "48000",
        "-application", "audio", "-frame_duration", "20",
        "-avoid_negative_ts", "make_zero", "-map_metadata", "-1",
        "-f", "ogg", tmpOut
      ], { maxBuffer: 1024 * 1024 * 20, timeout: 120000, killSignal: "SIGKILL" }));
    } catch (e) {
      const detail = String(e?.stderr || e?.message || e).replace(/\\s+/g, " ").trim().slice(-1200);
      throw new Error("Falló la conversión del audio a Opus: " + detail);
    }

    const ogg = fs.readFileSync(tmpOut);
    if (!ogg || ogg.length < 200) throw new Error("La conversión Opus produjo un archivo vacío o incompleto.");

    let encodedSeconds = parseFfmpegDuration(stderr);
    try {
      const measured = await execFileAsync("ffprobe", [
        "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", tmpOut
      ], { maxBuffer: 1024 * 1024, timeout: 30000 });
      const value = Number(String(measured.stdout || "").trim());
      if (Number.isFinite(value) && value > 0) encodedSeconds = value;
    } catch {}

    if (padToDuration && (!encodedSeconds || Math.abs(encodedSeconds - duration) > 0.35)) {
      throw new Error(`El audio convertido quedó desincronizado: ${encodedSeconds ? encodedSeconds.toFixed(2) : "duración desconocida"}s de ${duration.toFixed(2)}s.`);
    }
    return { ogg, realSeconds: encodedSeconds };
  } finally {
    fs.rmSync(tmpIn, { force: true });
    fs.rmSync(tmpOut, { force: true });
  }
}
// El audio del sticker NO es nota de voz: va como audio normal (ptt: false),
// igual que los stickers con sonido que manda WhatsApp.
// maxSeconds = lo que dura el sticker (video animado), así el audio se ajusta a él.
export async function buildAudioMessage(conn, buffer, ext, fallbackSeconds = 0, maxSeconds = MAX_DURATION, padToDuration = false) {
  const { prepareWAMessageMedia } = await getBaileys();
  // FFmpeg recibe el límite decimal real; no truncar/ redondear la duración.
  const limit = Math.max(0.1, Math.min(MAX_DURATION, Number(maxSeconds) || MAX_DURATION));
  const { ogg, realSeconds } = await toOggOpus(buffer, ext, limit, padToDuration);
  // El audio se sube cifrado a WhatsApp y se adjunta al protobuf del sticker.
  const prepared = await prepareWAMessageMedia(
    { audio: ogg, mimetype: "audio/ogg; codecs=opus", ptt: false },
    { upload: conn.waUploadToServer }
  );
  const audioMessage = prepared?.audioMessage;
  if (!audioMessage) throw new Error("WhatsApp no aceptó la subida del audio.");
  const sec = padToDuration ? limit : realSeconds > 0 ? realSeconds : fallbackSeconds > 0 ? fallbackSeconds : 5;
  // El campo seconds es entero en el protocolo, pero el archivo Opus conserva
  // la duración decimal completa generada por FFmpeg.
  audioMessage.seconds = Math.max(1, Math.min(Math.ceil(limit), Math.ceil(sec)));
  audioMessage.ptt = false;
  audioMessage.mimetype = "audio/ogg; codecs=opus";
  return audioMessage;
}

// === Parche de proto: stickerMessage.audioMessage (26) y audioStickerMessage (134) ===
// ultra-baileys no conoce estos dos campos; se añaden al codificador:
//   StickerMessage.audioMessage -> campo 26  (tag 210  = 26 << 3 | 2)
//   Message.audioStickerMessage -> campo 134 (tag 1074 = 134 << 3 | 2, FutureProofMessage)
function patchProto(p) {
  const M = p?.Message;
  if (!M || M.__lucioAudioStickerPatched) return;
  if (!M.StickerMessage || !M.AudioMessage || !M.FutureProofMessage) return;

  // Algunas revisiones recientes de ultra-baileys ya incluyen ambos campos.
  // No volver a agregarlos si el esquema ya los conoce: se duplicarían en el protobuf.
  if ("audioMessage" in M.StickerMessage.prototype && "audioStickerMessage" in M.prototype) {
    M.__lucioAudioStickerPatched = true;
    return;
  }
  const prevStickerEncode = M.StickerMessage.encode;
  M.StickerMessage.encode = function (message, writer) {
    const w = prevStickerEncode.call(this, message, writer);
    if (message?.audioMessage != null) {
      M.AudioMessage.encode(message.audioMessage, w.uint32(210).fork()).ldelim();
    }
    return w;
  };

  const prevMsgEncode = M.encode;
  M.encode = function (message, writer) {
    const w = prevMsgEncode.call(this, message, writer);
    if (message?.audioStickerMessage != null) {
      M.FutureProofMessage.encode(message.audioStickerMessage, w.uint32(1074).fork()).ldelim();
    }
    return w;
  };

  M.__lucioAudioStickerPatched = true;
}

async function ensurePatched() {
  const mod = await getBaileys();
  patchProto(mod?.proto);
  if (mod?.default?.proto && mod.default.proto !== mod.proto) patchProto(mod.default.proto);
}

// Donde termina el primer fotograma (chunk ANMF) de un webp animado.
function firstFrameLength(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12 || buf.toString("ascii", 0, 4) !== "RIFF") return null;
  let offset = 12;
  while (offset + 8 <= buf.length) {
    const fourcc = buf.toString("ascii", offset, offset + 4);
    const size = buf.readUInt32LE(offset + 4);
    offset += 8 + size + (size % 2);
    if (fourcc === "ANMF") return offset;
  }
  return null;
}

// Duración real de un video (para que el audio dure lo mismo que el sticker).
export async function videoSeconds(buffer, fallback = 0) {
  const tmpIn = path.join(tempFolder, randomFileName("mp4"));
  try {
    fs.writeFileSync(tmpIn, buffer);
    const args = ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=duration", "-of", "default=noprint_wrappers=1:nokey=1", tmpIn];
    let { stdout } = await execFileAsync("ffprobe", args, { maxBuffer: 1024 * 1024, timeout: 30000 });
    let sec = Number(String(stdout || "").trim().split(/\\s+/)[0]);
    if (!Number.isFinite(sec) || sec <= 0) {
      ({ stdout } = await execFileAsync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", tmpIn], { maxBuffer: 1024 * 1024, timeout: 30000 }));
      sec = Number(String(stdout || "").trim());
    }
    return Number.isFinite(sec) && sec > 0 ? Math.min(MAX_DURATION, sec) : fallback;
  } catch { return fallback; }
  finally { fs.rmSync(tmpIn, { force: true }); }
}

// Forma en el cable (la de los stickers con sonido de WhatsApp):
//   { audioStickerMessage: { message: { stickerMessage: { ...sticker, audioMessage } } },
//     messageContextInfo: { messageSecret } }
export async function sendAudioSticker(conn, chatId, stickerBuffer, isAnimated, audioMessage, quoted = null) {
  await ensurePatched();
  const { prepareWAMessageMedia, generateMessageIDV2, generateMessageID } = await getBaileys();
  const prepared = await prepareWAMessageMedia(
    { sticker: stickerBuffer },
    { upload: conn.waUploadToServer }
  );
  const sticker = prepared?.stickerMessage;
  if (!sticker) throw new Error("WhatsApp no aceptó la subida del sticker.");

  sticker.isAnimated = Boolean(isAnimated);
  const frame = isAnimated ? firstFrameLength(stickerBuffer) : null;
  if (frame) sticker.firstFrameLength = frame;
  if (quoted?.key?.id && quoted.message) {
    sticker.contextInfo = {
      stanzaId: quoted.key.id,
      participant: quoted.key.participant || quoted.key.remoteJid || undefined,
      quotedMessage: quoted.message,
    };
  }

  // El audio viaja DENTRO del StickerMessage (campo 26),
  // envuelto en Message.audioStickerMessage (campo 134).
  sticker.audioMessage = { ...audioMessage, mimetype: "audio/ogg; codecs=opus", ptt: false };
  const payload = {
    audioStickerMessage: { message: { stickerMessage: sticker } },
    messageContextInfo: { messageSecret: Crypto.randomBytes(32) }
  };
  const messageId = typeof generateMessageIDV2 === "function"
    ? generateMessageIDV2(conn.user?.id)
    : typeof generateMessageID === "function" ? generateMessageID() : undefined;

  if (typeof conn.relayMessage !== "function") throw new Error("Este socket no tiene relayMessage; no se puede enviar el sticker con audio integrado.");
  console.log(`[ssa] Enviando sticker con audio integrado (${stickerBuffer.length} bytes WebP)...`);
  await conn.relayMessage(chatId, payload, messageId ? { messageId } : {});
  console.log("[ssa] relayMessage terminó sin error (entrega de WhatsApp aún no confirmada).");
}

// === Sesiones ===
const react = (conn, msg, text) =>
  conn.sendMessage(msg.key.remoteJid, { react: { text, key: msg.key } }).catch(() => {});

const say = (conn, msg, text) =>
  conn.sendMessage(msg.key.remoteJid, { contextInfo: canal(), text }, { quoted: msg }).catch(() => {});

function sessionKey(msg) {
  const chat = msg.key.remoteJid;
  const sender = msg.key.participant || msg.participant || chat;
  return `${chat}:${String(sender).split(":")[0].split("@")[0]}`;
}

function clearSession(key) {
  const s = sessions.get(key);
  if (s?.timer) clearTimeout(s.timer);
  sessions.delete(key);
}

function startSession(conn, msg, stickerBuffer, isAnimated, pref, command, visualSeconds = MAX_DURATION) {
  const key = sessionKey(msg);
  clearSession(key);
  attachListener(conn);

  const timer = setTimeout(() => {
    if (!sessions.has(key)) return;
    sessions.delete(key);
    say(conn, msg,
      `⏰ *Se acabó el tiempo del sticker con audio.*\n\n` +
      `Pasaron ${SESSION_SECONDS} segundos sin recibir audio. Vuelve a usar *${pref}${command}* si quieres intentarlo otra vez.`
    );
  }, SESSION_SECONDS * 1000);

  sessions.set(key, {
    conn,
    stickerBuffer,
    isAnimated,
    visualSeconds,
    expiresAt: Date.now() + SESSION_SECONDS * 1000,
    processing: false,
    timer
  });

  return say(conn, msg,
    `🔊 *STICKER CON AUDIO*\n\n` +
    `✅ Ya guardé tu sticker (${isAnimated ? "animado" : "estático"}).\n` +
    `⏳ Tienes *${SESSION_SECONDS} segundos* para:\n\n` +
    `1️⃣ Mandar un *audio, nota de voz o video* aquí, o\n` +
    `2️⃣ Responder a un audio con *${pref}${command}*\n\n` +
    `🎧 Máximo *${MAX_DURATION} segundos* de audio.\n` +
    `❌ Para cancelar: *${pref}${command} cancelar*`
  );
}

async function consumeSession(conn, msg, session, audioInfo) {
  const key = sessionKey(msg);
  session.processing = true;
  await react(conn, msg, "🛠️");
  try {
    const buf = await downloadMedia(conn, audioInfo);
    if (!buf.length) throw new Error("No se pudo descargar el audio.");
    const audioMessage = await buildAudioMessage(conn, buf, audioExt(audioInfo), audioInfo.seconds, session.visualSeconds);
    await sendAudioSticker(conn, msg.key.remoteJid, session.stickerBuffer, session.isAnimated, audioMessage, msg);
    clearSession(key);
    await react(conn, msg, "✅");
  } catch (err) {
    session.processing = false;
    console.error("[ssa] Error uniendo audio:", err);
    await react(conn, msg, "❌");
    await say(conn, msg,
      err?.message === "NO_AUDIO"
        ? "❌ *Ese archivo no tiene audio.* Manda otro audio o nota de voz."
        : "❌ *Hubo un error al ponerle el audio al sticker.*"
    );
  }
}

// Escucha audios mandados directo (sin comando) mientras hay sesión abierta
function attachListener(conn) {
  if (!conn?.ev?.on || listening.has(conn)) return;
  listening.add(conn);

  conn.ev.on("messages.upsert", async ({ messages }) => {
    if (!sessions.size) return;
    for (const msg of messages || []) {
      try {
        if (!msg?.message || !msg.key?.remoteJid) continue;
        const key = sessionKey(msg);
        const session = sessions.get(key);
        if (!session || session.conn !== conn || session.processing) continue;
        if (Date.now() > session.expiresAt) { clearSession(key); continue; }

        const content = unwrapMessage(msg.message);
        const text = getText(content);
        // Si escribe el comando lo maneja el handler, no el listener
        if (text && (global.prefixes || ["."]).some((p) => text.startsWith(p))) continue;

        const info = detectMedia(content);
        if (!isAudioish(info)) continue;

        await consumeSession(conn, msg, session, info);
      } catch (e) {
        console.error("[ssa] Error en listener:", e);
      }
    }
  });
}

// === Comando principal ===
const handler = async (msg, { conn, text, command, usedPrefix }) => {
  const chatId = msg.key.remoteJid;
  const pref = usedPrefix || global.prefixes?.[0] || ".";
  command = command || "ssa";

  const content = unwrapMessage(msg.message);
  const ctx = getContextInfo(content) || getContextInfo(msg.message);
  const quoted = getQuotedContent(ctx);

  const own = detectMedia(content);
  const quot = detectMedia(quoted);
  console.log(`[ssa] Entrada ${pref}${command}: tipo=${Object.keys(content || {}).join(",") || "vacío"}; citado=${Object.keys(quoted || {}).join(",") || "ninguno"}; media=${own?.kind || "ninguna"}; mediaCitada=${quot?.kind || "ninguna"}; contexto=${ctx ? "sí" : "no"}`);

  const key = sessionKey(msg);
  const session = sessions.get(key);
  const arg = String(text || "").trim().toLowerCase();

  // Cancelar sesión
  if (/^(cancelar|cancel|stop|batal)$/.test(arg)) {
    if (!session) return say(conn, msg, "⚠️ *No tienes ningún sticker con audio pendiente.*");
    clearSession(key);
    await react(conn, msg, "✅");
    return say(conn, msg, "✅ *Sticker con audio cancelado.*");
  }

  // Hay sesión y responde a un audio/video → unir
  if (session && session.conn === conn && !session.processing && !isVisual(own) && isAudioish(quot)) {
    return consumeSession(conn, msg, session, quot);
  }

  const visual = isVisual(own) ? own : isVisual(quot) ? quot : null;

  if (!visual) {
    if (session && session.conn === conn) {
      const rest = Math.max(1, Math.ceil((session.expiresAt - Date.now()) / 1000));
      return say(conn, msg,
        `⏳ *Tu sticker sigue esperando audio (${rest}s).*\n\n` +
        `Manda un audio / nota de voz o responde a uno con *${pref}${command}*.\n` +
        `❌ Para cancelar: *${pref}${command} cancelar*`
      );
    }
    if (quot?.kind === "audio") {
      return say(conn, msg,
        `⚠️ *Primero necesito la imagen.*\n\n` +
        `Responde a una *imagen, sticker o video* con *${pref}${command}* y luego mándame el audio.`
      );
    }
    console.warn(`[ssa] No se encontró multimedia visual. El comando debe responder a una imagen, sticker o video. contextInfo=${Boolean(ctx)}; quotedKeys=${Object.keys(quoted || {}).join(",") || "ninguno"}`);
    return say(conn, msg,
      `⚠️ *Responde a una imagen, sticker o video para crear un sticker con audio.*\n\n` +
      `✳️ *Con video:* responde al video con *${pref}${command}* y sale el sticker animado con su sonido.\n\n` +
      `✳️ *Con imagen o sticker:* responde con *${pref}${command}* y después manda (o responde) el audio / nota de voz.\n\n` +
      `🎧 Máximo *${MAX_DURATION} segundos* de audio.`
    );
  }

  try {
    await react(conn, msg, "🛠️");

    console.log(`[ssa] Descargando multimedia visual (${visual.kind}/${visual.dlType})...`);
    const visualBuf = await downloadMedia(conn, visual);
    console.log(`[ssa] Multimedia descargada: ${visualBuf.length} bytes.`);

    const metadata = stickerMetadata(msg);
    // Con video el sticker dura lo que el video (hasta 60 s) y el audio se ajusta a eso.
    const visualSeconds = visual.kind === "video"
      ? Math.max(0.1, Math.min(MAX_DURATION, await videoSeconds(visualBuf, visual.seconds || MAX_DURATION)))
      : MAX_DURATION;
    console.log(`[ssa] Convirtiendo a WebP (${visualSeconds}s)...`);
    const stickerBuffer = await buildSticker(visualBuf, visual.kind, metadata, visualSeconds);
    const isAnimated = visual.kind === "video" || isWebpAnimated(stickerBuffer);
    console.log(`[ssa] WebP creado: ${stickerBuffer.length} bytes; animado=${isAnimated}.`);

    // Imagen/video propio + respondiendo a un audio → directo
    if (visual === own && quot?.kind === "audio") {
      const audioBuf = await downloadMedia(conn, quot);
      const audioMessage = await buildAudioMessage(conn, audioBuf, audioExt(quot), quot.seconds, visualSeconds, visual.kind === "video");
      await sendAudioSticker(conn, chatId, stickerBuffer, isAnimated, audioMessage, msg);
      clearSession(key);
      return react(conn, msg, "✅");
    }

    // Video → usa su propio audio
    if (visual.kind === "video") {
      try {
        const audioMessage = await buildAudioMessage(conn, visualBuf, "mp4", visual.seconds, visualSeconds, true);
        await sendAudioSticker(conn, chatId, stickerBuffer, true, audioMessage, msg);
        clearSession(key);
        return react(conn, msg, "✅");
      } catch (e) {
        if (e?.message !== "NO_AUDIO") throw e;
        // El video no tiene sonido → pedir un audio
        await react(conn, msg, "🎧");
        return startSession(conn, msg, stickerBuffer, true, pref, command, visualSeconds);
      }
    }

    // Imagen / sticker → esperar audio
    await react(conn, msg, "🎧");
    return startSession(conn, msg, stickerBuffer, isAnimated, pref, command);
  } catch (err) {
    console.error("[ssa] Error:", err);
    const detalle = String(err?.message || err || "Error desconocido").replace(/\s+/g, " ").trim().slice(0, 700);
    await say(conn, msg, `❌ *Hubo un error al crear el sticker con audio.*\n\n${detalle}`);
    await react(conn, msg, "❌");
  }
};

handler.command = ["ssa", "ss"];
export default handler;
