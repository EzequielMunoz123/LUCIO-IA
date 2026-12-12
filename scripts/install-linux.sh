#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [[ ! -f /etc/debian_version ]]; then
  echo "❌ Este instalador está preparado para Debian/Ubuntu."
  exit 1
fi

echo "💜 LUCIO-IA 1.5.0 — instalador Debian/Ubuntu"
sudo apt-get update
sudo apt-get install -y git curl ffmpeg python3 make g++ build-essential pkg-config \
  libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev

if ! command -v node >/dev/null 2>&1 || [[ "$(node -p 'Number(process.versions.node.split(".")[0])')" -lt 20 ]]; then
  echo "❌ Instalá Node.js 22 LTS desde NodeSource o el repositorio oficial de tu distribución y volvé a ejecutar este instalador."
  exit 1
fi
command -v npm >/dev/null 2>&1 || { echo "❌ npm no está instalado."; exit 1; }

for file in package.json package-lock.json index.js owner.json; do
  [[ -s "$file" ]] || { echo "❌ Falta $file"; exit 1; }
done

echo "📥 Instalando dependencias exactas..."
npm ci --foreground-scripts
echo "🧪 Verificando dependencias..."
npm ls --depth=0
node --input-type=commonjs -e "const Database=require('better-sqlite3');const db=new Database(':memory:');db.prepare('SELECT 1 AS ok').get();db.close();console.log('✅ better-sqlite3 funciona')"
node --input-type=module -e "for (const p of ['canvas','sharp','fluent-ffmpeg']) { try { await import(p); console.log('✅ '+p+' disponible') } catch(e) { console.error('❌ '+p+': '+e.message); process.exitCode=1 } }"
ffmpeg -version | head -n 1
echo "✅ Instalación y pruebas terminadas. Iniciá con: npm start"
