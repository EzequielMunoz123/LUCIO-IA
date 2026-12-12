// Resolución de audio separado y URLs firmadas: integración con /ss.
import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import axios from "axios";
import webp from "node-webpmux";
import { execFile } from "child_process";
import { promisify } from "util";
import { ORBITX_BASE, ORBITX_KEY, NEOXR_BASE, NEOXR_KEY } from "../libs/apiConfig.js";
import { canal } from "../disenos.js";
import { videoToWebp, videoSeconds, buildAudioMessage, sendAudioSticker } from "./Ssa.js";
// Los enlaces reutilizan el conversor clásico de /ss y su pista Opus sincronizada.

const exec = promisify(execFile);
const MAX_SECONDS = 60;
const MAX_BYTES = 900 * 1024;
const tmp = ext => path.join(os.tmpdir(), "lucio-stk-" + crypto.randomBytes(8).toString("hex") + "." + ext);
const prefixOf = conn => (conn?.subPrefixes || global.prefixes || ["."])[0] || ".";
const isUrl = value => { try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; } };

function detectProvider(value) {
  const host = new URL(value).hostname.toLowerCase().replace(/^www\./, "");
  if (/(^|\.)tiktok\.com$/.test(host)) return "tiktok";
  if (/(^|\.)youtube\.com$|(^|\.)youtu\.be$|(^|\.)youtube-nocookie\.com$/.test(host)) return "youtube";
  if (/(^|\.)instagram\.com$|(^|\.)instagr\.am$/.test(host)) return "instagram";
  if (/(^|\.)facebook\.com$|(^|\.)fb\.watch$/.test(host)) return "facebook";
  if (/(^|\.)x\.com$|(^|\.)twitter\.com$/.test(host)) return "twitter";
  if (/\.(mp4|m4v|mov|webm)$/i.test(new URL(value).pathname)) return "direct";
  return "";
}
function findVideo(value, depth = 0) {
  if (!value || depth > 8) return "";
  if (typeof value === "string") return isUrl(value) && /\.(mp4|m4v|mov|webm)([?#]|$)/i.test(value) ? value : "";
  if (Array.isArray(value)) { for (const v of value) { const found = findVideo(v, depth + 1); if (found) return found; } return ""; }
  if (typeof value !== "object") return "";
  const preferred = [value.video, value.video_url, value.videoUrl, value.video_hd, value.video_sd, value.media?.video, value.media?.video_url, value.media?.video_hd, value.media?.video_sd, value.url, value.dl, value.download, value.downloadUrl, value.download_url, value.src, value.media?.url];
  for (const v of preferred) if (typeof v === "string" && isUrl(v)) return v;
  for (const [key, v] of Object.entries(value)) {
    if (/audio|music|thumb|cover|image|avatar|profile/i.test(key)) continue;
    if (/video/i.test(key) && typeof v === "string" && isUrl(v)) return v;
    const found = findVideo(v, depth + 1); if (found) return found;
  }
  return "";
}
function findAudio(value, depth = 0, insideAudio = false) {
  if (!value || depth > 8) return "";
  if (typeof value === "string") return insideAudio && isUrl(value) ? value : "";
  if (Array.isArray(value)) {
    for (const item of value) {
      const found = findAudio(item, depth + 1, insideAudio);
      if (found) return found;
    }
    return "";
  }
  if (typeof value !== "object") return "";

  // Solo aceptar campos genéricos "url/download/src" cuando ya estamos
  // dentro de un objeto identificado como audio/música. Así no se toma por
  // error la URL del propio video como si fuera una pista de audio.
  if (insideAudio) {
    for (const key of ["url", "download", "download_url", "src", "play", "play_url"]) {
      if (typeof value[key] === "string" && isUrl(value[key])) return value[key];
    }
  }

  for (const [key, child] of Object.entries(value)) {
    if (/audio|music|sound/i.test(key)) {
      const found = findAudio(child, depth + 1, true);
      if (found) return found;
    }
  }
  return "";
}
async function tiktok(url) {
  const r = await axios.post(ORBITX_BASE + "/tiktok", { url }, { headers: { apikey: ORBITX_KEY, Authorization: "Bearer " + ORBITX_KEY, "Content-Type": "application/json" }, timeout: 90000, validateStatus: () => true });
  const data = r.data, video = data?.result?.media?.video || findVideo(data);
  if (r.status !== 200 || data?.status !== true || !isUrl(video)) throw new Error(data?.message || "La API de TikTok no devolvió un video.");
  return { video, audio: findAudio(data) };
}
async function instagram(url) {
  const r = await axios.get(NEOXR_BASE + "/ig", { params: { url, apikey: NEOXR_KEY }, timeout: 90000, headers: { "User-Agent": "Mozilla/5.0" }, validateStatus: () => true });
  let data = r.data;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch { throw new Error("Respuesta inválida de Instagram."); } }
  const ok = data?.status === true || data?.status === "true" || data?.ok === true || data?.success === true || data?.code === 200;
  if (!ok) throw new Error(data?.message || data?.error || "La API de Instagram rechazó el enlace.");
  const video = findVideo(data);
  if (!video) throw new Error("No encontré un video en esa publicación de Instagram.");
  return { video, audio: findAudio(data) };
}
async function youtube(url) {
  const r = await axios.post(ORBITX_BASE + "/youtube-mp4/resolve", { url, type: "video", quality: "360" }, { timeout: 90000, headers: { apikey: ORBITX_KEY, "Content-Type": "application/json" }, validateStatus: () => true });
  const data = r.data, ok = data?.status === true || data?.status === "true" || data?.ok === true || data?.success === true;
  if (r.status !== 200 || !ok) throw new Error(data?.message || data?.error || "La API de YouTube rechazó el enlace.");
  const result = data.result || data.data || data, media = result.media || {};
  const candidates = [media.direct, media.dl_inline, media.dl_download, media.video, media.url, typeof media === "string" ? media : "", result.url, result.download];
  let video = "";
  for (let u of candidates) { if (typeof u !== "string" || !u) continue; if (u.startsWith("/")) u = ORBITX_BASE + u; if (isUrl(u)) { video = u; break; } }
  if (!video) throw new Error("La API de YouTube no devolvió un enlace de video.");
  return { video, audio: findAudio(data) };
}
async function facebook(url) {
  const r = await axios.post(ORBITX_BASE + "/facebook", { url }, {
    headers: { "Content-Type": "application/json", apikey: ORBITX_KEY },
    timeout: 60000, validateStatus: () => true
  });
  const data = r.data;
  if (r.status !== 200 || !(data?.status === true || data?.status === "true")) {
    throw new Error(data?.message || "La API de Facebook no pudo resolver ese video.");
  }
  const result = data.result || data.data || {};
  const video = findVideo(result);
  if (!video) throw new Error("Facebook no devolvió un enlace de video descargable.");
  return { video, audio: findAudio(data) };
}
async function twitter(url) {
  const r = await axios.post(ORBITX_BASE + "/twitter", { url }, {
    headers: { apikey: ORBITX_KEY, Authorization: "Bearer " + ORBITX_KEY, "Content-Type": "application/json" },
    timeout: 60000, validateStatus: () => true
  });
  let data = r.data;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch { throw new Error("Respuesta inválida de X/Twitter."); } }
  if (r.status !== 200 || !(data?.status === true || data?.status === "true")) {
    throw new Error(data?.message || data?.error || "La API de X/Twitter no pudo resolver el video.");
  }
  const result = data.result || data.data || {};
  const candidates = [result?.media?.best, ...(Array.isArray(result?.media?.items) ? result.media.items : [])].filter(Boolean);
  const best = candidates.find(item => String(item.type || "").toLowerCase() === "video") || candidates[0];
  const video = [best?.url, best?.direct, best?.link, best?.media_url, findVideo(result)].find(v => typeof v === "string" && isUrl(v));
  if (!video) throw new Error("X/Twitter no devolvió un video descargable.");
  return { video, audio: findAudio(data) };
}
async function download(url, file) {
  const headers = { "User-Agent": "Mozilla/5.0", Accept: "*/*" };
  try { if (new URL(url).host === new URL(ORBITX_BASE).host) headers.apikey = ORBITX_KEY; } catch {}
  const r = await axios.get(url, { responseType: "stream", timeout: 240000, maxRedirects: 5, headers, validateStatus: () => true });
  if (r.status >= 400) throw new Error("Error al obtener el video: HTTP " + r.status);
  if (/text\/html|application\/json/i.test(String(r.headers["content-type"] || ""))) throw new Error("La API devolvió una página en vez del video.");
  await new Promise((resolve, reject) => { const w = fs.createWriteStream(file); r.data.pipe(w); w.on("finish", resolve); w.on("error", reject); r.data.on("error", reject); });
  if (!fs.existsSync(file) || fs.statSync(file).size < 1024) throw new Error("El video descargado está vacío.");
}
async function duration(file) {
  // Algunos MP4 no informan stream.duration (N/A), aunque otros metadatos permitan calcularlo.
  let probeError = "";
  try {
    const { stdout } = await exec("ffprobe", [
      "-v", "error", "-show_entries",
      "format=duration:stream=codec_type,duration,duration_ts,time_base,nb_frames,avg_frame_rate,r_frame_rate",
      "-of", "json", file
    ], { timeout: 45000, maxBuffer: 2 * 1024 * 1024 });
    const data = JSON.parse(String(stdout || "{}"));
    const fmt = Number(data?.format?.duration);
    if (Number.isFinite(fmt) && fmt > 0) return fmt;
    const video = (data?.streams || []).find(x => x.codec_type === "video") || (data?.streams || [])[0];
    const streamDuration = Number(video?.duration);
    if (Number.isFinite(streamDuration) && streamDuration > 0) return streamDuration;
    const ticks = Number(video?.duration_ts);
    const tb = String(video?.time_base || "").match(/^(\d+)\/(\d+)$/);
    if (Number.isFinite(ticks) && ticks > 0 && tb && Number(tb[2]) > 0) {
      const calculated = ticks * Number(tb[1]) / Number(tb[2]);
      if (Number.isFinite(calculated) && calculated > 0) return calculated;
    }
    const frames = Number(video?.nb_frames);
    const rate = String(video?.avg_frame_rate || video?.r_frame_rate || "").match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
    if (Number.isFinite(frames) && frames > 0 && rate && Number(rate[2]) > 0) {
      const calculated = frames / (Number(rate[1]) / Number(rate[2]));
      if (Number.isFinite(calculated) && calculated > 0) return calculated;
    }
  } catch (e) { probeError = String(e?.stderr || e?.message || e).trim(); }

  // Último recurso: FFmpeg también informa la duración al inspeccionar/decodificar el archivo.
  let ffmpegLog = "";
  try {
    const result = await exec("ffmpeg", ["-hide_banner", "-i", file, "-f", "null", "-"], {
      timeout: 90000, maxBuffer: 4 * 1024 * 1024
    });
    ffmpegLog = String(result?.stderr || "");
  } catch (e) { ffmpegLog = String(e?.stderr || e?.message || ""); }
  const match = ffmpegLog.match(/Duration:\s*(\d{2,}:\d{2}:\d{2}(?:\.\d+)?)/);
  if (match) {
    const seconds = match[1].split(":").map(Number).reduce((acc, part) => acc * 60 + part, 0);
    if (Number.isFinite(seconds) && seconds > 0) return seconds;
  }
  probeError = [probeError, ffmpegLog.trim()].filter(Boolean).join(" | ");
  throw new Error("No pude leer la duración del video con ffprobe/ffmpeg. Verificá que el archivo descargado sea un video válido." + (probeError ? " Detalle: " + probeError.slice(0, 180) : ""));
}
async function hasAudio(file) {
  const { stdout } = await exec("ffprobe", ["-v","error","-select_streams","a:0","-show_entries","stream=index","-of","csv=p=0",file], { timeout: 30000 });
  return Boolean(String(stdout || "").trim());
}
async function attachSeparateAudio(videoFile, audioUrl, seconds) {
  const audioFile = tmp("audio");
  const muxedFile = tmp("mp4");
  try {
    await download(audioUrl, audioFile);
    await exec("ffmpeg", [
      "-y","-i",videoFile,"-i",audioFile,
      "-map","0:v:0","-map","1:a:0","-c:v","copy","-af",
      `asetpts=PTS-STARTPTS,aresample=48000:async=1:first_pts=0,apad=whole_dur=${seconds},atrim=duration=${seconds},asetpts=N/SR/TB`,
      "-c:a","aac","-b:a","128k","-t",String(seconds),"-movflags","+faststart",muxedFile
    ], { timeout: 180000, maxBuffer: 1024 * 1024 * 10 });
    if (!fs.existsSync(muxedFile) || fs.statSync(muxedFile).size < 1024) throw new Error("No pude unir el audio separado al video.");
    fs.renameSync(muxedFile, videoFile);
  } finally {
    fs.rmSync(audioFile,{force:true});
    fs.rmSync(muxedFile,{force:true});
  }
}
async function metadata(buffer, msg, provider) {
  const input=tmp("webp"), output=tmp("webp");
  try {
    fs.writeFileSync(input,buffer);
    const d=new Date(), stamp=d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear()+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");
    const fuente=({tiktok:"TikTok",youtube:"YouTube",instagram:"Instagram",facebook:"Facebook",twitter:"X/Twitter",direct:"Enlace directo"})[provider]||"Red social";
    const data={"sticker-pack-id":"lucio-ia-1.5.0-sticker-enlace","sticker-pack-name":"🎬 Lo mandó hacer: "+(msg.pushName||"Usuario"),"sticker-pack-publisher":"🤖 Bot: LUCIO-IA 1.5.0\n👑 Creador: eze.mz\n🌐 Origen: "+fuente+"\n📅 Fecha: "+stamp,emojis:["🎬"]};
    const head=Buffer.from([0x49,0x49,0x2A,0,8,0,0,0,1,0,0x41,0x57,7,0,0,0,0,0,0x16,0,0,0]);
    const json=Buffer.from(JSON.stringify(data)), exif=Buffer.concat([head,json]); exif.writeUIntLE(json.length,14,4);
    const img=new webp.Image(); await img.load(input); img.exif=exif; await img.save(output);
    const final=fs.readFileSync(output);
    if(final.length>MAX_BYTES) throw new Error("El sticker supera el límite de WhatsApp al agregar los metadatos.");
    return final;
  } finally { fs.rmSync(input,{force:true}); fs.rmSync(output,{force:true}); }
}
const handler = async (msg,{conn,args=[],command}) => {
  const chat=msg.key.remoteJid, pref=prefixOf(conn);
  const url=String(args.join(" ")||"").trim().replace(/^<|>$/g,"").replace(/[),.]+$/,"");
  if (!url) return conn.sendMessage(chat,{contextInfo:canal(),text:"🎞️ *STICKER ANIMADO DESDE ENLACE*\n\nUsá: *"+pref+"ssl enlace_del_video*\n\nDetecta automáticamente TikTok, YouTube, Instagram, Facebook y X/Twitter. También admite enlaces directos a archivos MP4, MOV o WEBM.\n\n⏱️ Máximo: *60 segundos*.\n🔊 Conserva el audio del video y lo sincroniza con el sticker."},{quoted:msg});
  if (!isUrl(url)) return conn.sendMessage(chat,{text:"❌ Enviá un enlace http/https válido junto con /ssl."},{quoted:msg});
  const provider=detectProvider(url);
  if (!provider) return conn.sendMessage(chat,{text:"❌ No reconozco esa plataforma. Probá con TikTok, YouTube, Instagram, Facebook o un enlace directo .mp4/.mov/.webm."},{quoted:msg});
  const input=tmp("mp4"), output=tmp("webp");
  try {
    await conn.sendMessage(chat,{react:{text:"⏳",key:msg.key}}).catch(()=>{});
    const resolved=provider==="tiktok" ? await tiktok(url)
      : provider==="youtube" ? await youtube(url)
      : provider==="instagram" ? await instagram(url)
      : provider==="facebook" ? await facebook(url)
      : provider==="twitter" ? await twitter(url)
      : { video: url, audio: "" };
    await download(resolved.video,input);
    const seconds=await duration(input);
    if (seconds < 0.15) throw new Error("El video es demasiado corto.");
    if (!(await hasAudio(input))) {
      if (!resolved.audio) throw new Error("La API entregó el video sin pista de audio y tampoco devolvió una URL de audio separada. No voy a enviar un sticker mudo.");
      await attachSeparateAudio(input,resolved.audio,Math.min(MAX_SECONDS,seconds));
      if (!(await hasAudio(input))) throw new Error("No se pudo verificar la pista de audio después de unirla.");
    }
    const media=fs.readFileSync(input);
    // La duración del stream de video es la referencia única para ambos:
    // animación WebP y pista Opus, evitando que cada una use un reloj distinto.
    const clipSeconds=Math.min(MAX_SECONDS,await videoSeconds(media,Math.min(MAX_SECONDS,seconds)));
    if (!Number.isFinite(clipSeconds) || clipSeconds < 0.15) throw new Error("No pude determinar una duración válida del video.");
    const raw=await videoToWebp(media,clipSeconds,MAX_BYTES-24*1024);
    const sticker=await metadata(raw,msg,provider);
    const audioMessage=await buildAudioMessage(conn,media,"mp4",clipSeconds,clipSeconds,true);
    await sendAudioSticker(conn,chat,sticker,true,audioMessage,msg);
    await conn.sendMessage(chat,{react:{text:"✅",key:msg.key}}).catch(()=>{});
  } catch(e) {
    console.error("[StickerEnlace:"+provider+"]",e);
    const detail=e?.message==="NO_AUDIO" ? "El video que devolvió la plataforma no contiene una pista de audio. No envié un sticker mudo." : String(e?.message||e).slice(0,450);
    await conn.sendMessage(chat,{contextInfo:canal(),text:"❌ No pude crear el sticker con audio.\n\n"+detail},{quoted:msg});
    await conn.sendMessage(chat,{react:{text:"❌",key:msg.key}}).catch(()=>{});
  } finally { fs.rmSync(input,{force:true}); fs.rmSync(output,{force:true}); }
};
handler.command=["ssl"];
handler.help=["ssl <enlace de video>"];
handler.tags=["tools"];
handler.register=true;
export default handler;
