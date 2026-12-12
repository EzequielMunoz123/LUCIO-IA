# 📘 Instalación completa de LUCIO-IA 1.5.0

¡Bienvenido! 👋 Esta guía te acompaña desde la preparación del dispositivo hasta el primer inicio del bot.

**Seguí los pasos en orden.** Copiá los comandos de a uno y esperá a que termine cada uno antes de continuar.

> ⚠️ Esta guía corresponde al código que está en este repositorio. No garantiza que todos los proveedores externos o servicios de descarga estén disponibles permanentemente.

---

## 🗺️ Antes de empezar

Elegí dónde vas a ejecutar LUCIO-IA:

- 📱 **Android:** Termux.
- 🐧 **Servidor:** Debian, Ubuntu o VPS.

Vas a necesitar conexión a Internet y espacio libre para descargar e instalar los paquetes.

## 1️⃣ Requisitos necesarios

| Herramienta | Versión / requisito | ¿Para qué sirve? |
|---|---|---|
| Node.js | 20 o superior; recomendado 22 LTS | Ejecuta el bot. |
| npm | Incluido con Node.js | Instala las dependencias. |
| Git | Versión disponible | Descarga el repositorio y Baileys. |
| FFmpeg | Versión disponible | Procesa audio, video y stickers. |
| Python 3 | Versión disponible | Puede compilar módulos nativos. |
| Make y compilador C/C++ | Según el sistema | Compilan paquetes nativos cuando hace falta. |
| Yarn Classic | 1.22.22, opcional | Gestor alternativo declarado por el proyecto. |

## 2️⃣ Preparar Android con Termux

> 📲 Abrí Termux. Ejecutá cada línea por separado.

**Paso 1 — Actualizar los paquetes**

```bash
pkg update
```

**Paso 2 — Completar la actualización**

```bash
pkg upgrade -y
```

**Paso 3 — Instalar Node.js, Git y herramientas multimedia**

```bash
pkg install -y nodejs-lts git ffmpeg
```

**Paso 4 — Instalar herramientas de compilación**

```bash
pkg install -y python make clang
```

**Paso 5 — Comprobar Node.js**

```bash
node -v
```

**Paso 6 — Comprobar npm**

```bash
npm -v
```

**Paso 7 — Comprobar Git**

```bash
git --version
```

**Paso 8 — Comprobar FFmpeg**

```bash
ffmpeg -version
```

**Paso 9 — Comprobar Python**

```bash
python --version
```

✅ Si los comandos muestran sus versiones, seguí con el paso 4.

## 3️⃣ Preparar Linux, Ubuntu, Debian o VPS

> 🖥️ Abrí la terminal del servidor. Si tu proveedor usa otro sistema operativo, adaptá los paquetes a esa distribución.

**Paso 1 — Actualizar la lista de paquetes**

```bash
sudo apt update
```

**Paso 2 — Instalar herramientas necesarias**

```bash
sudo apt install -y git ffmpeg python3 make g++ build-essential
```

**Paso 3 — Comprobar Git**

```bash
git --version
```

**Paso 4 — Comprobar FFmpeg**

```bash
ffmpeg -version
```

**Paso 5 — Comprobar Python**

```bash
python3 --version
```

**Paso 6 — Instalar Node.js**

Instalá Node.js 20 o superior. Se recomienda Node.js 22 LTS. El método depende de la distribución y del proveedor del VPS.

**Paso 7 — Comprobar Node.js y npm**

```bash
node -v
```

```bash
npm -v
```

⚠️ Si el hosting no permite instalar paquetes del sistema o dependencias desde GitHub, consultá con el proveedor antes de continuar.

## 4️⃣ Descargar LUCIO-IA

Estos pasos son iguales en Termux y Linux.

**Paso 1 — Clonar el repositorio**

```bash
git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
```

**Paso 2 — Entrar en la carpeta**

```bash
cd LUCIO-IA
```

**Paso 3 — Comprobar que estás en el lugar correcto**

```bash
ls
```

Tenés que encontrar el archivo `package.json`. Si no aparece, no continúes: revisá en qué carpeta estás.

## 5️⃣ Instalar las dependencias de Node.js

El proyecto declara Yarn Classic 1.22.22 y el repositorio incluye `package-lock.json`. Para una instalación habitual con npm:

**Paso 1 — Instalar los paquetes**

```bash
npm install
```

