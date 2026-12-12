import fs from 'fs';
import path from 'path';

const CONFIG = path.resolve('./canal_oficial.json');
let configCache = null;
function readConfig() {
  if (configCache) return configCache;
  try { configCache = JSON.parse(fs.readFileSync(CONFIG, 'utf8')); } catch { configCache = { enabled: false, newsletterJid: '', newsletterName: '' }; }
  return configCache;
}
function writeConfig(data) {
  const tmp = CONFIG + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, CONFIG);
  configCache = data;
}
function ownerOf(msg) {
  const sender = String(msg?.key?.participant || msg?.key?.remoteJid || '').replace(/:\d+@/, '@');
  return !!msg?.key?.fromMe || (typeof global.isOwner === 'function' && global.isOwner(sender));
}

export function installCanalAttribution(sock) {
  if (!sock || sock.__lucioCanalWrapped || typeof sock.sendMessage !== 'function') return;
  const original = sock.sendMessage.bind(sock);
  sock.sendMessage = async (jid, content, options) => {
    const cfg = readConfig();
    if (!cfg.enabled || !cfg.newsletterJid || !cfg.newsletterName || !content || typeof content !== 'object' || content.react || content.protocolMessage) {
      return original(jid, content, options);
    }
    const existing = content.contextInfo || {};
    if (existing.forwardedNewsletterMessageInfo) return original(jid, content, options);
    const enriched = {
      ...content,
      contextInfo: {
        ...existing,
        forwardingScore: Math.max(1, Number(existing.forwardingScore) || 0),
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: cfg.newsletterJid,
          serverMessageId: 1,
          newsletterName: cfg.newsletterName,
          contentType: 1
        }
      }
    };
    return original(jid, enriched, options);
  };
  sock.__lucioCanalWrapped = true;
}

// El loader importa este módulo antes de crear los sockets.
global.installCanalAttribution = installCanalAttribution;

const handler = async (msg, { conn, args, command, text }) => {
  const chat = msg.key.remoteJid;
  if (!ownerOf(msg)) return conn.sendMessage(chat, { text: '🚫 Solo el owner puede configurar el canal oficial.' }, { quoted: msg });
  const cfg = readConfig();
  if (command === 'setcanal') {
    const link = String(text || args.join(' ') || '').trim();
    const match = link.match(/(?:whatsapp\.com\/channel\/|wa\.me\/channel\/)([A-Za-z0-9_-]+)/i);
    if (!match) return conn.sendMessage(chat, { text: 'Uso: /setcanal https://whatsapp.com/channel/INVITECODE\nPasame el enlace de invitación de tu canal oficial.' }, { quoted: msg });
    try {
      if (typeof conn.newsletterMetadata !== 'function') throw new Error('Esta versión de Baileys no permite consultar los datos del canal.');
      const metadata = await conn.newsletterMetadata('invite', match[1]);
      const jid = metadata?.id || metadata?.jid || metadata?.thread_metadata?.id;
      const rawName = metadata?.name || metadata?.subject || metadata?.thread_metadata?.name;
      const name = typeof rawName === 'string' ? rawName : (rawName?.text || rawName?.name || '');
      if (!jid || !String(jid).endsWith('@newsletter') || !name) throw new Error('No pude obtener el ID y nombre del canal desde ese enlace.');
      writeConfig({ ...cfg, newsletterJid: jid, newsletterName: name, enabled: false });
      return conn.sendMessage(chat, { text: `✅ Canal guardado: *${name}*\nID: ${jid}\n\nAhora activalo con /canal on. La atribución es visual mediante metadatos de WhatsApp; no publica ni reenvía realmente cada mensaje al canal.` }, { quoted: msg });
    } catch (e) {
      return conn.sendMessage(chat, { text: `❌ No pude verificar ese canal: ${e.message}` }, { quoted: msg });
    }
  }
  const value = String(args[0] || '').toLowerCase();
  if (value === 'on' || value === 'off') {
    if (value === 'on' && (!cfg.newsletterJid || !cfg.newsletterName)) return conn.sendMessage(chat, { text: '⚠️ Primero configurá tu canal con /setcanal y su enlace de invitación.' }, { quoted: msg });
    writeConfig({ ...cfg, enabled: value === 'on' });
    return conn.sendMessage(chat, { text: value === 'on' ? `✅ Atribución visual activada para *${cfg.newsletterName}*.` : '✅ Atribución visual desactivada.' }, { quoted: msg });
  }
  return conn.sendMessage(chat, { text: `📣 *CANAL OFICIAL*\n/setcanal <enlace de invitación> — vincular canal\n/canal on — activar atribución\n/canal off — desactivar\n\nEstado: ${cfg.enabled ? 'ACTIVADO' : 'DESACTIVADO'}\nCanal: ${cfg.newsletterName || 'sin configurar'}` }, { quoted: msg });
};
handler.command = ['canal', 'setcanal'];
export default handler;
