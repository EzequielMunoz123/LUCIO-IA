import { getConfig, setConfig, deleteConfig } from "../../db.js";
import { isAdminByNumber, numeroDelRemitente } from "../../libs/adminCheck.js";

const handler = async (msg, { conn, args }) => {
  const chat = msg.key.remoteJid || "";
  if (!chat.endsWith("@g.us")) return conn.sendMessage(chat, { text: "❌ Solo funciona en grupos." }, { quoted: msg });
  const sender = numeroDelRemitente(msg);
  const admin = await isAdminByNumber(conn, chat, sender);
  if (!admin && !msg.key.fromMe) return conn.sendMessage(chat, { text: "🚫 Solo administradores." }, { quoted: msg });
  const state = String(args?.[0] || "").toLowerCase();
  if (!["on", "off"].includes(state)) return conn.sendMessage(chat, { text: "Uso: prefijoantilinkG on/off" }, { quoted: msg });
  if (state === "on") setConfig(chat, "antilinkG", 1); else deleteConfig(chat, "antilinkG");
  return conn.sendMessage(chat, { text: `🌐 AntiLink Global ${state === "on" ? "ACTIVADO" : "DESACTIVADO"}.\n${state === "on" ? "Se borrarán los enlaces enviados directamente. Los comandos válidos con cualquier prefijo configurado quedan permitidos. A la quinta advertencia se expulsa al infractor." : "Los enlaces ya no serán moderados por esta función."}` }, { quoted: msg });
};
handler.command = ["antilinkG", "antilinkglobal"];
handler.help = ["antilinkG on/off"];
handler.tags = ["group"];
export default handler;
