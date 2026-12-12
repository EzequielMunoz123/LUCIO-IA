// Índice completo de comandos activos, separado por categoría y en bloques legibles.
import { enviarMenu } from "../disenos.js";

const handler = async (msg, { conn, usedPrefix }) => {
  const chatId = msg.key.remoteJid;
  const p = usedPrefix || global.prefixes?.[0] || ".";
  try { await conn.sendMessage2(chatId, { react: { text: "🧩", key: msg.key } }, msg); } catch {}

  const labels = {
    pluginsowner: "👑 OWNER · PRIVACIDAD Y ADMINISTRACIÓN",
    pluginsgrupos: "👥 GRUPOS · MODERACIÓN",
    pluginsrpg: "🎮 RPG · PERSONAJES Y EVENTOS",
    pluginsventas: "💳 VENTAS · TIENDA Y FACTURACIÓN",
    plugins: "🧩 GENERAL · MULTIMEDIA Y HERRAMIENTAS"
  };
  const categories = new Map();
  for (const pl of global.plugins || []) {
    const source = String(pl?._sourcePath || pl?.file || "").replace(/\\/g, "/");
    const folder = source.split("/").find(part => Object.hasOwn(labels, part)) || "plugins";
    const raw = pl?.command;
    const commands = (Array.isArray(raw) ? raw : (typeof raw === "string" ? [raw] : []))
      .filter(c => typeof c === "string" && c.trim());
    if (!commands.length) continue;
    if (!categories.has(folder)) categories.set(folder, new Set());
    for (const command of commands) categories.get(folder).add(command.trim());
  }

  const order = ["pluginsowner", "pluginsgrupos", "pluginsrpg", "pluginsventas", "plugins"];
  const secciones = [];
  for (const key of order) {
    if (!categories.has(key)) continue;
    const commands = [...categories.get(key)].sort((a, b) => a.localeCompare(b));
    const size = 18;
    for (let i = 0; i < commands.length; i += size) {
      const part = commands.slice(i, i + size);
      const suffix = i ? ` · CONTINUACIÓN ${Math.floor(i / size) + 1}` : "";
      secciones.push({ titulo: `${labels[key]}${suffix}`, items: part.map(c => `${p}${c}`) });
    }
  }
  const total = [...categories.values()].reduce((sum, set) => sum + set.size, 0);
  return enviarMenu(conn, chatId, msg, "allmenu", {
    titulo: "ÍNDICE DE COMANDOS",
    info: [["Comandos activos", total], ["Prefijo", p]],
    secciones,
    nota: `Para ver instrucciones y ejemplos, abrí ${p}menuowner, ${p}menugrupo o ${p}menurpg.`
  });
};
handler.command = ["allmenu"];
handler.help = ["allmenu"];
handler.tags = ["menu"];
export default handler;
