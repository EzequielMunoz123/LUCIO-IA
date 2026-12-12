import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'luciorpg.json');
const COOLDOWN = 24 * 60 * 60 * 1000;
const ACTIVIDADES = {
  arbol: { emoji: '🎄', titulo: 'Decoraste el árbol', min: 120, max: 260, xp: 90, item: 'esfera navideña', frase: 'Colocaste una esfera brillante en el árbol del pueblo.' },
  regalo: { emoji: '🎁', titulo: 'Preparaste un regalo', min: 150, max: 300, xp: 110, item: 'regalo envuelto', frase: 'Un vecino te agradeció el detalle con una recompensa.' },
  trineo: { emoji: '🛷', titulo: 'Ayudaste con el trineo', min: 180, max: 340, xp: 130, item: 'campanita', frase: 'Ajustaste los patines y probaste el trineo en la nieve.' },
  reno: { emoji: '🦌', titulo: 'Cuidaste a los renos', min: 130, max: 280, xp: 100, item: 'zanahoria', frase: 'Alimentaste a los renos y ganaste su confianza.' },
  duende: { emoji: '🧝', titulo: 'Trabajaste con los duendes', min: 170, max: 320, xp: 120, item: 'herramienta de duende', frase: 'Ayudaste en el taller del Polo Norte.' },
  galleta: { emoji: '🍪', titulo: 'Horneaste galletas', min: 100, max: 240, xp: 80, item: 'galleta navideña', frase: 'Preparaste una tanda de galletas para el pueblo.' },
  nieve: { emoji: '☃️', titulo: 'Construiste un muñeco de nieve', min: 110, max: 250, xp: 85, item: 'bola de nieve', frase: 'El muñeco quedó enorme y todos fueron a verlo.' },
  villancico: { emoji: '🎶', titulo: 'Cantaste un villancico', min: 90, max: 220, xp: 75, item: 'nota musical', frase: 'Tu música alegró la plaza y recibiste una propina.' },
  nochebuena: { emoji: '🌟', titulo: 'Viviste la Nochebuena', min: 250, max: 450, xp: 180, item: 'estrella', frase: 'Compartiste una cena especial y recibiste un obsequio.' }
};

function loadDB() {
  const db = fs.existsSync(DB_PATH) ? JSON.parse(fs.readFileSync(DB_PATH, 'utf8')) : {};
  if (!Array.isArray(db.usuarios)) db.usuarios = [];
  return db;
}
function saveDB(db) { fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2)); }
function applyXP(user, amount) {
  user.nivel = Math.max(1, Number(user.nivel) || 1);
  user.xp = (Number(user.xp) || 0) + amount;
  let levels = 0;
  let need = 100 + user.nivel * 20;
  while (user.xp >= need) { user.xp -= need; user.nivel++; levels++; need = 100 + user.nivel * 20; }
  return levels;
}
const handler = async (msg, { conn, command }) => {
  const chat = msg.key.remoteJid;
  const sender = msg.key.participant || msg.key.remoteJid;
  const number = String(sender || '').replace(/\D/g, '');
  const db = loadDB();
  const user = db.usuarios.find(u => String(u.numero) === number);
  if (!user) return conn.sendMessage(chat, { text: '❌ Primero registrate en el RPG con *.rpg Nombre Apellido Edad FechaNacimiento*.' }, { quoted: msg });
  if (command === 'navidad') {
    const inv = user.inventarioNavidad || {};
    const items = Object.entries(inv).filter(([, n]) => n > 0).map(([name, n]) => `• ${name}: ${n}`).join('\n') || 'Todavía no conseguiste objetos.';
    return conn.sendMessage(chat, { text: `🎄 *EVENTO NAVIDEÑO RPG*\n\nCompletá actividades para ganar créditos, XP y objetos coleccionables. Cada actividad se puede hacer una vez cada 24 horas.\n\n🎄 /arbol\n🎁 /regalo\n🛷 /trineo\n🦌 /reno\n🧝 /duende\n🍪 /galleta\n☃️ /nieve\n🎶 /villancico\n🌟 /nochebuena\n\n🎒 *Tu colección:*\n${items}` }, { quoted: msg });
  }
  const action = ACTIVIDADES[command];
  if (!action) return;
  user.navidadCooldowns = user.navidadCooldowns || {};
  const now = Date.now();
  const last = Number(user.navidadCooldowns[command]) || 0;
  if (now - last < COOLDOWN) {
    const hours = Math.ceil((COOLDOWN - (now - last)) / 3600000);
    return conn.sendMessage(chat, { text: `⏳ Ya completaste esta actividad. Volvé a intentarlo en aproximadamente *${hours} h*.` }, { quoted: msg });
  }
  const credits = Math.floor(Math.random() * (action.max - action.min + 1)) + action.min;
  const xp = action.xp;
  user.creditos = (Number(user.creditos) || 0) + credits;
  const levels = applyXP(user, xp);
  user.inventarioNavidad = user.inventarioNavidad || {};
  user.inventarioNavidad[action.item] = (Number(user.inventarioNavidad[action.item]) || 0) + 1;
  user.navidadCooldowns[command] = now;
  saveDB(db);
  const levelText = levels ? `\n🎉 ¡Subiste ${levels} nivel(es)! Ahora sos nivel *${user.nivel}*.` : '';
  return conn.sendMessage(chat, { text: `${action.emoji} *${action.titulo}*\n\n${action.frase}\n\n💳 +${credits} créditos\n✨ +${xp} XP\n🎒 +1 ${action.item}${levelText}` }, { quoted: msg });
};
handler.command = ['navidad', ...Object.keys(ACTIVIDADES)];
export default handler;
