// Funciones puras de minimización: transforman el dato original en un dato derivado.
// Principio de proporcionalidad (Ley 21.719): se trata solo lo necesario para la finalidad.

/** Fecha de nacimiento (AAAA-MM-DD) -> solo "mayor de edad" sí/no. La fecha original NO se guarda. */
function esMayorDeEdad(fechaNacimiento, hoy = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(fechaNacimiento));
  if (!m) throw new Error('Fecha inválida, use AAAA-MM-DD');
  const [_, a, mes, d] = m.map(Number);
  let edad = hoy.getFullYear() - a;
  const cumplio = hoy.getMonth() + 1 > mes || (hoy.getMonth() + 1 === mes && hoy.getDate() >= d);
  if (!cumplio) edad -= 1;
  if (edad < 0 || edad > 120) throw new Error('Fecha fuera de rango');
  return edad >= 18;
}

/** Coordenadas exactas -> celda de ~11 km (1 decimal). Sirve para "sucursal más cercana", no para seguirte. */
function ubicacionAproximada(lat, lon) {
  if (typeof lat !== 'number' || typeof lon !== 'number') throw new Error('Coordenadas inválidas');
  return { lat: Math.round(lat * 10) / 10, lon: Math.round(lon * 10) / 10 };
}

/** Teléfono completo -> versión enmascarada para mostrar en pantalla. */
function enmascararTelefono(tel) {
  const d = String(tel).replace(/\D/g, '');
  if (d.length < 8) throw new Error('Teléfono inválido');
  return d.startsWith('56') ? `+56 **** ${d.slice(-4)}` : `**** ${d.slice(-4)}`;
}

/** Correo -> "l***@dominio.cl" para pantallas que solo necesitan reconocer la cuenta. */
function enmascararCorreo(correo) {
  const [u, dom] = String(correo).split('@');
  if (!u || !dom) throw new Error('Correo inválido');
  return `${u[0]}***@${dom}`;
}

module.exports = { esMayorDeEdad, ubicacionAproximada, enmascararTelefono, enmascararCorreo };
