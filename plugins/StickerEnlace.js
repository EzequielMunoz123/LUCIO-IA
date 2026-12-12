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

const exec = promisify(execFile);
const MAX_SECONDS = 60;
const MAX_BYTES = 900 * 1024;
const VF = "scale=512:512:force_original_aspect_ratio=decrease,format=rgba,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=#00000000,setsar=1";
const tmp = ext => path.join(os.tmpdir(), "lucio-stk-" + crypto.randomBytes(8).toString("hex") + "." + ext);
const prefixOf = conn => (conn?.subPrefixes || global.prefixes || ["."])[0] || ".";
const isUrl = value => { try { return ["http:", "https:"].includes(new URL(value).protocol); } catch { return false; } };

function providerUrl(provider, value) {
  const host = new URL(value).hostname.toLowerCase();
  if (provider === "tiktok") return /(^|\.)tiktok\.com$/.test(host);
  if (provider === "youtube") return /(^|\.)youtube\.com$|(^|\.)youtu\.be$/.test(host);
  return /(^|\.)instagram\.com$|(^|\.)instagr\.am$/.test(host);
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
async function tiktok(url) {
  const r = await axios.post(ORBITX_BASE + "/tiktok", { url }, { headers: { apikey: ORBITX_KEY, Authorization: "Bearer " + ORBITX_KEY, "Content-Type": "application/json" }, timeout: 90000, validateStatus: () => true });
  const video = r.data?.result?.media?.video;
  if (r.status !== 200 || r.data?.status !== true || !isUrl(video)) throw new Error(r.data?.message || "La API de TikTok no devolvió un video.");
  return video;
}
async function instagram(url) {
  const r = await axios.get(NEOXR_BASE + "/ig", { params: { url, apikey: NEOXR_KEY }, timeout: 90000, headers: { "User-Agent": "Mozilla/5.0" }, validateStatus: () => true });
  let data = r.data;
  if (typeof data === "string") { try { data = JSON.parse(data); } catch { throw new Error("Respuesta inválida de Instagram."); } }
  const ok = data?.status === true || data?.status === "true" || data?.ok === true || data?.success === true || data?.code === 200;
  if (!ok) throw new Error(data?.message || data?.error || "La API de Instagram rechazó el enlace.");
  const video = findVideo(data);
  if (!video) throw new Error("No encontré un video en esa publicación de Instagram.");
  return video;
}
async function youtube(url) {
  const r = await axios.post(ORBITX_BASE + "/youtube/resolve", { url, type: "video", quality: "360" }, { timeout: 300000, headers: { apikey: ORBITX_KEY, "Content-Type": "application/json" }, validateStatus: () => true });
  const data = r.data, ok = data?.status === true || data?.status === "true" || data?.ok === true || data?.success === true;
  if (!ok) throw new Error(data?.message || data?.error || "La API de YouTube rechazó el enlace.");
  const result = data.result || data.data || data, media = result.media;
  const candidates = [media?.direct, media?.dl_download, media?.dl_inline, media?.url, typeof media === "string" ? media : "", result.url, result.download];
  for (let u of candidates) { if (typeof u !== "string" || !u) continue; if (u.startsWith("/")) u = ORBITX_BASE + u; if (isUrl(u)) return u; }
  throw new Error("La API de YouTube no devolvió un enlace de video.");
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
  const { stdout } = await exec("ffprobe", ["-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",file], { timeout: 30000 });
  const n = Number(String(stdout).trim());
  if (!Number.isFinite(n) || n <= 0) throw new Error("No pude leer la duración del video.");
  return n;
}
async function sourceFps(file) {
  try {
    const { stdout } = await exec("ffprobe", ["-v","error","-select_streams","v:0","-show_entries","stream=avg_frame_rate","-of","default=noprint_wrappers=1:nokey=1",file], { timeout: 20000 });
    const [a,b] = String(stdout).trim().split("/").map(Number), n = b ? a/b : a;
    return Number.isFinite(n) && n > 0 ? n : 30;
  } catch { return 30; }
}
async function convert(input, output, seconds) {
  const fps = await sourceFps(input);
  const profiles = [...(seconds <= 10 && fps >= 50 ? [[60,65,512],[60,55,448],[60,45,384]] : []),[30,70,512],[30,60,448],[30,50,384],[30,40,320],[24,35,320],[20,30,288],[15,25,256],[12,20,256],[10,15,224],[8,12,192],[6,8,160],[5,5,144]];
  for (const [rate, quality, size] of profiles) {
    try {
      fs.rmSync(output,{force:true});
      const filter = size === 512 ? VF : VF.replace(/512/g,String(size));
      await exec("ffmpeg", ["-y","-i",input,"-t",String(Math.min(MAX_SECONDS,seconds)),"-vf","fps="+rate+","+filter,"-c:v","libwebp","-lossless","0","-compression_level","6","-q:v",String(quality),"-loop","0","-preset","picture","-an","-fps_mode","passthrough",output], { timeout: 180000, maxBuffer: 20*1024*1024 });
      if (fs.statSync(output).size > 0 && fs.statSync(output).size <= MAX_BYTES) return fs.readFileSync(output);
    } catch {}
  }
  throw new Error("El video no se pudo comprimir al límite de tamaño de sticker de WhatsApp.");
}
async function metadata(buffer, msg) {
  const input=tmp("webp"), output=tmp("webp");
  try {
    fs.writeFileSync(input,buffer);
    const d=new Date(), stamp=d.getDate()+"/"+(d.getMonth()+1)+"/"+d.getFullYear();
    const data={"sticker-pack-id":"lucio-ia-1.5.0","sticker-pack-name":"LUCIO-IA · "+(msg.pushName||"Usuario"),"sticker-pack-publisher":"LUCIO-IA 1.5.0 · eze.mz · "+stamp,emojis:["🎬"]};
    const head=Buffer.from([0x49,0x49,0x2A,0,8,0,0,0,1,0,0x41,0x57,7,0,0,0,0,0,0x16,0,0,0]);
    const json=Buffer.from(JSON.stringify(data)), exif=Buffer.concat([head,json]); exif.writeUIntLE(json.length,14,4);
    const img=new webp.Image(); await img.load(input); img.exif=exif; await img.save(output);
    return fs.readFileSync(output);
  } finally { fs.rmSync(input,{force:true}); fs.rmSync(output,{force:true}); }
}
const handler = async (msg,{conn,args=[],command}) => {
  const cmd=String(command||"").toLowerCase(), provider=({stk:"tiktok",syt:"youtube",sig:"instagram"})[cmd], chat=msg.key.remoteJid, pref=prefixOf(conn);
  const url=String(args.join(" ")||"").trim().replace(/^<|>$/g,"");
  if (!url) return conn.sendMessage(chat,{contextInfo:canal(),text:"🎞️ *STICKER ANIMADO DESDE ENLACE*\n\nUsá: *"+pref+cmd+" enlace*\n\n• "+pref+"stk — TikTok\n• "+pref+"syt — YouTube\n• "+pref+"sig — Instagram\n\n⏱️ Máximo: *60 segundos*.\n📐 Formato: *1:1 (512 × 512)*.\n📩 Se envía únicamente el sticker, nunca el video."},{quoted:msg});
  if (!isUrl(url) || !providerUrl(provider,url)) return conn.sendMessage(chat,{text:"❌ Ese enlace no corresponde a "+provider+"."},{quoted:msg});
  const input=tmp("mp4"), output=tmp("webp");
  try {
    await conn.sendMessage(chat,{react:{text:"⏳",key:msg.key}}).catch(()=>{});
    const remote=provider==="tiktok" ? await tiktok(url) : provider==="youtube" ? await youtube(url) : await instagram(url);
    await download(remote,input);
    const seconds=await duration(input);
    if (seconds < 0.15) throw new Error("El video es demasiado corto.");
    const raw=await convert(input,output,Math.min(MAX_SECONDS,seconds));
    const sticker=await metadata(raw,msg);
    await conn.sendMessage(chat,{sticker,mimetype:"image/webp"},{quoted:msg});
    await conn.sendMessage(chat,{react:{text:"✅",key:msg.key}}).catch(()=>{});
  } catch(e) {
    console.error("[StickerEnlace:"+provider+"]",e);
    await conn.sendMessage(chat,{contextInfo:canal(),text:"❌ No pude crear el sticker.\n\n"+String(e?.message||e).slice(0,450)},{quoted:msg});
    await conn.sendMessage(chat,{react:{text:"❌",key:msg.key}}).catch(()=>{});
  } finally { fs.rmSync(input,{force:true}); fs.rmSync(output,{force:true}); }
};
handler.command=["stk","syt","sig"];
handler.help=["stk <enlace TikTok>","syt <enlace YouTube>","sig <enlace Instagram>"];
handler.tags=["tools"];
handler.register=true;
export default handler;
