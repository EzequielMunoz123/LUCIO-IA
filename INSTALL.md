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

**Recomendación:** usá Node.js 22 LTS. El proyecto declara Node.js 20 o superior en `package.json`.

## 📱 A. Android — instalación en Termux

### A1. Preparar Termux

Abrí Termux y ejecutá:

**1. Actualizar la lista de paquetes**

```bash
pkg update
```

**2. Actualizar los paquetes instalados**

```bash
pkg upgrade -y
```

Si Termux pregunta si querés continuar, confirmá.

**3. Instalar Node.js, Git y FFmpeg**

```bash
pkg install -y nodejs-lts git ffmpeg
```

**4.1. Instalar npm (en versiones recientes de Termux puede venir separado)**

```bash
pkg install -y npm
```

**4. Instalar herramientas para módulos nativos**

```bash
pkg install -y python make clang pkg-config
```

**4.2. Instalar bibliotecas de imagen que puede necesitar canvas**

```bash
pkg install -y pango libcairo libpng libjpeg-turbo giflib librsvg
```

Si algún paquete no existe en tu repositorio de Termux, no fuerces la instalación: anotá el nombre y revisá el error de canvas en la sección C.

**5. Comprobar Node.js**

```bash
node -v
```

Tiene que mostrar v20 o una versión superior.

**6. Comprobar npm**

```bash
npm -v
```

**7. Comprobar Git**

```bash
git --version
```

**8. Comprobar FFmpeg**

```bash
ffmpeg -version
```

**9. Comprobar Python**

```bash
python --version
```

**10. Comprobar Make**

```bash
make --version
```

Si alguno dice `command not found`, volvé al paso de instalación de esa herramienta. No sigas hasta corregirlo.

### A2. Descargar el repositorio

**11. Volver al directorio principal**

```bash
cd ~
```

**12. Descargar LUCIO-IA**

```bash
git clone https://github.com/EzequielMunoz123/LUCIO-IA.git
```

**13. Entrar en la carpeta**

```bash
cd LUCIO-IA
```

**14. Confirmar que estás en el proyecto**

```bash
ls package.json
```

Si no aparece `package.json`, estás en otra carpeta. No ejecutes la instalación hasta ubicarte correctamente.

### A3. Instalar todas las dependencias (método preparado para Android)

**15. Confirmar la versión de Node.js dentro del proyecto**

```bash
node -v
```

**16. Ejecutar el instalador específico de Termux**

```bash
bash scripts/install-termux.sh
```

Este instalador prepara las herramientas del sistema, configura la compilación nativa de Node.js para Android, instala las versiones fijadas en `package-lock.json` y prueba SQLite, los módulos multimedia y FFmpeg. Puede tardar varios minutos. No cierres Termux.

**17. No reemplazarlo por `npm install` a ciegas**

En Termux, `node-gyp` puede descargar cabeceras oficiales de Node que no están preparadas para Android y detenerse con `Undefined variable android_ndk_path`. El instalador configura `GYP_DEFINES` y, cuando están disponibles, las cabeceras locales de Termux antes de instalar.

Si el instalador se detiene, guardá el primer error real y revisá la sección C. No borres `owner.json`, sesiones ni bases de datos.

**18. Comprobar que npm reconoce las dependencias**

```bash
npm ls --depth=0
```

Si aparecen paquetes como `UNMET DEPENDENCY` o `invalid`, la instalación no quedó completa.

### A4. Preparar la configuración

**19. Revisar que exista el archivo del propietario**

```bash
ls owner.json
```

El archivo de esta versión contiene el número autorizado en formato de lista JSON. Conservá el formato original y no compartas públicamente ese archivo.

**20. Revisar los archivos principales**

```bash
ls index.js package.json config.js
```

**21. Crear un respaldo privado antes de editar configuración**

```bash
mkdir -p respaldo-lucio
```

```bash
cp owner.json respaldo-lucio/owner.json
```

Si el bot ya tiene bases de datos, sesión o archivos de configuración propios, respaldalos también. No publiques el respaldo.

**22. Revisar si el proyecto usa un archivo .env**

```bash
ls -a
```

Si existe un archivo de ejemplo de variables, usalo como referencia. No inventes nombres de variables: cada plugin puede leer claves distintas. Agregá únicamente las claves que correspondan a los servicios que realmente vas a utilizar.

⚠️ Nunca pegues tokens, claves API ni contraseñas en un repositorio público.

### A5. Primer inicio

**23. Iniciar LUCIO-IA**

```bash
npm start
```

Esperá a que la terminal muestre el método de vinculación. Seguí la indicación del propio bot para QR o código.

**24. Vincular WhatsApp**

- Escaneá el QR desde WhatsApp en el teléfono principal, o ingresá el código si el programa ofrece ese método.
- No compartas el QR ni el código.
- No borres la carpeta de sesión si querés conservar la vinculación.
- Mantené Termux abierto para que el bot siga ejecutándose.

<details>
<summary><strong>🔁 Otros modos de inicio declarados en package.json</strong></summary>

**Modo QR**

```bash
npm run qr
```

**Modo código**

```bash
npm run code
```

**Modo desarrollo (nodemon)**

```bash
npm run dev
```

Usá estos modos solo si necesitás seleccionar ese método o trabajar en desarrollo. Para el inicio habitual, usá `npm start`.

</details>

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

### 0. Termux: `Undefined variable android_ndk_path` en better-sqlite3

Este error aparece cuando node-gyp usa cabeceras oficiales descargadas de Node.js que no contienen la configuración adaptada de Termux. No es un problema de las advertencias `deprecated`.

**Solución recomendada:** desde la carpeta raíz del proyecto, ejecutá el instalador completo:

```bash
bash scripts/install-termux.sh
```

Si necesitás repetir solamente la instalación luego de haber preparado las herramientas:

```bash
cd ~/LUCIO-IA
export GYP_DEFINES="android_ndk_path=''"
[ -f "$PREFIX/include/node/common.gypi" ] && export npm_config_nodedir="$PREFIX"
npm ci --foreground-scripts
```

El instalador usa las cabeceras locales de Termux cuando existen y define la variable que falta como compatibilidad. Si después aparece otro error de compilación, no repitas la instalación: conservá el primer error nuevo, porque puede corresponder a otra dependencia nativa como canvas o sharp.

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
