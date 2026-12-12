import { getConfig, setConfig, deleteConfig } from "../../db.js";
import { isAdminByNumber, numeroDelRemitente } from "../../libs/adminCheck.js";
const handler = async (msg, { conn, args }) => {
 const chat=msg.key.remoteJid||"";
 if(!chat.endsWith("@g.us")) return conn.sendMessage(chat,{text:"❌ Solo funciona en grupos."},{quoted:msg});
 const sender=numeroDelRemitente(msg); const admin=await isAdminByNumber(conn,chat,sender);
 if(!admin&&!msg.key.fromMe) return conn.sendMessage(chat,{text:"🚫 Solo administradores."},{quoted:msg});
 const state=String(args?.[0]||"").toLowerCase();
 if(!["on","off"].includes(state)) return conn.sendMessage(chat,{text:"Uso: .antibots on/off\nDetecta cuentas que WhatsApp marque explícitamente como bot; aplica 3 advertencias antes de expulsar."},{quoted:msg});
 if(state==="on") setConfig(chat,"antibots",1); else deleteConfig(chat,"antibots");
 return conn.sendMessage(chat,{text:`🤖 AntiBots ${state==="on"?"ACTIVADO":"DESACTIVADO"}.\nNota: WhatsApp/Baileys no identifica universalmente todos los subbots; solo se actúa cuando la metadata marca explícitamente la cuenta como bot.`},{quoted:msg});
};
handler.command=["antibots"]; handler.help=["antibots on/off"]; handler.tags=["group"]; export default handler;