**Paso 2 — Esperar a que finalice**

No cierres Termux ni la terminal mientras npm instala los paquetes.

**Paso 3 — Revisar el resultado**

Si npm termina sin errores, podés continuar con la configuración.

### 🧶 Alternativa: instalar con Yarn Classic

Usá esta alternativa solamente si elegís Yarn. No mezcles npm y Yarn dentro de la misma instalación.

**Paso A — Instalar Yarn**

```bash
npm install -g yarn@1.22.22
```

**Paso B — Instalar los paquetes**

```bash
yarn install
```

## 6️⃣ Configurar propietario y servicios externos

🔐 Antes de iniciar el bot:

1. Abrí `owner.json` y revisá el formato de configuración que utiliza esta versión.
2. Colocá el número autorizado con el formato esperado por el código.
3. Conservá un solo propietario si esa es la configuración que querés utilizar.
4. Revisá los plugins que utilizan servicios externos.
5. Configurá tus propias claves API donde cada plugin las lea.
6. Guardá una copia privada de los archivos de configuración.

⚠️ **Nunca publiques claves API, tokens, contraseñas, sesiones ni archivos `.env` con credenciales reales.**

Los proveedores externos pueden cambiar sus límites, bloquear solicitudes o dejar de funcionar. Eso no significa necesariamente que la instalación local esté mal.

## 7️⃣ Iniciar el bot

Desde la carpeta que contiene `package.json`, ejecutá:

```bash
npm start
```

📲 Seguí las instrucciones que aparezcan en la terminal para vincular WhatsApp.

- No compartas el QR ni el código de vinculación.
- No compartas la carpeta de sesión.
- Mantené abierta la terminal mientras quieras que el proceso siga funcionando.

### Otros modos declarados en package.json

| Comando | Uso |
|---|---|
| `npm run qr` | Inicia el modo QR. |
| `npm run code` | Inicia el modo de código. |
| `npm run dev` | Modo de desarrollo con nodemon. |

## 8️⃣ Actualizar el bot

Antes de actualizar, hacé una copia privada de la configuración, bases de datos y sesión.

**Paso 1 — Entrar en la carpeta**

```bash
cd LUCIO-IA
```

**Paso 2 — Descargar los cambios**

```bash
git pull
```

**Paso 3 — Actualizar dependencias**

```bash
npm install
```

**Paso 4 — Iniciar**

```bash
npm start
```

⚠️ No copies la carpeta `node_modules` de Android a Linux, Windows o viceversa. Instalá las dependencias en el mismo sistema donde se ejecutará el bot.

## 9️⃣ Solución de problemas

| Mensaje o problema | Qué revisar |
|---|---|
| `node: command not found` | Node.js no está instalado o no está en PATH. |
| `npm: command not found` | Revisá la instalación de Node.js y npm. |
| Error al descargar Baileys | Git, conexión a GitHub y restricciones del hosting. |
| Error de compilación de `better-sqlite3` | Node.js, Python, Make y compilador C/C++. |
| Error de compilación de `canvas` | Bibliotecas Cairo, Pango, JPEG, GIF, librsvg y compilador. |
| `ffmpeg: command not found` | Instalá FFmpeg y verificá PATH. |
| Error de API o descarga | Revisá la clave, límites, proveedor y conexión. |
| WhatsApp no se vincula | Revisá el log, la red y la compatibilidad de Baileys. |
| Un comando no responde | Revisá que el plugin exista, se cargue y uses el prefijo configurado. |

### 🔎 Comandos útiles para revisar el entorno

**Ver Node.js**

```bash
node -v
```

**Ver npm**

```bash
npm -v
```

**Ver FFmpeg**

```bash
ffmpeg -version
```

**Verificar que estás en la carpeta del bot**

```bash
ls package.json
```

## 🔟 Seguridad y copias de respaldo

Antes de modificar o actualizar:

- 💾 Respaldá la configuración y las bases de datos.
- 🔒 Protegé la sesión de WhatsApp.
- 🗝️ No publiques API keys ni contraseñas.
- 🚫 No compartas códigos QR ni códigos de vinculación.
- 👤 Revisá quién tiene acceso al servidor y al repositorio.

---

<div align="center">

**💜 LUCIO-IA 1.5.0 · Instalación paso a paso**

*Si seguís el orden de esta guía, vas a poder identificar en qué paso aparece cualquier error.*

</div>
