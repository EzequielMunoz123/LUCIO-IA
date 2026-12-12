import { isOwnerCheck } from '../../libs/adminCheck.js';
import { getConfig, setConfig } from '../../db.js';
import fs from 'fs';
import path from 'path';

const dataPath = path.resolve('antiprivados.json');
function loadCounts() {
  try { const value = JSON.parse(fs.readFileSync(dataPath, 'utf8')); return value && typeof value === 'object' ? value : {}; }
  catch { return {}; }
}
function saveCounts(value) {
  const tmp = `${dataPath}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, dataPath);
}

const handler = async (msg, { conn, args = [] }) => {
  const chatId = msg?.key?.remoteJid;
  if (!isOwnerCheck(msg) && !msg?.key?.fromMe) {
    return conn.sendMessage(chatId, { text: '⛔ *Acceso restringido*\nEste ajuste pertenece al propietario del bot. No se modificó ninguna configuración.' }, { quoted: msg });
  }
  const estado = String(args[0] || '').toLowerCase();
  const enabled = String(getConfig('global', 'antiprivados') || '0') === '1';
  if (['estado', 'status', 'info'].includes(estado)) {
    const counts = loadCounts();
    const warned = Object.values(counts).filter(x => x && !x.blocked && Number(x.warnings) > 0).length;
    const blocked = Object.values(counts).filter(x => x && x.blocked).length;
    return conn.sendMessage(chatId, { text: `🛡️ *ESTADO DE ANTI PRIVADOS*\n\nEstado: *${enabled ? 'ACTIVADO' : 'DESACTIVADO'}*\nAvisos por contacto: *5*\nAcción al sexto mensaje: *bloqueo automático* (si la conexión lo permite).\nContactos con avisos: *${warned}*\nContactos bloqueados por esta función: *${blocked}*\n\nActivar: \`${args[0] ? (msg.prefix || '.') : '.'}antiprivados on\`\nDesactivar: \`${msg.prefix || '.'}antiprivados off\`\nLimpiar historial: \`${msg.prefix || '.'}antiprivados reset\`` }, { quoted: msg });
  }
  if (['reset', 'reiniciar', 'limpiar'].includes(estado)) {
    saveCounts({});
    return conn.sendMessage(chatId, { text: '🧹 *Historial reiniciado*\nSe limpiaron los contadores locales de avisos. Esto no desbloquea contactos que WhatsApp ya tenga bloqueados.' }, { quoted: msg });
  }
  if (!['on', 'off'].includes(estado)) {
    return conn.sendMessage(chatId, { text: '🛡️ *ANTI PRIVADOS — AYUDA*\n\n• `.antiprivados on` — activa la protección.\n• `.antiprivados off` — la desactiva.\n• `.antiprivados estado` — muestra el estado y estadísticas.\n• `.antiprivados reset` — limpia el historial de avisos (no desbloquea usuarios).\n\nCon la protección activa, los mensajes privados reciben hasta cinco avisos. Si el contacto vuelve a escribir después del quinto aviso, el bot intenta bloquearlo automáticamente.' }, { quoted: msg });
  }
  setConfig('global', 'antiprivados', estado === 'on' ? 1 : 0);
  return conn.sendMessage(chatId, { text: estado === 'on'
    ? '🛡️ *ANTI PRIVADOS ACTIVADO*\n\nLa protección ya está en funcionamiento. Los contactos que escriban por privado recibirán cinco avisos claros; si vuelven a escribir después del quinto, LUCIO-IA intentará bloquearlos automáticamente. Los grupos y los mensajes del owner no se ven afectados.'
    : '🔕 *ANTI PRIVADOS DESACTIVADO*\n\nLa protección dejó de actuar sobre nuevos mensajes privados. El historial de avisos se conserva; podés borrarlo con `.antiprivados reset`. Los bloqueos que WhatsApp ya aplicó no se revierten automáticamente.' }, { quoted: msg });
};
handler.command = ['antiprivados', 'antiprivado'];
handler.help = ['antiprivados on/off/estado/reset'];
handler.tags = ['owner'];
handler.run = (sock) => {
  if (sock.__lucioAntiPrivadosListener) return;
  sock.__lucioAntiPrivadosListener = true;
  sock.ev.on('messages.upsert', async ({ messages = [] } = {}) => {
    if (String(getConfig('global', 'antiprivados') || '0') !== '1') return;
    for (const m of messages) {
      try {
        const jid = String(m?.key?.remoteJid || '');
        if (!jid || m?.key?.fromMe || jid.endsWith('@g.us') || jid.endsWith('@status') || jid === 'status@broadcast' || !(/@(s\.whatsapp\.net|lid)$/.test(jid))) continue;
        if (isOwnerCheck(m) || isOwnerCheck(jid)) continue;
        const data = loadCounts();
        const entry = data[jid] && typeof data[jid] === 'object' ? data[jid] : { warnings: 0, blocked: false };
        if (entry.blocked) continue;
        if (entry.warnings < 5) {
          entry.warnings += 1;
          data[jid] = entry;
          saveCounts(data);
          await sock.sendMessage(jid, { text: `🛡️ *LUCIO-IA · AVISO ${entry.warnings}/5*\n\nEste bot no brinda atención por mensajes privados. Por favor, no continúes escribiendo por este chat.\n\n${entry.warnings < 5 ? `Te quedan ${5 - entry.warnings} aviso(s). Si volvés a escribir después del quinto aviso, el bot intentará bloquear este contacto automáticamente.` : 'Este fue el quinto aviso. Si enviás otro mensaje, el bot intentará bloquear este contacto automáticamente.'}` });
          continue;
        }
        if (typeof sock.updateBlockStatus !== 'function') {
          await sock.sendMessage(jid, { text: '⛔ *LUCIO-IA · BLOQUEO NO DISPONIBLE*\nYa se enviaron los cinco avisos, pero WhatsApp no habilitó la función de bloqueo en esta conexión. No se pudo completar el bloqueo automático.' });
          continue;
        }
        await sock.updateBlockStatus(jid, 'block');
        entry.blocked = true;
        data[jid] = entry;
        saveCounts(data);
        console.log(`[antiprivados] Contacto bloqueado tras 5 avisos: ${jid}`);
      } catch (e) { console.error('[antiprivados] Error procesando privado:', e?.message || e); }
    }
  });
};

export default handler;
