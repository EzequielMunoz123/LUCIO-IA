#!/data/data/com.termux/files/usr/bin/bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ -z "${PREFIX:-}" || ! -d "$PREFIX" || ! -x "$PREFIX/bin/pkg" ]]; then
  echo "❌ Este instalador es únicamente para Termux."
  exit 1
fi

echo "💜 LUCIO-IA 1.5.0 — instalador Termux"
echo "📁 Proyecto: $ROOT"

echo "📦 Actualizando paquetes de Termux..."
pkg update
pkg upgrade -y

echo "🧰 Instalando herramientas y bibliotecas del sistema..."
pkg install -y nodejs-lts npm git ffmpeg python make clang pkg-config   cairo pango libpng libjpeg-turbo giflib librsvg

for cmd in node npm git ffmpeg python make clang; do
  command -v "$cmd" >/dev/null 2>&1 || {
    echo "❌ Falta el comando requerido: $cmd"
    exit 1
  }
done

NODE_MAJOR="$(node -p 'Number(process.versions.node.split(".")[0])')"
if (( NODE_MAJOR < 20 )); then
  echo "❌ LUCIO-IA necesita Node.js 20 o superior. Detectado: $(node -v)"
  exit 1
fi

echo "🔎 Node: $(node -v) | npm: $(npm -v) | Arquitectura: $(node -p 'process.arch')"
if [[ "$(node -p 'process.arch')" != "arm64" ]]; then
  echo "⚠️ Termux fue preparado para Android ARM64; esta arquitectura no fue validada."
fi

# Termux no utiliza el Android NDK tradicional. Node-gyp puede descargar
# cabeceras oficiales que referencian android_ndk_path sin definirlo.
# Esta definición evita el error de GYP observado en Termux.
export GYP_DEFINES="${GYP_DEFINES:+$GYP_DEFINES }android_ndk_path=''"
# Si el paquete de Node de Termux incluye sus cabeceras parcheadas, preferirlas
# a las cabeceras oficiales descargadas por node-gyp.
if [[ -f "$PREFIX/include/node/common.gypi" ]]; then
  export npm_config_nodedir="$PREFIX"
  echo "✅ Se usarán las cabeceras locales de Termux: $PREFIX/include/node"
else
  echo "⚠️ No se encontraron cabeceras locales; GYP_DEFINES se aplicará como compatibilidad."
fi

echo "🧹 Comprobando archivos esenciales..."
for file in package.json package-lock.json index.js owner.json; do
  [[ -s "$file" ]] || { echo "❌ Falta $file"; exit 1; }
done

echo "📥 Instalando dependencias exactas desde package-lock.json..."
npm ci --foreground-scripts

# sharp no publica un binario nativo Android. En Termux ARM64 se solicita
# el paquete Linux ARM64, una solución reportada para sharp 0.35.x en Termux.
if ! node --input-type=module -e "await import('sharp')" >/dev/null 2>&1; then
  SHARP_VERSION="$(node -p "require('./package-lock.json').packages['node_modules/sharp'].version")"
  echo "🖼️ Preparando sharp para ARM64 desde su distribución Linux..."
  npm install --no-save --package-lock=false --os=linux --cpu=arm64 "sharp@$SHARP_VERSION"
fi

echo "🧪 Verificando árbol de dependencias..."
npm ls --depth=0

echo "🗃️ Probando better-sqlite3..."
node --input-type=commonjs -e "const Database=require('better-sqlite3');const db=new Database(':memory:');db.prepare('SELECT 1 AS ok').get();db.close();console.log('✅ better-sqlite3 funciona')"

echo "🎨 Comprobando módulos multimedia disponibles..."
node --input-type=module -e "for (const p of ['canvas','sharp','fluent-ffmpeg']) { try { await import(p); console.log('✅ '+p+' disponible') } catch(e) { console.error('❌ '+p+': '+e.message); process.exitCode=1 } }"
ffmpeg -version | head -n 1

echo
echo "✅ Instalación y pruebas de dependencias terminadas."
echo "▶️ Para iniciar LUCIO-IA ejecutá: npm start"
