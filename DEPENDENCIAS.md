# Dependencias de LUCIO-IA 1.5.0

Este inventario corresponde al package.json incluido en el ZIP original. Los nombres y rangos de versión se transcriben de ese archivo; no son paquetes agregados por la documentación.

## Requisitos del entorno

| Componente | Versión / paquete | Para qué sirve |
|---|---|---|
| Node.js | >= 20.0.0 | Ejecutar el bot. Se recomienda Node.js 22 LTS. |
| Yarn | 1.22.22 (declarado en package.json) | Gestor de paquetes indicado por el proyecto. |
| npm | Incluido con Node.js | Alternativa para instalar según el lockfile disponible. |
| Git | Versión disponible en el sistema | Descargar la dependencia Baileys desde GitHub y clonar el repositorio. |
| FFmpeg | Versión disponible en el sistema | Procesamiento multimedia externo. |
| Python 3, make y compilador C/C++ | Según sistema operativo | Compilación de módulos nativos como better-sqlite3 y canvas, si no hay binarios precompilados. |

## Dependencias principales

| Paquete | Versión declarada | Función / uso principal |
|---|---:|---|
| @whiskeysockets/baileys | github:russellxz/ultra-baileys | Conexión y protocolo de WhatsApp. Se obtiene desde GitHub. |
| @hapi/boom | ^10.0.1 | Manejo estructurado de errores HTTP. |
| @hiudyy/ytdl | ^0.2.3 | Herramientas de descarga relacionadas con YouTube. |
| acrcloud | ^1.4.0 | Integración con reconocimiento de audio ACRCloud. |
| awesome-phonenumber | ^7.8.0 | Validación y formato de números telefónicos. |
| axios | ^1.18.0 | Solicitudes HTTP a servicios y APIs. |
| better-sqlite3 | ^11.10.0 | Base de datos SQLite con módulo nativo. |
| canvas | ^3.2.3 | Creación y edición de imágenes mediante Canvas. |
| cfonts | ^3.3.1 | Texto decorativo en terminal. |
| chalk | ^5.6.2 | Colores en la terminal. |
| cheerio | ^1.2.0 | Lectura y análisis de HTML. |
| cors | ^2.8.6 | Configuración CORS del servidor web. |
| express | ^5.2.1 | Servidor y rutas HTTP. |
| figlet | ^1.11.0 | Texto ASCII para la terminal. |
| fluent-ffmpeg | ^2.1.3 | Integración Node.js con FFmpeg; también requiere FFmpeg instalado en el sistema. |
| form-data | ^4.0.6 | Construcción de solicitudes multipart/form-data. |
| form-data-encoder | ^4.1.0 | Codificación de formularios multipart. |
| formdata-node | ^6.0.3 | Implementación de FormData para Node.js. |
| google-libphonenumber | ^3.2.44 | Análisis y validación de números telefónicos. |
| google-tts-api | ^2.0.2 | Integración de texto a voz. |
| hispamemes | ^1.0.7 | Recursos y utilidades de memes. |
| lodash | ^4.17.21 | Utilidades generales para JavaScript. |
| lowdb | ^7.0.1 | Almacenamiento de datos JSON. |
| moment | ^2.30.1 | Manejo de fechas y horas. |
| moment-timezone | ^0.6.2 | Manejo de zonas horarias. |
| multer | ^2.1.1 | Recepción de archivos en formularios HTTP. |
| node-fetch | ^3.3.2 | Solicitudes HTTP desde Node.js. |
| node-webpmux | ^3.2.1 | Lectura y manipulación de archivos WebP. |
| pino | ^9.6.0 | Registro de eventos y logs. |
| qrcode | ^1.5.4 | Generación de códigos QR. |
| qrcode-terminal | ^0.12.0 | Visualización de QR en la terminal. |
| savetubedl | ^4.0.0 | Utilidades de descarga de contenido multimedia. |
| sharp | ^0.35.1 | Procesamiento y conversión de imágenes. |
| util | ^0.12.5 | Utilidades compatibles con Node.js. |
| yargs | 17.7.2 | Lectura de argumentos de línea de comandos. |
| yt-search | ^2.13.1 | Búsqueda de contenido de YouTube. |
| youtubei | ^1.8.10 | Acceso a funciones de YouTube mediante biblioteca. |
| ytdl-core | ^4.11.5 | Descarga de contenido de YouTube. |

## Dependencia de desarrollo

| Paquete | Versión declarada | Función |
|---|---:|---|
| nodemon | ^3.1.14 | Reinicia el proceso automáticamente durante desarrollo. No es necesario para el inicio normal con npm start. |

## Instalación

Desde la carpeta que contiene package.json:

    npm install

El proyecto declara Yarn 1.22.22 como packageManager. Si vas a utilizar Yarn Classic:

    npm install -g yarn@1.22.22
    yarn install

No mezcles gestores de paquetes en la misma instalación sin revisar los archivos de bloqueo. El repositorio incluye package-lock.json; npm ci puede usarse cuando el lockfile corresponda exactamente a package.json.

## Dependencias del sistema que no instala npm

- FFmpeg: programa externo necesario para operaciones multimedia.
- Git: necesario para obtener la dependencia Baileys declarada mediante GitHub.
- Python, make y compilador C/C++: pueden ser necesarios para compilar better-sqlite3 y canvas.
- En Linux, canvas puede requerir bibliotecas de desarrollo de Cairo, Pango, JPEG, GIF y librsvg según la distribución.

## Nota sobre Baileys y Git

Baileys está declarado como dependencia GitHub y no como paquete de registro npm. La instalación necesita acceso a GitHub y Git correctamente instalado. Si el hosting bloquea dependencias Git, npm/yarn puede fallar aunque el resto de paquetes esté disponible. No cambies esa dependencia por otra versión sin probar la compatibilidad de LUCIO-IA.

## Scripts declarados en package.json

| Comando | Acción |
|---|---|
| npm start | Inicia el bot con node index.js. |
| npm run qr | Inicia el modo QR. |
| npm run code | Inicia el modo de código de vinculación. |
| npm run dev | Inicia nodemon para desarrollo. |
