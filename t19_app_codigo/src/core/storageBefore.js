// VERSIÓN INICIAL (problemática): todo en un solo JSON sin cifrar. Se conserva para poder medir "antes".
const KEY = 'perfil_v1';

async function guardarPerfilAntes(kv, p) {
  const registro = {
    correo: p.correo,
    password: p.password,            // credencial en texto plano
    rut: p.rut,                      // dato no necesario
    fechaNacimiento: p.fechaNacimiento,
    telefono: p.telefono,
    lat: p.lat, lon: p.lon,          // ubicación exacta
    deviceId: p.deviceId,            // identificador sin finalidad
    citas: p.citas || [],
  };
  await kv.setItem(KEY, JSON.stringify(registro));
}
async function leerPerfilAntes(kv) {
  const raw = await kv.getItem(KEY);
  return raw ? JSON.parse(raw) : null;
}
module.exports = { guardarPerfilAntes, leerPerfilAntes, KEY_ANTES: KEY };
