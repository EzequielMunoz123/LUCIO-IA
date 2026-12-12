import fs from 'fs';
import path from 'path';

const handler = async (msg, { conn, args }) => {
  const chatId = msg?.key?.remoteJid;
  const ownerPath = path.resolve("owner.json");
  let owners = [];
  try {
    owners = fs.existsSync(ownerPath) ? JSON.parse(fs.readFileSync(ownerPath, "utf8")) : [];
  } catch (error) {
    console.error("[git] No se pudo leer owner.json:", error?.message || error);
  }

  // En chats privados WhatsApp puede entregar un LID en remoteJid y el PN
  // real en senderPn/participantPn/alt. Revisamos todas las identidades
  // disponibles, pero solo autorizamos coincidencias exactas de owner.json.
  const candidates = [
    msg?.sender,
    msg?.realNumber,
    msg?.senderPn,
    msg?.participantPn,
    msg?.realJid,
    msg?.key?.senderPn,
    msg?.key?.participantPn,
    msg?.key?.senderAlt,
    msg?.key?.participantAlt,
    msg?.key?.participant,
    msg?.key?.remoteJid
  ].filter(Boolean).map((value) => {
    if (typeof value === "string") return value.replace(/:\d+@/, "@");
    return String(value?.id || value?.jid || value?.lid || value?._serialized || "");
  });

  const numbers = new Set(candidates.map((value) => value.replace(/\D/g, "")).filter(Boolean));
  // Baileys puede entregar el remitente como LID; resolverlo a PN si el mapa está disponible.
  for (const jid of candidates) {
    if (jid.endsWith("@lid") && global.lidMap instanceof Map) {
      const pn = global.lidMap.get(jid);
      if (pn) numbers.add(String(pn).replace(/\D/g, ""));
    }
  }
  const ownerNumbers = (Array.isArray(owners) ? owners : []).flatMap((entry) =>
    Array.isArray(entry) ? entry : [entry]
  ).map((value) => String(value || "").replace(/\D/g, "")).filter(Boolean);

  const isOwner = ownerNumbers.some((number) => numbers.has(number)) ||
    candidates.some((jid) => {
      try { return typeof global.isOwner === "function" && global.isOwner(jid); }
      catch { return false; }
    });
  const isFromMe = msg?.key?.fromMe === true;

  if (!isOwner && !isFromMe) {
    await conn.sendMessage(chatId, {
      text: "⛔ *Solo los dueños del bot pueden usar este comando.*"
    }, { quoted: msg });
    return;
  }

  const commandName = args[0];
  if (!commandName) {
    await conn.sendMessage(chatId, {
      text: "📁 *Debes escribir el nombre del comando que quieres buscar.*\n\nEjemplo: *.git play*"
    }, { quoted: msg });
    return;
  }

  const rootDir = process.cwd();
  let encontrado = null;

  function buscarPorContenido(dir) {
    const archivos = fs.readdirSync(dir);
    for (const archivo of archivos) {
      const fullPath = path.join(dir, archivo);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory()) {
        const result = buscarPorContenido(fullPath);
        if (result) return result;
      } else if (archivo.endsWith(".js")) {
        const contenido = fs.readFileSync(fullPath, "utf-8");
        const match = contenido.match(/handler\.command\s*=\s*\[(.*?)\]/);
        if (match) {
          const comandos = match[1].replace(/['"`\s]/g, "").split(",");
          if (comandos.includes(commandName)) {
            return fullPath;
          }
        }
      }
    }
    return null;
  }

  encontrado = buscarPorContenido(rootDir);

  if (!encontrado) {
    await conn.sendMessage(chatId, {
      text: `❌ *No se encontró ningún archivo con el comando* \`${commandName}\``
    }, { quoted: msg });
    return;
  }

  await conn.sendMessage(chatId, {
    document: fs.readFileSync(encontrado),
    fileName: path.basename(encontrado),
    mimetype: "application/javascript"
  }, { quoted: msg });

  await conn.sendMessage(chatId, {
    react: { text: "📤", key: msg.key }
  });
};

handler.command = ["git"];
export default handler;
