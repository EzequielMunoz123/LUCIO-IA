# ⌨️ LUCIO-IA — comandos de instalación en orden

**Importante:** elegí una sola sección (Termux o Linux/VPS) y ejecutá cada comando individualmente. Si un paso falla, no sigas: consultá [soluciones de errores](./INSTALL.md#-c-soluciones-a-errores-frecuentes).

## 📱 A. Android con Termux

### 1️⃣ Actualizar e instalar herramientas

```bash
pkg update
```

```bash
pkg upgrade -y
```

```bash
pkg install -y nodejs-lts git ffmpeg
```

```bash
pkg install -y npm
```

```bash
pkg install -y python make clang pkg-config
```

```bash
pkg install -y pango libcairo libpng libjpeg-turbo giflib librsvg
```

### 2️⃣ Verificar que todo quedó instalado

```bash
node -v
```

```bash
npm -v
```

```bash
git --version
```

```bash
ffmpeg -version
```

```bash
python --version
```

```bash
make --version
```

Node.js debe ser versión 20 o superior.

### 3️⃣ Descargar LUCIO-IA

```bash
cd ~
```

```bash
git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
```

```bash
cd LUCIO-IA
```

```bash
ls package.json
```

### 4️⃣ Instalar dependencias

```bash
npm ci
```

Si npm informa que package-lock.json y package.json no coinciden, usá esta alternativa:

```bash
npm install
```

Comprobá la instalación:

```bash
npm ls --depth=0
```

### 5️⃣ Verificar configuración

```bash
ls owner.json
```

```bash
ls index.js package.json config.js
```

Conservá el formato de owner.json. No publiques ese archivo, la sesión ni tus claves API.

### 6️⃣ Iniciar el bot

```bash
npm start
```

Seguí el método de vinculación que muestre la terminal. Mantené Termux abierto para que el bot continúe funcionando.

---

## 🖥️ B. Linux / Debian / Ubuntu / VPS

### 1️⃣ Actualizar sistema

```bash
sudo apt update
```

### 2️⃣ Instalar herramientas del sistema

```bash
sudo apt install -y git curl ffmpeg python3 make g++ build-essential pkg-config
```

### 3️⃣ Instalar bibliotecas para canvas

```bash
sudo apt install -y libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
```

### 4️⃣ Instalar Node.js 22

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
```

```bash
sudo apt install -y nodejs
```

### 5️⃣ Verificar versiones

```bash
node -v
```

```bash
npm -v
```

```bash
git --version
```

```bash
ffmpeg -version
```

```bash
python3 --version
```

### 6️⃣ Descargar el proyecto

```bash
cd ~
```

```bash
git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
```

```bash
cd LUCIO-IA
```

```bash
ls package.json
```

### 7️⃣ Instalar y comprobar dependencias

```bash
npm ci
```

Si el lockfile no coincide:

```bash
npm install
```

```bash
npm ls --depth=0
```

### 8️⃣ Comprobar configuración e iniciar

```bash
ls owner.json
```

```bash
npm start
```

---

## 🧯 C. Comandos de reparación

**Comprobar si Git puede acceder a Baileys:**

```bash
git ls-remote https://github.com/russellxz/ultra-baileys.git HEAD
```

**Reconstruir better-sqlite3 para la versión actual de Node:**

```bash
npm rebuild better-sqlite3
```

**Reconstruir canvas en Linux después de instalar sus bibliotecas:**

```bash
npm rebuild canvas
```

**Reinstalar dependencias si node_modules está dañado:**

```bash
rm -rf node_modules
```

```bash
npm ci
```

⚠️ Ejecutá el borrado de node_modules solamente desde la carpeta LUCIO-IA. No borres owner.json, sesión ni bases de datos como reparación genérica.

**Verificar FFmpeg:**

```bash
ffmpeg -version
```

**Verificar la carpeta del proyecto:**

```bash
pwd
```

```bash
ls package.json
```

## 📘 Guía con explicaciones

Para errores de Baileys/GitHub, SQLite, canvas, APIs, WhatsApp, permisos y hosting, consultá [INSTALL.md](./INSTALL.md).

