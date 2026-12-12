# Instalación completa — LUCIO-IA 1.5.0

Esta guía corresponde al paquete de este repositorio. Seguí los pasos en orden.

## 1. Requisitos

| Herramienta | Versión | Uso |
|---|---|---|
| Node.js | >= 20.0.0; recomendado 22 LTS | Ejecuta LUCIO-IA. |
| npm | Incluido con Node.js | Instala paquetes y lee package-lock.json. |
| Yarn Classic | 1.22.22 declarado en package.json | Gestor de paquetes alternativo. |
| Git | Versión disponible | Clona el proyecto y descarga Baileys desde GitHub. |
| FFmpeg | Versión disponible | Procesamiento de audio, video y stickers. |
| Python 3 | Versión disponible | Compilación de módulos nativos cuando sea necesaria. |
| make y compilador C/C++ | Versión disponible | Compilación de better-sqlite3, canvas u otros módulos nativos. |

Verificá:
    node -v
    npm -v
    git --version
    ffmpeg -version
    python3 --version

## 2. Descargar el proyecto

    git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
    cd LUCIO-IA

Si usás el ZIP, extraelo y entrá en la carpeta donde está package.json.

## 3. Preparar Linux / Ubuntu / VPS

    sudo apt update
    sudo apt install -y git ffmpeg python3 make g++ build-essential

Canvas puede requerir además bibliotecas de desarrollo del sistema (Cairo, Pango, JPEG, GIF y librsvg). Instalalas si la compilación de canvas informa que faltan. Sharp puede utilizar binarios precompilados o requerir bibliotecas compatibles según arquitectura.

Instalá Node.js 20 o superior. Se recomienda Node.js 22 LTS. Comprobá que node -v muestre una versión compatible.

## 4. Preparar Termux / Android

    pkg update && pkg upgrade -y
    pkg install -y nodejs-lts git ffmpeg python make clang

Comprobá:
    node -v
    npm -v
    git --version
    ffmpeg -version
    python --version

La disponibilidad de paquetes nativos depende de la arquitectura y de la versión de Termux. Si canvas o better-sqlite3 no compilan, revisá las dependencias de compilación indicadas por el error.

## 5. Instalar paquetes de Node.js

El archivo package.json declara todas las dependencias de la aplicación. El proyecto declara Yarn Classic 1.22.22 y el repositorio incluye package-lock.json.

Opción A — npm:
    npm install

Opción B — Yarn Classic:
    npm install -g yarn@1.22.22
    yarn install

Usá un solo gestor de paquetes para esa instalación. No mezcles npm y Yarn en la misma carpeta ni elimines los archivos de bloqueo sin motivo.

La lista completa de dependencias, sus versiones declaradas y sus funciones está en DEPENDENCIAS.md.

## 6. Dependencias especiales

- Baileys se obtiene desde GitHub mediante la dependencia declarada en package.json. Git y acceso de red a GitHub son necesarios.
- better-sqlite3 contiene código nativo y puede necesitar compilación.
- canvas puede necesitar bibliotecas del sistema como Cairo y Pango.
- fluent-ffmpeg requiere que FFmpeg esté instalado por separado y disponible en PATH.
- sharp procesa imágenes y puede depender de binarios compatibles con el sistema.
- nodemon es una dependencia de desarrollo; no es necesaria para el arranque normal.

Si el hosting bloquea dependencias Git, la instalación de Baileys puede fallar aunque npm funcione. No cambies la dependencia a otro repositorio o versión sin probar el bot.

## 7. Configurar propietario y servicios externos

1. Abrí el archivo de configuración del propietario incluido en el proyecto.
2. Configurá el número autorizado en el formato esperado por el código.
3. Mantené un único propietario si esa es la configuración que querés utilizar.
4. Revisá los plugins que requieren servicios externos y configurá tus propias API keys donde cada plugin las lea.
5. No publiques tokens, claves, contraseñas, sesiones ni archivos .env con valores reales.

Los servicios externos pueden tener límites, interrupciones o cambios propios. Un error de proveedor no siempre es un error de instalación.

## 8. Iniciar y vincular WhatsApp

    npm start

Seguí las indicaciones de la terminal para vincular WhatsApp. No compartas el código de vinculación ni la carpeta de autenticación.

Scripts adicionales declarados en package.json:
- npm run qr: modo QR.
- npm run code: modo código.
- npm run dev: modo desarrollo con nodemon.

## 9. Actualizar el bot

Guardá una copia privada de la configuración, las bases de datos y la sesión. Después:

    git pull
    npm install
    npm start

No copies node_modules entre Android, Windows y Linux. Instalá las dependencias en el mismo sistema donde se ejecutará el bot.

## 10. Solución de problemas

| Error | Qué revisar |
|---|---|
| npm o node no se encuentran | Instalación de Node.js y PATH. |
| Fallo al descargar Baileys | Git instalado, acceso a GitHub y restricciones del hosting. |
| better-sqlite3 no compila | Versión de Node, Python, make y compilador C/C++. |
| canvas no compila | Bibliotecas de desarrollo Cairo/Pango/JPEG/GIF/librsvg y compilador. |
| FFmpeg no encontrado | Instalar FFmpeg y verificar PATH con ffmpeg -version. |
| API o descarga falla | Clave propia, límites del proveedor, servicio y conexión. |
| WhatsApp no vincula | Revisar log, red y compatibilidad de Baileys. Nunca compartir sesión. |
| Un comando no responde | Verificar que el plugin esté incluido/cargado y usar el prefijo configurado. |

## 11. Seguridad

No publiques sesiones de WhatsApp, API keys, tokens, contraseñas, archivos .env reales, bases de datos privadas, números de terceros ni logs sensibles. Cada instalación debe utilizar sus propias credenciales y datos.
