// plugins/pluginsgrupos/Exit.js — El owner hace salir al bot del grupo actual.
const handler = async (msg, { conn }) => {
  const chatId = msg.key?.remoteJid || "";
  const sender = msg.realJid || msg.key?.participant || msg.key?.remoteJid || "";
  const isOwner = typeof global.isOwner === "function" && global.isOwner(sender);

  if (!chatId.endsWith("@g.us")) {
    return conn.sendMessage(chatId, { text: "❌ Este comando solo funciona dentro de un grupo." }, { quoted: msg });
  }
  if (!isOwner) {
    return conn.sendMessage(chatId, { text: "⛔ Solo el owner puede hacer que el bot salga de un grupo." }, { quoted: msg });
  }

  try {
    await conn.sendMessage(chatId, { text: "👋 El owner indicó que salga de este grupo. ¡Hasta pronto!" }, { quoted: msg });
    await conn.groupLeave(chatId);
  } catch (error) {
    console.error("[exit] No se pudo salir del grupo:", error);
    await conn.sendMessage(chatId, { text: "❌ No pude salir del grupo. Revisá la conexión e intentá nuevamente." }, { quoted: msg }).catch(() => {});
  }
};

handler.command = ["exit"];
handler.tags = ["group"];
handler.help = ["exit"];
export default handler;
