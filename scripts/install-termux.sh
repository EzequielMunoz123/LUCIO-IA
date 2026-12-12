#!/data/data/com.termux/files/usr/bin/bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

on_error() {
  local code=$?
  echo
  echo "❌ La instalación se detuvo en la línea ${BASH_LINENO[0]:-desconocida} (código $code)."
  echo "📄 No se borraron owner.json, sesiones, bases de datos ni archivos del bot."
  echo "🧾 Copiá desde el primer mensaje que diga npm error o gyp ERR! para identificar la causa."
  exit "$code"
}
trap on_error ERR

if [[ -z "${PREFIX:-}" || ! -d "$PREFIX" || ! -x "$PREFIX/bin/pkg" ]]; then
  echo "❌ Abrí Termux y ejecutá este instalador desde la carpeta de LUCIO-IA."
  exit 1
fi

echo "💜 LUCIO-IA 1.5.0 — instalación Android/Termux"
echo "📁 Proyecto: $ROOT"
echo "📱 Arquitectura: $(uname -m)"

for file in package.json package-lock.json index.js owner.json; do
  [[ -s "$file" ]] || { echo "❌ Falta el archivo obligatorio: $file"; exit 1; }
done

echo
echo "1/7 — 📦 Actualizando Termux"
pkg update
pkg upgrade -y

echo
echo "2/7 — 🧰 Instalando herramientas y bibliotecas nativas"
pkg install -y nodejs-lts npm git ffmpeg python make clang pkg-config binutils libcairo pango libpng libjpeg-turbo giflib librsvg

for cmd in node npm git ffmpeg ffprobe python make clang pkg-config; do
  command -v "$cmd" >/dev/null 2>&1 || { echo "❌ No se instaló el comando requerido: $cmd"; exit 1; }
done

NODE_VERSION="$(node -p 'process.versions.node')"
NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
NODE_MINOR="$(node -p 'Number(process.versions.node.split(".")[1])')"
if (( NODE_MAJOR < 20 || (NODE_MAJOR == 20 && NODE_MINOR < 9) )); then
  echo "❌ LUCIO-IA requiere Node.js 20.9 o superior. Detectado: v$NODE_VERSION"
  echo "   En Termux actualizá con: pkg upgrade -y && pkg install -y nodejs-lts"
  exit 1
fi
if [[ "$(node -p 'process.arch')" != "arm64" ]]; then
  echo "❌ Esta instalación está preparada para Android ARM64. Detectado: $(node -p 'process.arch')"
  exit 1
fi
echo "✅ Node $(node -v) | npm $(npm -v) | Python $(python --version 2>&1)"

echo
echo "3/7 — 🔧 Preparando node-gyp para Android (sin Android NDK)"
# Termux usa Bionic y sus propias cabeceras; no debe compilar como Linux/glibc.
export GYP_DEFINES="${GYP_DEFINES:+$GYP_DEFINES }android_ndk_path=''"
mkdir -p "$HOME/.gyp"
cat > "$HOME/.gyp/include.gypi" <<'GYP'
{
  'variables': {
    'android_ndk_path': ''
  }
}
GYP
if [[ -s "$PREFIX/include/node/common.gypi" && -d "$PREFIX/include/node" ]]; then
  export npm_config_nodedir="$PREFIX"
  echo "✅ Cabeceras nativas de Termux detectadas: $PREFIX/include/node"
else
  unset npm_config_nodedir || true
  echo "⚠️ No están las cabeceras locales; node-gyp usará GYP_DEFINES y la compatibilidad de ~/.gyp."
fi
# Forzar compilación desde fuente de los módulos nativos para no intentar usar
# binarios Linux/glibc que no son compatibles con Android/Bionic.
export npm_config_build_from_source=true

echo
echo "4/7 — 🧩 Comprobando bibliotecas de Canvas"
pkg-config --exists cairo pango || {
  echo "❌ Termux no encuentra Cairo/Pango mediante pkg-config."
  echo "   Revisá: pkg install -y libcairo pango pkg-config"
  exit 1
}
echo "✅ Cairo $(pkg-config --modversion cairo) | Pango $(pkg-config --modversion pango)"

echo
echo "5/7 — 📥 Instalando dependencias exactas del proyecto"
echo "   Se instalarán desde package-lock.json; sharp usa su respaldo WASM en Android."
npm ci --foreground-scripts --no-audit --no-fund

echo
echo "6/7 — 🧪 Probando módulos reales (no solo que estén instalados)"
npm ls --depth=0

node --input-type=commonjs <<'NODE'
const Database = require('better-sqlite3');
const db = new Database(':memory:');
const row = db.prepare('SELECT 42 AS answer').get();
db.close();
if (row.answer !== 42) throw new Error('SQLite devolvió un resultado incorrecto');
console.log('✅ better-sqlite3: crear base, consultar y cerrar');
NODE

node --input-type=module <<'NODE'
import { createCanvas } from 'canvas';
const canvas = createCanvas(8, 8);
const ctx = canvas.getContext('2d');
ctx.fillRect(0, 0, 8, 8);
const png = canvas.toBuffer('image/png');
if (!png.length) throw new Error('Canvas generó un PNG vacío');
console.log('✅ canvas: dibujar y exportar PNG');

import sharp from 'sharp';
const output = await sharp({
  create: { width: 8, height: 8, channels: 4, background: '#7c3aed' }
}).png().toBuffer();
if (!output.length) throw new Error('sharp generó una imagen vacía');
console.log('✅ sharp: WebAssembly/native y exportación PNG');

await import('@whiskeysockets/baileys');
console.log('✅ Baileys: importación correcta');

await import('fluent-ffmpeg');
console.log('✅ fluent-ffmpeg: importación correcta');
NODE

ffmpeg -hide_banner -version | head -n 1
ffprobe -hide_banner -version | head -n 1

echo
echo "7/7 — 🎉 Instalación y pruebas terminadas"
echo "▶️ Iniciá LUCIO-IA con: npm start"
echo "🔐 Tus archivos owner.json, sesiones y bases de datos se conservan."
