# Instalación completa — LUCIO-IA 1.5.0

Seguí los pasos en orden. Ejecutá cada comando desde la terminal.

## 1. Requisitos y para qué sirve cada herramienta

| Herramienta | Uso |
|---|---|
| Node.js 22 LTS | Ejecuta el bot y los módulos JavaScript. |
| npm | Instala las dependencias de package.json. |
| Git | Descarga y actualiza el repositorio. |
| FFmpeg | Procesa audio, video, stickers y multimedia. |
| Python 3 | Puede ser necesario para compilar módulos nativos. |
| make y compilador C/C++ | Herramientas de compilación de dependencias nativas. |

Comprobá:
    node -v
    npm -v
    git --version
    ffmpeg -version
    python3 --version

Usá Node.js 22 LTS para evitar incompatibilidades entre módulos nativos y la versión de Node.

## 2. Descargar el proyecto

    git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
    cd LUCIO-IA

Si descargaste el ZIP manualmente, extraelo y entrá a la carpeta que contiene package.json.

## 3. Instalar herramientas del sistema

### Debian / Ubuntu / VPS

    sudo apt update
    sudo apt install -y git ffmpeg python3 make g++ build-essential

Instalá Node.js 22 LTS y npm desde una fuente oficial. Verificá con node -v y npm -v.

### Termux / Android

    pkg update && pkg upgrade -y
    pkg install -y nodejs-lts git ffmpeg python make clang

Verificá:
    node -v
    npm -v
    git --version
    ffmpeg -version
    python --version

Si Termux ofrece una versión principal de Node incompatible, no continúes hasta disponer de una versión compatible.

## 4. Instalar dependencias de Node.js

Entrá a la carpeta principal, donde está package.json, y ejecutá:

    npm install

npm lee package.json, instala dependencies y devDependencies, y respeta package-lock.json si está incluido. No hace falta instalar cada paquete manualmente.

La lista exacta de paquetes y rangos de versión está en DEPENDENCIAS.md, generada desde el package.json real que se extrae del ZIP.

Para revisar lo instalado:
    npm list --depth=0

No reemplaces Baileys, SQLite ni módulos nativos por versiones diferentes sin comprobar compatibilidad con esta versión del bot.

## 5. Errores de compilación

Si npm falla compilando un módulo nativo, revisá:
- Versión principal de Node.js compatible.
- Python 3 instalado.
- make y compilador C/C++ instalados.
- Arquitectura del dispositivo compatible.
- Que no estés reutilizando node_modules de otro sistema operativo o de otra versión de Node.

Para reconstruir módulos en la instalación actual:
    npm rebuild

No borres bases de datos, configuración, plugins ni sesiones para resolver errores de compilación.

## 6. Configurar propietario y servicios API

- Abrí el archivo de configuración del propietario que incluye esta distribución y colocá el número autorizado en el formato que requiere el código.
- Mantené un único propietario si esa es la configuración elegida para tu instalación.
- Revisá qué plugins utilizan servicios externos y configurá tus propias claves en el archivo o variables de entorno que realmente lea cada plugin.
- No publiques claves, tokens, contraseñas, sesiones ni archivos .env reales.

Un error de API puede deberse a una clave inválida, límites del proveedor, caída del servicio o conexión de red; no necesariamente a npm o Node.js.

## 7. Iniciar y vincular WhatsApp

    npm start

Seguí las indicaciones de la terminal para completar la vinculación. No compartas el código de vinculación ni la carpeta de autenticación.

Para detener el bot, presioná Ctrl+C en esa terminal.

## 8. Mantener activo el bot en VPS

Probá primero que npm start inicie correctamente. Después configurá un administrador de procesos permitido por tu hosting. No copies node_modules desde Termux o Windows al servidor: ejecutá npm install directamente en el VPS.

## 9. Actualizar

Hacé una copia privada de seguridad de la configuración, bases de datos y sesión. Luego:
    git pull
    npm install
    npm start

No subas la copia de seguridad al repositorio.

## 10. Solución de problemas

| Error | Revisión |
|---|---|
| npm: command not found | Instalar Node.js y npm. |
| node: command not found | Revisar instalación y PATH. |
| Error al compilar un módulo | Node compatible, Python, make y compilador C/C++. |
| FFmpeg no encontrado | Ejecutar ffmpeg -version y revisar PATH. |
| Error de API/descarga | Revisar clave propia, proveedor, límites y conexión. |
| WhatsApp no vincula | Revisar el log, la conexión y compatibilidad de Baileys; no compartir sesión. |
| Un comando no responde | Comprobar que el plugin esté presente y cargado y usar el prefijo configurado. |

## 11. Seguridad

Nunca publiques sesiones de WhatsApp, API keys, tokens, contraseñas, archivos .env reales, bases de datos privadas, números de terceros ni logs con información sensible. Cada instalación debe usar sus propias credenciales y datos.
