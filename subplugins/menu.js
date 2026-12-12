// Menú general del subbot; conserva su personalización independiente.
import { enviarMenu } from "../disenos.js";

const handler = async (msg, { conn }) => {
  const chatId = msg.key.remoteJid;
  const p = (Array.isArray(conn?.subPrefixes) && conn.subPrefixes[0]) || ".";
  try { await conn.sendMessage(chatId, { react: { text: "✨", key: msg.key } }); } catch {}

  return enviarMenu(conn, chatId, msg, "menu", {
    titulo: "MENÚ GENERAL · SUBBOT",
    info: [["Prefijos válidos", (Array.isArray(conn?.subPrefixes) ? conn.subPrefixes : [p]).filter(Boolean).join(" · ")]],
    secciones: [
      { titulo: "📌 INFORMACIÓN", items: [`${p}ping`, `${p}speedtest`, `${p}creador`, `${p}bots`] },
      { titulo: "📂 MENÚS POR CATEGORÍA", items: [
        `${p}menugrupo — administración de grupos`, `${p}menuaudio — herramientas de audio`,
        `${p}menurpg — personajes y evento navideño`, `${p}menuowner — propietario`,
        `${p}menufree — funciones gratuitas`, `${p}allmenu — índice completo`
      ] },
      { titulo: "🤖 SUBBOT · CUENTA Y CONFIGURACIÓN", items: [
        `${p}code +número — vincular dispositivo`, `${p}addgrupo / delgrupo`,
        `${p}addlista / dellista`, `${p}setprefix / reprefix`,
        `${p}setmenu / delmenu`, `${p}antideletepri on/off`
      ] },
      { titulo: "🧠 IA Y CHAT", items: [
        `${p}gemini`, `${p}chatgpt`, `${p}dalle`, `${p}vision / vision2`, `${p}chat on/off`, `${p}luminai`
      ] },
      { titulo: "⬇️ DESCARGAS", items: [
        `${p}play / play2`, `${p}ytmp3 / ytmp4`, `${p}tiktok / fb / ig / spotify`,
        `${p}mediafire / apk`, `${p}x / twitter / tw`
      ] },
      { titulo: "🔎 BUSCADORES", items: [`${p}pixai`, `${p}tiktoksearch`, `${p}yts`, `${p}tiktokstalk`] },
      { titulo: "🔄 CONVERTIDORES", items: [
        `${p}tomp3 / toaudio`, `${p}hd / tts`, `${p}tovideo / toimg`, `${p}gifvideo / ff / ff2`
      ] },
      { titulo: "🎨 STICKERS Y RECORTE", items: [
        `${p}s / qc / qc2 / texto — crear stickers`, `${p}mixemoji / aniemoji`,
        `${p}recortar — guía y selección de formato`, `${p}recortar 1–10 — proporciones disponibles`,
        `${p}recortar mp3 — cortar audio`, `${p}sks / guarsk / versk / sendsk`
      ] },
      { titulo: "🧰 HERRAMIENTAS Y JUEGOS", items: [
        `${p}ver / perfil / get`, `${p}tourl / whatmusic`, `${p}verdad / reto`,
        `${p}personalidad`, `${p}parejas / ship`, `${p}kiss / topkiss`, `${p}slap / topslap`
      ] }
    ],
    nota: `Usá ${p}allmenu para consultar el índice completo. 💖`
  });
};
handler.command = ["menu", "menú", "help"];
export default handler;
