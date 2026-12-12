# Instalación y configuración de LUCIO-IA 1.5.0

Esta guía describe una instalación nueva. No copies sesiones ni bases de datos de otra persona.

## 1. Requisitos

- Node.js 20 o superior.
- npm.
- Git.
- FFmpeg para las funciones multimedia que lo requieren.

Comprobá las herramientas con: `node -v`, `npm -v`, `git --version` y `ffmpeg -version`.

## 2. Descargar el proyecto

`git clone https://github.com/EzequielMunoz123/LUCIO-IA.git`

`cd LUCIO-IA`

## 3. Instalar dependencias

`npm install`

Si una dependencia nativa falla al compilar, revisá que tu versión de Node.js sea compatible y que el sistema tenga las herramientas de compilación necesarias.

## 4. Configurar el propietario

Configurá el número de WhatsApp que tendrá permisos de propietario usando el formato internacional, solo dígitos y sin el signo +. Revisá el archivo de configuración incluido en la distribución.

No agregues números de otras personas sin su autorización. En una instalación propia, el propietario debe ser quien administra ese bot.

## 5. Configurar servicios externos

Algunas funciones pueden depender de proveedores externos. Configurá tus propias claves en las variables de entorno o en el mecanismo que indique la distribución.

No publiques claves en GitHub, capturas, logs ni mensajes. No uses claves compartidas que no te pertenezcan.

## 6. Iniciar y vincular WhatsApp

Ejecutá `npm start` y seguí la salida de la terminal para completar la vinculación. Mantené privada la carpeta de sesión: permite acceder a tu cuenta de WhatsApp.

## 7. Termux (Android)

Instalá Termux desde una fuente oficial y ejecutá:

`pkg update && pkg upgrade`

`pkg install nodejs-lts git ffmpeg python make clang`

`git clone https://github.com/EzequielMunoz123/LUCIO-IA.git`

`cd LUCIO-IA && npm install && npm start`

La compilación de módulos nativos puede requerir paquetes adicionales según Android y Node.js.

## 8. Servidor Linux / VPS

Instalá Node.js 20 o superior, Git y FFmpeg. Cloná el repositorio, instalá dependencias y ejecutá `npm start`.

Para mantener el proceso activo, utilizá el administrador de procesos que ofrezca tu hosting o uno compatible, si está permitido por el proveedor.

## 9. Seguridad y privacidad

Nunca publiques sesiones de WhatsApp, archivos `.env` con claves reales, tokens, contraseñas, API keys, bases de datos de grupos o usuarios, números de terceros ni logs con datos privados.

Cada instalación debe generar sus propios datos y credenciales.

## 10. Ayuda

Al reportar un error, indicá el sistema operativo, versión de Node.js, comando ejecutado y mensaje de error. Eliminá números, tokens y datos privados del reporte.
