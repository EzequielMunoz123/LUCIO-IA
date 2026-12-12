# LUCIO-IA 1.5.0

Bot de WhatsApp basado en Node.js y Baileys. Esta distribución está preparada para configurar una instalación propia.

## Requisitos

- Node.js 20 o superior.
- npm o Yarn.
- FFmpeg instalado y disponible en `PATH` para las funciones multimedia que lo requieren.

## Instalación

1. Cloná este repositorio o descargá el ZIP.
2. Copiá `.env.example` a `.env` y completá únicamente credenciales propias y vigentes de los proveedores que vayas a utilizar.
3. Editá `owner.json` y agregá tu número de WhatsApp en formato internacional, solo dígitos y sin `+`. El archivo se publica vacío para no exponer el número del mantenedor.
4. Instalá dependencias con `npm install` (o `yarn install`).
5. Iniciá con `npm start`. Para vincular WhatsApp, seguí las instrucciones que muestra la terminal.

## Configuración y seguridad

- No publiques `.env`, sesiones de WhatsApp, bases de datos reales, tokens ni claves privadas.
- `owner.json` debe contener únicamente los números autorizados por quien administra esa instalación.
- Algunas funciones dependen de servicios externos configurados en el código o en `.env`; su disponibilidad, límites y claves dependen de cada proveedor.
- El paquete conserva la integración Baileys especificada en `package.json`; no reemplaces esa dependencia sin probar la compatibilidad.

## Identidad

Nombre del proyecto: **LUCIO-IA**. Autor/mantenedor del paquete: **eze.mz**.

La imagen de `/parejas` ahora se carga desde `media/parejas-lucio-ia.png`; no depende de la imagen remota anterior.
