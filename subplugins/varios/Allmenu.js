// Índice completo de comandos del subbot, agrupado en bloques fáciles de leer.
import { enviarMenu } from "../../disenos.js";

const handler = async (msg, { conn }) => {
  const chatId = msg.key.remoteJid;
  const p = (Array.isArray(conn?.subPrefixes) && conn.subPrefixes[0]) || global.prefixes?.[0] || ".";
  try { await conn.sendMessage(chatId, { react: { text: "🧩", key: msg.key } }); } catch {}

  const labels = {
    grupos: "👥 GRUPOS · MODERACIÓN", pluginsrpg: "🎮 RPG · PERSONAJES Y EVENTOS",
    pluginsrpges: "🏰 RPG · CLANES Y SISTEMAS", descargas: "⬇️ DESCARGAS",
    varios: "🧩 GENERAL · IA Y HERRAMIENTAS", subplugins: "🤖 SUBBOT · CONFIGURACIÓN"
  };
  const groups = new Map();
  for (const pl of global.subPlugins || []) {
    const source = String(pl?._sourcePath || pl?.file || "").replace(/\\/g, "/");
    const folder = source.split("/").find(part => Object.hasOwn(labels, part)) || "subplugins";
    const raw = pl?.command;
    const commands = (Array.isArray(raw) ? raw : (typeof raw === "string" ? [raw] : []))
      .filter(c => typeof c === "string" && c.trim());
    if (!commands.length) continue;
    if (!groups.has(folder)) groups.set(folder, new Set());
    for (const command of commands) groups.get(folder).add(command.trim());
  }

  const secciones = [];
  for (const key of ["grupos", "pluginsrpg", "pluginsrpges", "descargas", "varios", "subplugins"]) {
    if (!groups.has(key)) continue;
    const commands = [...groups.get(key)].sort((a, b) => a.localeCompare(b));
    for (let i = 0; i < commands.length; i += 18) {
      const suffix = i ? ` · CONTINUACIÓN ${Math.floor(i / 18) + 1}` : "";
      secciones.push({ titulo: `${labels[key]}${suffix}`, items: commands.slice(i, i + 18).map(c => `${p}${c}`) });
    }
  }
  const total = [...groups.values()].reduce((sum, set) => sum + set.size, 0);
  return enviarMenu(conn, chatId, msg, "allmenu", {
    titulo: "ÍNDICE DE COMANDOS · SUBBOT",
    info: [["Comandos activos", total], ["Prefijo", p]],
    secciones,
    nota: `Para ayuda por categoría: ${p}menugrupo o ${p}menurpg. 💖`
  });
};
handler.command = ["allmenu"];
export default handler;
