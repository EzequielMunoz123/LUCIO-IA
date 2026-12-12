// Menú general de LUCIO-IA. Se mantiene el diseño visual configurable con setmenu.
import { enviarMenu } from "../../disenos.js";

const handler = async (msg, { conn, usedPrefix }) => {
  const chatId = msg.key.remoteJid;
  const p = usedPrefix || (Array.isArray(global.prefixes) && global.prefixes[0]) || ".";
  try { await conn.sendMessage2(chatId, { react: { text: "✨", key: msg.key } }, msg); } catch {}

  return enviarMenu(conn, chatId, msg, "menu", {
    titulo: "MENÚ GENERAL",
    info: [["Prefijos válidos", (Array.isArray(global.prefixes) ? global.prefixes : [p]).filter(Boolean).join(" · ")]],
    secciones: [
      { titulo: "📌 INFORMACIÓN", items: [`${p}ping`, `${p}speedtest`, `${p}creador`, `${p}info`] },
      { titulo: "📂 MENÚS POR CATEGORÍA", items: [
        `${p}menugrupo — administración de grupos`, `${p}menuaudio — herramientas de audio`,
        `${p}menurpg — personajes y evento navideño`, `${p}menuowner — comandos del propietario`,
        `${p}menufree — funciones gratuitas`, `${p}menuventas — tienda y ventas`
      ] },
      { titulo: "🛡️ SEGURIDAD DE GRUPOS", items: [
        `${p}antibots on/off — protección contra bots`, `${p}antilinkG on/off — control de enlaces`
      ] },
      { titulo: "🤖 IA Y CHAT", items: [
        `${p}gemini`, `${p}chatgpt`, `${p}dalle`, `${p}visión / visión2`, `${p}chat on/off`, `${p}luminai`
      ] },
      { titulo: "⬇️ DESCARGAS", items: [
        `${p}play / play2`, `${p}ytmp3 / ytmp4`, `${p}tiktok / fb / ig / spotify`,
        `${p}mediafire / apk`, `${p}x / twitter / tw`
      ] },
      { titulo: "🔎 BUSCADORES", items: [`${p}pixai`, `${p}tiktoksearch`, `${p}yts`, `${p}tiktokstalk`] },
      { titulo: "🔄 CONVERTIDORES", items: [
        `${p}tomp3 / toaudio`, `${p}hd / tts`, `${p}tovideo / toimg`, `${p}gifvideo / ff / ff2`
      ] },
      { titulo: "🎨 STICKERS Y MULTIMEDIA", items: [
        `${p}s / qc / qc2 / texto — crear stickers`, `${p}ss / ssa — sticker con audio`,
        `${p}stk — sticker animado desde TikTok con audio`, `${p}syt — sticker animado desde YouTube con audio`,
        `${p}sig — sticker animado desde Instagram con audio`,
        `${p}recortar — guía y selección de formato`, `${p}recortar 1–10 — elegir proporción`,
        `${p}recortar mp3 — cortar un fragmento de audio`, `${p}mixemoji / aniemoji`,
        `${p}addco / delco`, `${p}sks / guarsk / versk / sendsk`
      ] },
      { titulo: "🧰 HERRAMIENTAS", items: [`${p}ver / perfil / get`, `${p}tourl / whatmusic`] },
      { titulo: "🎮 JUEGOS", items: [
        `${p}verdad / reto`, `${p}personalidad`, `${p}parejas / ship`,
        `${p}kiss / topkiss`, `${p}slap / topslap`, `${p}menurpg`
      ] }
    ],
    nota: `Para ver todos los comandos, usá ${p}allmenu. 💖`
  });
};
handler.command = ["menu"];
handler.help = ["menu"];
handler.tags = ["menu"];
export default handler;
