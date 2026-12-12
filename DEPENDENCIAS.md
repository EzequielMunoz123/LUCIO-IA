# 🧩 Dependencias de LUCIO-IA 1.5.0

En esta página están las herramientas y los paquetes que utiliza LUCIO-IA.

**¿Para qué sirve esta guía?** Para saber qué tenés que instalar, qué función cumple cada paquete y dónde buscar cuando aparece un error.

> 📌 Los nombres y rangos de versión se corresponden con el `package.json` del repositorio. No significa que cada paquete esté instalado en tu dispositivo: se instalan durante el proceso de instalación.

---

## 🖥️ 1. Herramientas del sistema

Estas herramientas se instalan en Android/Termux o en el servidor. No todas se instalan con npm.

| Herramienta | Versión / requisito | ¿Para qué se utiliza? |
|---|---|---|
| 🟢 Node.js | >= 20.9.0; recomendado 22 LTS | Ejecuta el código del bot. |
| 📦 npm | Paquete separado en algunas versiones recientes de Termux | Instala las bibliotecas del proyecto. |
| 🧶 Yarn Classic | 1.22.22, opcional | Gestor alternativo declarado por el proyecto. |
| 🌐 Git | Versión disponible | Clona el repositorio y descarga Baileys desde GitHub. |
| 🎞️ FFmpeg | Versión disponible | Procesa audio, video y stickers. |
| 🐍 Python 3 | Versión disponible | Puede ser necesario para compilar paquetes nativos. |
| 🛠️ Make | Versión disponible | Herramienta de compilación. |
| ⚙️ Compilador C/C++ | Según sistema | Compila módulos nativos cuando no hay binarios compatibles. |

### 📲 Paquetes para Termux

Después de clonar el repositorio, el instalador prepara automáticamente las herramientas y bibliotecas del sistema:

```bash
pkg install -y nodejs-lts npm git ffmpeg python make clang pkg-config binutils libcairo pango libpng libjpeg-turbo giflib librsvg
```

Desde la carpeta LUCIO-IA ejecutá:

```bash
bash scripts/install-termux.sh
```

### 🐧 Paquetes para Debian / Ubuntu / VPS

```bash
sudo apt update
```

```bash
sudo apt install -y git ffmpeg python3 make g++ build-essential
```

Node.js 20 o superior se instala por separado. Se recomienda Node.js 22 LTS.

---

## 📦 2. Paquetes principales de la aplicación

### 📲 WhatsApp y comunicación

| Paquete | Versión declarada | Función |
|---|---:|---|
| `@whiskeysockets/baileys` | `github:russellxz/ultra-baileys` | Conexión y comunicación con WhatsApp. Se obtiene desde GitHub. |
| `@hapi/boom` | `^10.0.1` | Manejo de errores HTTP. |
| `awesome-phonenumber` | `^7.8.0` | Validación y formato de números. |
| `google-libphonenumber` | `^3.2.44` | Análisis de números telefónicos. |

### 🌐 Solicitudes, servidor y formularios

| Paquete | Versión declarada | Función |
|---|---:|---|
| `axios` | `^1.18.0` | Solicitudes HTTP a servicios y APIs. |
| `cheerio` | `^1.2.0` | Lectura y análisis de HTML. |
| `cors` | `^2.8.6` | Configuración CORS. |
| `express` | `^5.2.1` | Servidor y rutas HTTP. |
| `form-data` | `^4.0.6` | Formularios multipart. |
| `form-data-encoder` | `^4.1.0` | Codificación multipart. |
| `formdata-node` | `^6.0.3` | Implementación de FormData. |
| `multer` | `^2.1.1` | Recepción de archivos. |
| `node-fetch` | `^3.3.2` | Solicitudes HTTP desde Node.js. |

### 🎨 Imágenes, video, audio y stickers

| Paquete | Versión declarada | Función |
|---|---:|---|
| `canvas` | `^3.2.3` | Creación y edición de imágenes. |
| `fluent-ffmpeg` | `^2.1.3` | Integración de Node.js con FFmpeg. |
| `node-webpmux` | `^3.2.1` | Lectura y manipulación de WebP. |
| `sharp` | `^0.35.1` | Procesamiento y conversión de imágenes. |
| `@img/sharp-wasm32` | `0.35.6` | Respaldo WebAssembly de Sharp para Android/Termux. |
| `acrcloud` | `^1.4.0` | Integración con reconocimiento de audio ACRCloud. |
| `google-tts-api` | `^2.0.2` | Texto a voz. |

### ▶️ Búsquedas y descargas

| Paquete | Versión declarada | Función |
|---|---:|---|
| `@hiudyy/ytdl` | `^0.2.3` | Herramientas de descarga relacionadas con YouTube. |
| `savetubedl` | `^4.0.0` | Utilidades de descarga multimedia. |
| `yt-search` | `^2.13.1` | Búsqueda de contenido de YouTube. |
| `youtubei` | `^1.8.10` | Acceso a funciones de YouTube mediante biblioteca. |
| `ytdl-core` | `^4.11.5` | Descarga de contenido de YouTube. |

