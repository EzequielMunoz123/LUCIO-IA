// Configuración central de proveedores externos usados por LUCIO-IA.
// Las claves personalizadas de .env tienen prioridad. Se corrige únicamente
// la variante en minúsculas de la clave pública heredada de OrbitX, ya que
// el proyecto original utiliza exactamente "Russellxz" (sensible a mayúsculas).
const ORBITX_DEFAULT_KEY = "Russellxz";
const rawOrbitxKey = String(process.env.API_KEY || "").trim();
export const ORBITX_KEY = !rawOrbitxKey || /^russellxz$/i.test(rawOrbitxKey)
  ? ORBITX_DEFAULT_KEY
  : rawOrbitxKey;
export const ORBITX_BASE = String(process.env.API_BASE || "https://api.orbitxspace.com").trim().replace(/\/+$/, "");

// Neoxr usa una clave separada y conserva la capitalización del proyecto original.
export const NEOXR_KEY = String(process.env.NEOXR_KEY || "russellxz").trim();
export const NEOXR_BASE = String(process.env.NEOXR_BASE || "https://api.neoxr.eu/api").trim().replace(/\/+$/, "");
