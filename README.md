# LUCIO-IA 1.5.0

Bot de WhatsApp desarrollado con Node.js, Baileys y arquitectura de plugins.

## Instalación rápida

### Requisitos
- Node.js 22 LTS y npm.
- Git para clonar el repositorio.
- FFmpeg para funciones de audio, video, stickers y multimedia.
- Python 3, make y compilador C/C++ para módulos nativos que deban compilarse.

### Descargar
    git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
    cd LUCIO-IA

### Instalar herramientas del sistema

Debian / Ubuntu / VPS:
    sudo apt update
    sudo apt install -y git ffmpeg python3 make g++ build-essential

Termux:
    pkg update && pkg upgrade -y
    pkg install -y nodejs-lts git ffmpeg python make clang

Comprobá las herramientas:
    node -v
    npm -v
    git --version
    ffmpeg -version

### Instalar dependencias de LUCIO-IA
Desde la carpeta donde está package.json:
    npm install

Este comando instala los paquetes y versiones declarados por el proyecto. Revisá DEPENDENCIAS.md para consultar el inventario exacto generado desde package.json. No cambies Baileys ni módulos nativos por versiones arbitrarias.

### Configurar e iniciar
1. Configurá el propietario en el archivo de configuración incluido, respetando el formato de número que espera esta versión.
2. Configurá tus propias API keys y servicios externos en el mecanismo de configuración que utilicen los plugins.
3. No publiques sesiones, tokens, claves API, bases de datos privadas ni archivos .env con credenciales reales.
4. Iniciá el bot:

    npm start

Seguí las instrucciones de la terminal para vincular WhatsApp. Mantené privada la carpeta de sesión.

## Documentación
- INSTALL.md: instalación detallada en Termux, Linux y VPS, configuración y solución de problemas.
- DEPENDENCIAS.md: paquetes exactos declarados en package.json.
- PLUGINS-LUCIO-IA.md: inventario de plugins extraídos.

LUCIO-IA funciona mediante plugins. Los comandos disponibles dependen de los plugins cargados y se ejecutan con el prefijo configurado en tu instalación. Algunas funciones dependen de proveedores externos y sus API.

Proyecto: LUCIO-IA
Mantenedor: eze.mz