### 💾 Datos, fechas y utilidades

| Paquete | Versión declarada | Función |
|---|---:|---|
| `better-sqlite3` | `^11.10.0` | Base de datos SQLite con módulo nativo. |
| `lowdb` | `^7.0.1` | Almacenamiento de datos JSON. |
| `lodash` | `^4.17.21` | Utilidades generales de JavaScript. |
| `moment` | `^2.30.1` | Manejo de fechas y horas. |
| `moment-timezone` | `^0.6.2` | Manejo de zonas horarias. |
| `util` | `^0.12.5` | Utilidades compatibles con Node.js. |
| `yargs` | `17.7.2` | Lectura de argumentos de terminal. |

### 🖥️ Consola, presentación y registros

| Paquete | Versión declarada | Función |
|---|---:|---|
| `cfonts` | `^3.3.1` | Texto decorativo en terminal. |
| `chalk` | `^5.6.2` | Colores en la terminal. |
| `figlet` | `^1.11.0` | Texto ASCII. |
| `pino` | `^9.6.0` | Registro de eventos y logs. |
| `qrcode` | `^1.5.4` | Generación de códigos QR. |
| `qrcode-terminal` | `^0.12.0` | Visualización de QR en terminal. |
| `hispamemes` | `^1.0.7` | Recursos y utilidades de memes. |

## 🧪 3. Dependencia de desarrollo

| Paquete | Versión declarada | Función |
|---|---:|---|
| `nodemon` | `^3.1.14` | Reinicia el proceso durante el desarrollo. No es necesario para el inicio normal. |

## ⚙️ 4. ¿Cómo se instalan?

Desde la carpeta donde está `package.json`:

**Opción recomendada para este repositorio — npm**

```bash
npm install
```

**Opción alternativa — Yarn Classic**

```bash
npm install -g yarn@1.22.22
```

```bash
yarn install
```

⚠️ Elegí un solo gestor de paquetes para esa instalación. No mezcles npm y Yarn sin revisar los archivos de bloqueo.

## 🔍 5. Dependencias especiales que suelen generar errores

### Baileys y GitHub

Baileys está declarado como dependencia de GitHub, no como un paquete normal del registro npm. Para instalarlo se necesita:

- Git instalado.
- Acceso a Internet.
- Acceso al repositorio de GitHub desde el servidor.

Si el hosting bloquea dependencias Git, la instalación puede fallar aunque npm funcione.

### better-sqlite3

Es un módulo nativo. En Termux no siempre hay binarios precompilados para Android ARM64. El instalador prepara `GYP_DEFINES`, `~/.gyp/include.gypi` y las cabeceras de Node incluidas en Termux para evitar el error `android_ndk_path`. Si falla después de corregir ese punto, guardá el primer error nuevo: puede ser un problema diferente del compilador o de SQLite.

### canvas

Puede necesitar bibliotecas del sistema como Cairo, Pango, JPEG, GIF y librsvg. Si falla la compilación, revisá el mensaje exacto del instalador.

### FFmpeg

`fluent-ffmpeg` es la integración para Node.js, pero **no instala FFmpeg por sí solo**. El ejecutable FFmpeg debe estar instalado en el sistema y disponible en PATH.

### sharp

Procesa imágenes. Android/Bionic no puede cargar el binario Linux ARM64 (glibc). El proyecto incluye `@img/sharp-wasm32` 0.35.6 como respaldo WebAssembly compatible con Termux; puede ser más lento que el módulo nativo.

## ⌨️ 6. Comandos disponibles en package.json

| Comando | Acción |
|---|---|
| `npm start` | Inicia LUCIO-IA con `node index.js`. |
| `npm run qr` | Inicia el modo QR. |
| `npm run code` | Inicia el modo de código de vinculación. |
| `npm run dev` | Inicia nodemon para desarrollo. |

## 🛡️ 7. Seguridad

No publiques ni compartas:

- Claves API o tokens.
- Contraseñas.
- Códigos QR o códigos de vinculación.
- Sesiones de WhatsApp.
- Archivos `.env` con credenciales reales.
- Bases de datos privadas o registros que contengan información sensible.

---

<div align="center">

**💜 LUCIO-IA 1.5.0 · Inventario técnico**

*Cada paquete cumple una función. Si algo falla, identificá primero qué dependencia está relacionada.*

</div>


## 🧪 Verificación automática

El workflow `.github/workflows/verificar.yml` instala el proyecto en Ubuntu, valida `npm ls`, prueba `better-sqlite3`, importa canvas/sharp/FFmpeg y ejecuta `node --check` sobre los archivos JavaScript. Esta prueba cubre Linux; no simula un teléfono Android ni la vinculación real de WhatsApp.
