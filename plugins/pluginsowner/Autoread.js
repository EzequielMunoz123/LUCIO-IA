import { isOwnerCheck } from '../../libs/adminCheck.js';
import { getConfig, setConfig } from '../../db.js';

const handler = async (msg, { conn, args = [] }) => {
  const chatId = msg?.key?.remoteJid;
  if (!isOwnerCheck(msg) && !msg?.key?.fromMe) {
    return conn.sendMessage(chatId, { text: '⛔ Solo el owner puede configurar Auto Read.' }, { quoted: msg });
  }
  const estado = String(args[0] || '').toLowerCase();
  if (!['on', 'off'].includes(estado)) {
    return conn.sendMessage(chatId, { text: '🎛️ Usa: .autoread on / .autoread off' }, { quoted: msg });
  }
  setConfig('global', 'autoread', estado === 'on' ? 1 : 0);
  return conn.sendMessage(chatId, { text: `✅ Auto Read ${estado === 'on' ? 'activado' : 'desactivado'}.` }, { quoted: msg });
};

handler.command = ['autoread', 'autoleer', 'autoreload'];
handler.help = ['autoread on/off'];
handler.tags = ['owner'];
handler.run = (sock) => {
  if (sock.__lucioAutoReadListener) return;
  sock.__lucioAutoReadListener = true;
  sock.ev.on('messages.upsert', async ({ messages = [] } = {}) => {
    try {
      if (String(getConfig('global', 'autoread') || '0') !== '1') return;
      const keys = messages.filter(m => m?.key && !m.key.fromMe && !String(m.key.remoteJid || '').endsWith('@status')).map(m => m.key);
      if (keys.length) await sock.readMessages(keys);
    } catch (e) { console.error('[autoread] No se pudieron marcar mensajes como leídos:', e?.message || e); }
  });
};

export default handler;
