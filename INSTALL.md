# 🚀 Instalación completa de LUCIO-IA 1.5.0

Esta es la guía para instalar y prender LUCIO-IA desde cero. Seguí el orden y ejecutá **un comando por vez**. No avances si el paso anterior terminó con error.

> ✅ La instalación está dividida en dos caminos: **Android con Termux** y **Linux/Debian/Ubuntu/VPS**. Elegí solamente el que corresponda a tu equipo.
>
> ⚠️ No existe un comando que garantice cero fallos: la conexión a GitHub, el proveedor del servidor, la arquitectura y las APIs externas también influyen. Esta guía incluye verificaciones y recuperación para los problemas más habituales.

---

## 🧭 Antes de empezar

Necesitás:
- 🌐 Internet estable.
- 💾 Espacio libre para el código, las dependencias, las sesiones y los archivos multimedia.
- 🔋 En Android, mantener Termux activo durante la instalación.
- 🔐 Tus propios datos de propietario y claves API, si algún plugin las requiere.

**Recomendación:** usá Node.js 22 LTS. El proyecto declara Node.js 20.9 o superior en `package.json`.

## 📱 A. Android — instalación en Termux

### A1. Preparar Termux

Usá Termux actualizado desde una fuente oficial y abrilo. Ejecutá:

**1. Actualizar Termux**

```bash
pkg update && pkg upgrade -y
```

**2. Instalar Node.js, Git, FFmpeg y herramientas de compilación**

```bash
pkg install -y nodejs-lts npm git ffmpeg python make clang pkg-config binutils libcairo pango libpng libjpeg-turbo giflib librsvg
```

**3. Comprobar versiones**

```bash
node -v && npm -v && python --version && ffmpeg -version
```

LUCIO-IA requiere Node.js 20.9 o superior y Termux ARM64. Si Node muestra una versión inferior, actualizá los paquetes antes de seguir.

### A2. Descargar LUCIO-IA

**4. Ir al directorio principal**

```bash
cd ~
```

**5. Descargar el repositorio**

```bash
git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
```

**6. Entrar en la carpeta**

```bash
cd ~/LUCIO-IA
```

### A3. Instalar y probar todo automáticamente

**7. Ejecutar el instalador único de Termux**

```bash
bash scripts/install-termux.sh
```

El instalador prepara node-gyp para Android/Bionic, compila los módulos nativos, usa el respaldo WebAssembly de sharp en Android, instala desde package-lock.json y prueba SQLite, Canvas, Sharp, Baileys, FFmpeg y FFprobe con operaciones reales.

No ejecutes npm install, npm rebuild ni comandos alternativos en paralelo. Esperá a que termine. Puede tardar varios minutos y consumir memoria.

Si falla, el instalador se detiene en el primer error real y muestra la línea. No borres owner.json, sesiones, bases de datos ni archivos del bot.

### A4. Iniciar el bot

**8. Iniciar LUCIO-IA**

```bash
npm start
```

Seguí el método de vinculación que muestre el bot. No compartas el QR ni el código. Mantené Termux abierto mientras el bot esté funcionando.

Para una instalación existente, respaldá sesiones y datos, ejecutá git pull y luego bash scripts/install-termux.sh.
---

## 🖥️ B. Linux — Debian, Ubuntu o VPS

> Esta sección es para servidores con sistema basado en Debian/Ubuntu y acceso a sudo. En paneles de hosting administrados, algunos comandos pueden estar bloqueados.

### B1. Actualizar e instalar herramientas del sistema

**1. Actualizar paquetes**

```bash
sudo apt update
```

**2. Instalar Git, curl, FFmpeg y compiladores**

```bash
sudo apt install -y git curl ffmpeg python3 make g++ build-essential pkg-config
```

**3. Instalar bibliotecas utilizadas por canvas**

```bash
sudo apt install -y libcairo2-dev libpango1.0-dev libjpeg-dev libgif-dev librsvg2-dev
```

**4. Comprobar Git**

```bash
git --version
```

**5. Comprobar FFmpeg**

```bash
ffmpeg -version
```

**6. Comprobar Python**

```bash
python3 --version
```

**7. Comprobar Make**

```bash
make --version
```

### B2. Instalar Node.js 22

El paquete Node.js de algunas versiones antiguas de Debian/Ubuntu puede ser demasiado viejo. Para instalar Node.js 22 desde NodeSource:

