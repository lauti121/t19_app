// Medición propia (T19): mismo usuario de prueba guardado con la versión ANTES y DESPUÉS.
const { guardarPerfilAntes, KEY_ANTES } = require('../src/core/storageBefore');
const { crearRepositorio, K_PERFIL, K_TOKEN, K_CONSENT } = require('../src/core/storageAfter');
const { memKV, memSecure } = require('../test/mocks');
const SENSIBLES = { 'contraseña': 'Secreta123', 'RUT': '12.345.678-5', 'fecha de nacimiento': '1995-05-10', 'latitud exacta': '-33.5098', 'longitud exacta': '-70.7575', 'teléfono completo': '912345678', 'identificador de dispositivo': 'a1b2c3d4-device', 'token de sesión': 'tok_abc' };

const campos = (o) => Object.keys(o).length;
const contarLegibles = (texto) => Object.entries(SENSIBLES).filter(([, v]) => texto.includes(v)).map(([k]) => k);

(async () => {
  const antes = memKV();
  await guardarPerfilAntes(antes, { correo: 'ana@mail.cl', password: 'Secreta123', rut: '12.345.678-5', fechaNacimiento: '1995-05-10', telefono: '+56912345678', lat: -33.5098, lon: -70.7575, deviceId: 'a1b2c3d4-device', citas: [] });
  const txtAntes = [...antes.m.values()].join('');
  const objAntes = JSON.parse(antes.m.get(KEY_ANTES));

  const kv = memKV(), secure = memSecure();
  const repo = crearRepositorio({ secure, kv, ahora: () => new Date('2026-11-26T12:00:00') });
  await repo.registrar({ correo: 'ana@mail.cl', token: 'tok_abc', fechaNacimiento: '1995-05-10', telefono: '+56912345678', lat: -33.5098, lon: -70.7575, consentimientos: { recordatorios: true } });
  const txtDespues = [...kv.m.values()].join('');           // lo que queda en almacenamiento SIN cifrar
  const objDespues = JSON.parse(kv.m.get(K_PERFIL));

  const bytes = (m) => [...m.values()].reduce((a, v) => a + Buffer.byteLength(v), 0);
  const filas = [
    ['Campos de datos personales guardados', campos(objAntes) - 1 /* citas */, campos(objDespues) - 1],
    ['Datos sensibles legibles en almacenamiento sin cifrar', contarLegibles(txtAntes).length, contarLegibles(txtDespues).length],
    ['Bytes en almacenamiento sin cifrar', bytes(antes.m), bytes(kv.m)],
    ['Credenciales en almacén seguro', 0, secure.m.has(K_TOKEN) ? 1 : 0],
  ];
  console.log('Medición  |  ANTES  |  DESPUÉS');
  for (const [a, b, c] of filas) console.log(`${a}  |  ${b}  |  ${c}`);
  console.log('\nLegibles ANTES   :', contarLegibles(txtAntes).join(', '));
  console.log('Legibles DESPUÉS :', contarLegibles(txtDespues).join(', ') || '(ninguno)');
})();
