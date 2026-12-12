// plugins/pluginsgrupos/Menugrupo.js — Menú de grupos.
// El diseño, la imagen/video y el nombre salen de la personalización (setmenu).
import { enviarMenu } from "../../disenos.js";

const handler = async (msg, { conn }) => {
  const chatId = msg.key.remoteJid;
  const p = (Array.isArray(global.prefixes) && global.prefixes[0]) || ".";

  try { await conn.sendMessage2(chatId, { react: { text: "💠", key: msg.key } }, msg); } catch {}

  return enviarMenu(conn, chatId, msg, "menugrupo", {
    titulo: "MENÚ DE GRUPOS",
    info: [["Prefijos válidos", (Array.isArray(global.prefixes) ? global.prefixes : [p]).filter(Boolean).join(" · ")]],
    secciones: [
      {
        titulo: "⚙️ CONFIGURACIÓN DEL GRUPO",
        items: [
          `${p}infogrupo`, `${p}setinfo`, `${p}setname`, `${p}setfoto`,
          `${p}setwelcome`, `${p}delwelcome`, `${p}setdespedidas`,
          `${p}welcome on/off`, `${p}despedidas on/off`, `${p}setreglas`,
          `${p}reglas`, `${p}reaccion on/off`, `${p}modoadmins on/off`, `${p}configrupo`
        ]
      },
      {
        titulo: "🛡️ FILTROS Y SEGURIDAD",
        items: [
          `${p}antilink on/off — invitaciones de WhatsApp`,
          `${p}antilinkG on/off — enlaces directos`,
          `${p}antibots on/off — 3 avisos y expulsión`,
          `${p}linkall on/off`, `${p}antis on/off`, `${p}antidelete on/off`,
          `${p}antiporno on/off`, `${p}antigore on/off`, `${p}antispam on/off`,
          `${p}antiarabe on/off`, `${p}warn @user <motivo>`, `${p}unwarn @user`
        ]
      },
      {
        titulo: "🧩 ATAJOS PERSONALIZADOS",
        items: [`${p}addco — crear comando de sticker`, `${p}delco — eliminar comando de sticker`]
      },
      {
        titulo: "🛡️ ADMINISTRACIÓN",
        items: [
          `${p}promote`,
          `${p}demote`,
          `${p}daradmins`,
          `${p}quitaradmins`,
          `${p}kick`,
          `${p}tag`,
          `${p}tagall`,
          `${p}todos`,
          `${p}invocar`,
          `${p}totalchat`,
          `${p}restchat`,
          `${p}fantasmas`,
          `${p}fankick`,
          `${p}delete`,
          `${p}linkgrupo`,
          `${p}mute`,
          `${p}unmute`,
          `${p}ban`,
          `${p}unban`,
          `${p}restpro`,
          `${p}abrir (automático)`,
          `${p}cerrar (automático)`,
          `${p}abrirgrupo`,
          `${p}cerrargrupo`,
          `${p}exit — el owner hace salir al bot de este grupo`
        ]
      }
    ],
    nota: "Panel de control grupal 🛡️"
  });
};

handler.command = ["menugrupo", "grupomenu"];
handler.help = ["menugrupo"];
handler.tags = ["menu"];

export default handler;
