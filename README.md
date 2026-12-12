<div align="center">

# 🤖 LUCIO-IA 1.5.0

### ✨ Tu bot de WhatsApp, organizado por plugins

[![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![WhatsApp](https://img.shields.io/badge/WhatsApp-Bot-25D366?style=for-the-badge&logo=whatsapp&logoColor=white)](https://www.whatsapp.com/)
[![Plugins](https://img.shields.io/badge/Arquitectura-Plugins-7C3AED?style=for-the-badge)](./PLUGINS-LUCIO-IA.md)
[![Versión](https://img.shields.io/badge/Versión-1.5.0-2563EB?style=for-the-badge)](./package.json)

**Desarrollado con Node.js y Baileys · Mantenedor: eze.mz**

</div>

---

## 🌟 ¿Qué es LUCIO-IA?

LUCIO-IA es un bot multifunción para WhatsApp. Está organizado mediante **plugins**, es decir, módulos separados que incorporan funciones al bot.

En el repositorio vas a encontrar el código, los archivos de configuración y las guías para instalarlo en Android (Termux), Linux o un servidor VPS.

> 💡 **Importante:** esta documentación explica cómo preparar e iniciar esta versión. La disponibilidad de cada función depende de los plugins incluidos, su configuración y los servicios externos que utilice.

## 🧭 Elegí tu guía

| Guía | ¿Qué vas a encontrar? |
|---|---|
| 📘 [Instalación paso a paso](./INSTALL.md) | Instrucciones para Termux, Linux y VPS, desde cero. |
| 🧩 [Dependencias](./DEPENDENCIAS.md) | Todos los paquetes, versiones y herramientas necesarias. |
| 🧰 [Plugins incluidos](./PLUGINS-LUCIO-IA.md) | Inventario ordenado de los módulos del bot. |
| ⌨️ [Guía de comandos de instalación](./GUIA-COMANDOS.md) | Comandos separados, explicados uno por uno. |

---

## ⚡ Instalación rápida

Si ya tenés Node.js, Git y FFmpeg instalados, podés empezar así.

### 1️⃣ Descargar el repositorio

Abrí Termux o una terminal y ejecutá:

```bash
git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
```

### 2️⃣ Entrar en la carpeta

```bash
cd LUCIO-IA
```

### 3️⃣ Instalar los paquetes

```bash
bash scripts/install-termux.sh  # Termux (Android)\n# En Debian/Ubuntu/VPS: bash scripts/install-linux.sh
```

### 4️⃣ Iniciar LUCIO-IA

```bash
npm start
```

📲 Seguí las instrucciones que aparezcan en pantalla para vincular WhatsApp.

**¿Es tu primera instalación?** No saltees pasos: seguí la [guía completa](./INSTALL.md).

---

## 📱 ¿Dónde lo puedo instalar?

<details>
<summary><strong>📲 Android con Termux</strong></summary>

1. Actualizá los paquetes de Termux.
2. Instalá Node.js, Git, FFmpeg, Python, Make y Clang.
3. Cloná este repositorio.
4. Entrá en la carpeta LUCIO-IA.
5. Ejecutá `bash scripts/install-termux.sh`.
6. Configurá propietario y servicios externos.
7. Iniciá el bot.

Los comandos completos están en [Instalación paso a paso](./INSTALL.md).

</details>

<details>
<summary><strong>🐧 Linux, Debian o Ubuntu</strong></summary>

1. Actualizá el sistema.
2. Instalá Git, FFmpeg y herramientas de compilación.
3. Instalá Node.js 20 o superior (se recomienda Node.js 22 LTS).
4. Cloná el repositorio.
5. Ejecutá `bash scripts/install-linux.sh`.
6. Configurá e iniciá el bot.

Ver [Instalación paso a paso](./INSTALL.md).

</details>

---

## 🧩 ¿Cómo está organizado?

- `index.js`: punto de entrada de la aplicación.
- `plugins/`: funciones y comandos del bot.
- `plugins/pluginsgrupos/`: módulos relacionados con grupos.
- `plugins/pluginsowner/`: módulos de administración del propietario.
- `plugins/pluginsrpg/`: módulos del sistema RPG.
- `plugins/pluginsdescargas/`: módulos de descargas.
- `subbots.js`: gestión de subbots.
- `package.json`: dependencias y comandos de ejecución.
- `owner.json`: configuración del propietario.
- `prefijos.json`: configuración de prefijos.

📂 Para ver el inventario actualizado, abrí [PLUGINS-LUCIO-IA.md](./PLUGINS-LUCIO-IA.md).

## 🔧 Comandos de terminal

Estos son comandos para instalar y administrar el proyecto desde la terminal; no son comandos para enviar por WhatsApp.

| Comando | ¿Qué hace? |
|---|---|
| `bash scripts/install-termux.sh` | Prepara e instala LUCIO-IA en Termux. |
| `bash scripts/install-linux.sh` | Prepara e instala LUCIO-IA en Debian/Ubuntu. |
| `npm start` | Inicia el bot. |
| `npm run qr` | Inicia el modo QR declarado por el proyecto. |
| `npm run code` | Inicia el modo de código de vinculación. |
| `npm run dev` | Inicia el modo de desarrollo con nodemon. |

## 🔐 Seguridad: leé esto antes de publicar

- No compartas la sesión de WhatsApp ni códigos de vinculación.
- No publiques contraseñas, tokens ni claves API.
- No subas archivos `.env` con credenciales reales.
- Conservá copias privadas de tus bases de datos y configuraciones.
- Configurá tus propias claves para los servicios externos.

## 🆘 ¿Algo no funciona?

1. Revisá que estés dentro de la carpeta correcta.
2. Comprobá las versiones con `node -v` y `npm -v`.
3. Verificá FFmpeg con `ffmpeg -version`.
4. Leé la sección [Solución de problemas](./INSTALL.md#10-solucion-de-problemas).
5. Revisá el error completo en la terminal sin compartir datos privados.

---

<div align="center">

**💜 LUCIO-IA 1.5.0**

*Documentación organizada para que instalar, configurar y mantener el bot sea más sencillo.*

</div>
