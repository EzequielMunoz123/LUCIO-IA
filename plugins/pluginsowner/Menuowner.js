// Menú de comandos exclusivos del propietario.
import { enviarMenu } from "../../disenos.js";

const handler = async (msg, { conn, usedPrefix }) => {
  const chatId = msg.key.remoteJid;
  const p = usedPrefix || global.prefixes?.[0] || ".";
  try { await conn.sendMessage2(chatId, { react: { text: "👑", key: msg.key } }, msg); } catch {}

  const ownerCommands = [...new Set((global.plugins || []).flatMap(pl => {
    const source = String(pl?._sourcePath || "").replace(/\\/g, "/");
    if (!source.includes("/pluginsowner/")) return [];
    const raw = pl?.command;
    return (Array.isArray(raw) ? raw : (typeof raw === "string" ? [raw] : []))
      .filter(c => typeof c === "string" && c.trim());
  }))].sort((a, b) => a.localeCompare(b));

  return enviarMenu(conn, chatId, msg, "menuowner", {
    titulo: "MENÚ DEL PROPIETARIO",
    info: [["Prefijo actual", p], ["Otros prefijos", (Array.isArray(global.prefixes) ? global.prefixes : [p]).filter(x => x && x !== p).join(" · ") || "—"]],
    secciones: [
      { titulo: "🎨 PERSONALIZACIÓN", items: [
        `${p}setmenu — cambiar diseño e imagen`, `${p}delmenu — restaurar diseño`, `${p}botones on/off`
      ] },
      { titulo: "🔐 PRIVACIDAD Y PROTECCIÓN", items: [
        `${p}modoprivado on/off`, `${p}autoread on/off — alias: autoleer`,
        `${p}antillamadas on/off`, `${p}antiprivados on/off — 5 avisos y bloqueo al siguiente mensaje`,
        `${p}antiprivados estado — consultar estadísticas`, `${p}antiprivados reset — limpiar avisos locales`,
        `${p}antideletepri on/off`
      ] },
      { titulo: "🤖 CONFIGURACIÓN DEL BOT", items: [
        `${p}botfoto`, `${p}botname`, `${p}setprefix`, `${p}git`, `${p}re`, `${p}unre`,
        `${p}apagado`, `${p}autoadmins`
      ] },
      { titulo: "👥 USUARIOS Y GRUPOS", items: [
        `${p}vergrupos`, `${p}addlista`, `${p}dellista`, `${p}addowner`, `${p}delowner`
      ] },
      { titulo: "📣 CANAL OFICIAL", items: [
        `${p}setcanal <enlace> — vincular el canal`, `${p}canal on/off — atribución del canal`
      ] },
      { titulo: "📢 DIFUSIÓN Y UTILIDADES", items: [
        `${p}bc`, `${p}bc2`, `${p}rest`, `${p}carga`, `${p}addfactura`, `${p}delfactura`,
        `${p}facpaga`, `${p}verfac`, `${p}dar`, `${p}deleterpg`
      ] },
      { titulo: "📚 ÍNDICE DE PLUGINS OWNER", items: ownerCommands.map(c => `${p}${c}`) }
    ],
    nota: "Comandos exclusivos del propietario. Usalos con cuidado. 👑"
  });
};
handler.command = ["menuowner", "ownermenu"];
handler.help = ["menuowner"];
handler.tags = ["menu"];
export default handler;
