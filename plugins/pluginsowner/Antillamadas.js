import { isOwnerCheck } from '../../libs/adminCheck.js';
import { getConfig, setConfig } from '../../db.js';

const handler = async (msg, { conn, args = [] }) => {
  const chatId = msg?.key?.remoteJid;
  if (!isOwnerCheck(msg) && !msg?.key?.fromMe) {
    return conn.sendMessage(chatId, { text: '⛔ Solo el owner puede configurar Anti llamadas.' }, { quoted: msg });
  }
  const estado = String(args[0] || '').toLowerCase();
  if (!['on', 'off'].includes(estado)) {
    return conn.sendMessage(chatId, { text: '🎛️ Usa: .antillamadas on / .antillamadas off' }, { quoted: msg });
  }
  setConfig('global', 'antillamadas', estado === 'on' ? 1 : 0);
  return conn.sendMessage(chatId, { text: `✅ Anti llamadas ${estado === 'on' ? 'activado' : 'desactivado'}. ${estado === 'on' ? 'Se rechazarán las llamadas y se intentará bloquear al número.' : ''}`.trim() }, { quoted: msg });
};

handler.command = ['antillamadas', 'anticalls'];
handler.help = ['antillamadas on/off'];
handler.tags = ['owner'];
handler.run = (sock) => {
  if (sock.__lucioAntiCallsListener) return;
  sock.__lucioAntiCallsListener = true;
  sock.ev.on('call', async (calls = []) => {
    try {
      if (String(getConfig('global', 'antillamadas') || '0') !== '1') return;
      for (const call of Array.isArray(calls) ? calls : [calls]) {
        const caller = String(call?.from || call?.chatId || '');
        if (!caller || caller.endsWith('@g.us') || caller === sock.user?.id) continue;
        if (isOwnerCheck(caller)) continue;
        if (call?.status && !['offer', 'ringing'].includes(String(call.status).toLowerCase())) continue;
        try {
          if (call?.id && typeof sock.rejectCall === 'function') await sock.rejectCall(call.id, caller);
        } catch (e) { console.error('[antillamadas] No se pudo rechazar la llamada:', e?.message || e); }
        try {
          if (typeof sock.updateBlockStatus === 'function') await sock.updateBlockStatus(caller, 'block');
          else console.error('[antillamadas] Esta versión de Baileys no expone updateBlockStatus.');
        } catch (e) { console.error('[antillamadas] No se pudo bloquear al contacto:', e?.message || e); }
      }
    } catch (e) { console.error('[antillamadas] Error procesando llamada:', e?.message || e); }
  });
};

export default handler;
