# LUCIO-IA 1.5.0

Bot de WhatsApp desarrollado con Node.js, Baileys y arquitectura de plugins.

## Instalación rápida

### Requisitos
- Node.js >= 20.0.0 (se recomienda Node.js 22 LTS).
- npm o Yarn Classic 1.22.22.
- Git para clonar el proyecto y obtener Baileys desde GitHub.
- FFmpeg para funciones de audio, video, stickers y multimedia.
- Python 3, make y compilador C/C++ si deben compilarse módulos nativos.

### Descargar
    git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
    cd LUCIO-IA

### Herramientas del sistema

Debian / Ubuntu / VPS:
    sudo apt update
    sudo apt install -y git ffmpeg python3 make g++ build-essential

Termux:
    pkg update && pkg upgrade -y
    pkg install -y nodejs-lts git ffmpeg python make clang

Comprobá:
    node -v
    npm -v
    git --version
    ffmpeg -version

### Instalar dependencias
El proyecto declara Yarn Classic 1.22.22 y contiene package-lock.json. Podés instalar con npm:

    npm install

O instalar Yarn Classic y usarlo:

    npm install -g yarn@1.22.22
    yarn install

Consultá DEPENDENCIAS.md para ver cada paquete, versión declarada y función. No reemplaces Baileys ni módulos nativos por versiones arbitrarias.

### Configurar e iniciar
1. Configurá el propietario en el archivo de configuración incluido, respetando el formato que espera esta versión.
2. Configurá tus propias claves API y servicios externos en el mecanismo utilizado por cada plugin.
3. No publiques sesiones, tokens, claves API, bases de datos privadas ni archivos .env con credenciales reales.
4. Iniciá el bot:

    npm start

Seguí las instrucciones de la terminal para vincular WhatsApp y mantené privada la carpeta de sesión.

## Documentación
- INSTALL.md: instalación detallada en Termux, Linux y VPS, configuración y solución de problemas.
- DEPENDENCIAS.md: inventario de todos los paquetes y herramientas requeridas.
- PLUGINS-LUCIO-IA.md: inventario de plugins extraídos.

LUCIO-IA funciona mediante plugins. Los comandos disponibles dependen de los plugins cargados y se ejecutan con el prefijo configurado en tu instalación. Algunas funciones dependen de proveedores externos y sus API.

Proyecto: LUCIO-IA
Mantenedor: eze.mz