**8. Descargar y ejecutar el configurador de NodeSource**

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
```

**9. Instalar Node.js**

```bash
sudo apt install -y nodejs
```

**10. Comprobar Node.js**

```bash
node -v
```

Tiene que mostrar v22.x.

**11. Comprobar npm**

```bash
npm -v
```

### B3. Descargar el bot

**12. Ir al directorio principal**

```bash
cd ~
```

**13. Clonar el repositorio**

```bash
git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
```

**14. Entrar en la carpeta**

```bash
cd LUCIO-IA
```

**15. Comprobar package.json**

```bash
ls package.json
```

### B4. Instalar dependencias

**16. Ejecutar el instalador para Debian/Ubuntu**

```bash
bash scripts/install-linux.sh
```

El instalador verifica Node.js y npm, instala bibliotecas de compilación, instala las versiones bloqueadas, comprueba SQLite y carga los módulos multimedia. Si tu panel no permite `sudo`, instalá las dependencias del sistema desde el panel o pedile al proveedor que las habilite.

**17. Revisar el árbol de dependencias**

```bash
npm ls --depth=0
```

Si el proveedor bloquea GitHub o la compilación de módulos nativos, necesitás que habilite esas operaciones; ningún comando de npm puede saltar esa restricción del hosting.

### B5. Configurar e iniciar

**18. Verificar el archivo de propietario**

```bash
ls owner.json
```

**19. Crear una copia privada**

```bash
mkdir -p respaldo-lucio
```

```bash
cp owner.json respaldo-lucio/owner.json
```

**20. Iniciar el bot**

```bash
npm start
```

Vinculá WhatsApp siguiendo la salida de la terminal. No cierres la sesión ni compartas las credenciales.

---

## 🧯 C. Soluciones a errores frecuentes

### 1. `node: command not found` o versión menor a 20

Node.js no está instalado o la terminal está usando una versión antigua.

**Termux:**

```bash
pkg install -y nodejs-lts npm
```

**Debian/Ubuntu:** repetí la instalación de Node.js 22 de la sección B2. Después comprobá:

```bash
node -v
```

### 2. `npm: command not found`

Revisá que Node.js esté instalado correctamente:

```bash
node -v
```

```bash
npm -v
```

Si Node existe pero npm no, repará la instalación de Node.js desde el gestor de paquetes de tu sistema.

### Termux: `Undefined variable android_ndk_path` en better-sqlite3

El instalador actual prepara GYP_DEFINES, el archivo global ~/.gyp/include.gypi y las cabeceras locales de Termux cuando están disponibles. Ejecutá solamente:

```bash
cd ~/LUCIO-IA
bash scripts/install-termux.sh
```

No uses cabeceras Linux oficiales ni instales un Android NDK para resolverlo. Si persiste, copiá el primer bloque que empiece con npm error o gyp ERR!.

### Termux: error al cargar sharp o android-arm64 runtime

Android/Bionic no puede cargar el binario Linux ARM64 de glibc. El proyecto incluye @img/sharp-wasm32 en la misma versión de Sharp para tener un respaldo compatible con Termux. No ejecutes npm install --os=linux ni copies módulos desde Linux.
### 3. Baileys falla al descargarse / `EALLOWGIT` / error Git

Baileys está declarado desde GitHub: `github:russellxz/ultra-baileys`. Necesitás Git y acceso a GitHub.

**Comprobar Git:**

```bash
git --version
```

**Comprobar acceso al repositorio:**

```bash
git ls-remote https://github.com/russellxz/ultra-baileys.git HEAD
```

Si el comando no devuelve una referencia, revisá Internet, DNS, permisos o restricciones del proveedor. Si aparece específicamente `EALLOWGIT`, guardá el error completo y revisá la versión/configuración de npm; no cambies la URL de Baileys ni instales una copia desconocida.

### 4. `better-sqlite3` / `Could not locate the bindings file` / ABI mismatch

Suele ocurrir cuando se cambia Node.js o se reutiliza `node_modules` compilado con otra versión o arquitectura.

**1. Comprobar Node.js:**

```bash
node -v
```

**2. Reinstalar el módulo en el mismo equipo y con ese Node.js:**

```bash
npm rebuild better-sqlite3
```

**3. Si continúa, reinstalar dependencias desde el lockfile:**

```bash
rm -rf node_modules
```

```bash
npm ci
```

⚠️ No copies `node_modules` entre Android, Linux, Windows ni entre versiones diferentes de Node.js.

### 5. Error al compilar `canvas`

En Debian/Ubuntu instalá las bibliotecas del sistema de la sección B1 y luego:

```bash
npm rebuild canvas
```

En Termux, la disponibilidad de las bibliotecas nativas depende de los paquetes de esa versión de Termux. Si la compilación falla, conservá el log completo: no todas las versiones de canvas tienen soporte binario para todas las arquitecturas Android.

### 6. `ffmpeg: command not found`

**Termux:**

```bash
pkg install -y ffmpeg
```

**Debian/Ubuntu:**

```bash
sudo apt install -y ffmpeg
```

**Comprobar:**

```bash
ffmpeg -version
```

### 7. `chalk`, `axios` u otro módulo no encontrado

Estás ejecutando el bot sin completar la instalación o desde otra carpeta.

**1. Entrar en el proyecto:**

```bash
cd ~/LUCIO-IA
```

**2. Instalar dependencias:**

```bash
npm ci
```

**3. Revisar el paquete indicado:**

```bash
npm ls chalk
```

Cambiá `chalk` por el nombre del paquete que mencione el error.

### 8. `npm ci` informa que package-lock y package.json no coinciden

Usá:

```bash
npm install
```

Luego guardá los cambios del lockfile si estás manteniendo una copia propia del proyecto. No borres package-lock sin entender qué diferencia encontró npm.

### 9. Error de API, descarga o servicio externo

La instalación puede estar bien y el proveedor externo no responder.

1. Revisá si el plugin requiere una API key.
2. Comprobá que la clave corresponda a ese servicio.
3. Revisá límites, saldo, cuota y permisos de la API.
4. Comprobá Internet y DNS.
5. No publiques la clave ni pegues tokens en capturas.

### 10. WhatsApp no vincula o se desconecta

1. Revisá el error completo que imprime la terminal.
2. Comprobá que el dispositivo tenga Internet estable.
3. No compartas el QR ni el código.
4. No borres la sesión como primera medida.
5. Si la sesión quedó inválida, hacé primero una copia privada y seguí el procedimiento de recuperación de sesión de esta versión.

### 11. El bot inicia, pero un comando no responde

1. Confirmá el prefijo activo.
2. Verificá que el plugin exista en `plugins/` o en su subcarpeta.
3. Revisá si el plugin se carga sin errores al iniciar.
4. Comprobá permisos: algunos comandos son solo para propietario o administradores.
5. Revisá el log al enviar el comando.

### 12. El servidor se apaga cuando cerrás la terminal

El proceso está ligado a la sesión de terminal. En un VPS usá el administrador de procesos recomendado por tu proveedor (por ejemplo, systemd o PM2, si está permitido). No instales un gestor adicional sin configurar correctamente el reinicio y los logs.

---

## 🔄 D. Actualizar una instalación existente

Antes de actualizar, respaldá la sesión, configuración y bases de datos.

**1. Entrar en la carpeta**

```bash
cd ~/LUCIO-IA
```

**2. Descargar cambios**

```bash
git pull
```

**3. Actualizar dependencias**

```bash
npm install
```

**4. Iniciar**

```bash
npm start
```

No borres `owner.json`, archivos de API, bases de datos o sesión para intentar solucionar un error sin identificar primero qué archivo está fallando.

## 📚 E. Documentación complementaria

- [🏠 Página principal](./README.md)
- [🧩 Dependencias completas](./DEPENDENCIAS.md)
- [🧰 Inventario de plugins](./PLUGINS-LUCIO-IA.md)
- [⌨️ Comandos en orden](./GUIA-COMANDOS.md)

---

<div align="center">

**💜 LUCIO-IA 1.5.0**

*Prepará · Instalá · Configurá · Vinculá · Iniciá*

</div>


## 🧪 D. Comprobaciones automáticas del repositorio

Cada cambio en código JavaScript o dependencias ejecuta el flujo **Verificar instalación y sintaxis** en GitHub Actions. En Linux comprueba la instalación desde el lockfile, SQLite, los módulos multimedia y la sintaxis de los archivos JavaScript. La ejecución de CI no reemplaza una prueba real de WhatsApp ni una prueba física en Termux.
