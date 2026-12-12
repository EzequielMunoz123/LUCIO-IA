# 🤖 LUCIO-IA 1.5.0

<p align="center">
  <strong>Bot multifunción para WhatsApp</strong><br>
  Desarrollado por <strong>eze.mz</strong>
</p>

LUCIO-IA es un bot de WhatsApp desarrollado en Node.js y organizado mediante plugins. Reúne herramientas de administración, entretenimiento, RPG y procesamiento multimedia en una sola instalación.

> **Estado del repositorio:** documentación inicial. El código fuente y los recursos de la versión 1.5.0 se incorporarán después de revisar y excluir datos privados de terceros, sesiones, bases de datos locales y credenciales.

## ✨ Características

- **Sistema de plugins:** comandos organizados por módulos.
- **Administración de grupos:** herramientas para gestionar comunidades.
- **Entretenimiento:** juegos y comandos interactivos.
- **RPG:** juegos y funciones temáticas.
- **Multimedia:** creación de stickers y herramientas para imágenes, videos y audio.
- **Subbots:** soporte para conexiones secundarias, según la configuración.
- **Menús:** comandos agrupados por categorías.

La disponibilidad de cada función puede depender de las APIs externas, dependencias y configuración del servidor.

## 📋 Requisitos

- Node.js 20 o superior.
- npm.
- Git.
- FFmpeg disponible en PATH para las funciones multimedia que lo utilizan.
- Una cuenta de WhatsApp para vincular la instalación.

## 🚀 Instalación rápida

1. Cloná el repositorio: `git clone https://github.com/EzequielMunoz123/LUCIO-IA.git`
2. Entrá en la carpeta: `cd LUCIO-IA`
3. Instalá dependencias: `npm install`
4. Configurá el propietario y los servicios externos siguiendo [INSTALL.md](INSTALL.md).
5. Iniciá el bot: `npm start`.

## ⚙️ Configuración

- Configurá el propietario en el archivo local indicado en la guía.
- Configurá las claves de proveedores externos con tus propias credenciales.
- No reutilices sesiones, bases de datos ni credenciales de otra instalación.
- No subas archivos `.env`, sesiones, tokens, claves ni datos privados.

## 🛠️ Solución de problemas

- **Dependencias nativas:** verificá la versión de Node.js y las herramientas de compilación.
- **Multimedia:** comprobá que FFmpeg esté instalado y accesible.
- **Proveedores externos:** revisá las claves, límites y disponibilidad de cada API.
- **Conexión de WhatsApp:** mantené privada la sesión y volvé a vincular solo si es necesario.

## 🤝 Contribuciones

Las mejoras, reportes de errores y propuestas son bienvenidos. Describí qué modificaste y qué pruebas realizaste. No incluyas credenciales, números de terceros ni archivos de sesión.

## 👑 Autor

**eze.mz** — creador y mantenedor de LUCIO-IA.

## 📄 Licencia

La licencia se publicará junto con la distribución completa del código. Hasta entonces, no asumas que el código puede redistribuirse o modificarse sin condiciones.
