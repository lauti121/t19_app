const assert = require('assert');
const { esMayorDeEdad, ubicacionAproximada, enmascararTelefono, enmascararCorreo } = require('../src/core/minimize');
const { crearRepositorio, K_PERFIL, K_TOKEN } = require('../src/core/storageAfter');
const { guardarPerfilAntes, KEY_ANTES } = require('../src/core/storageBefore');
const { memKV, memSecure } = require('./mocks');

let n = 0; const t = async (nombre, fn) => { await fn(); n++; console.log('  ok -', nombre); };
const HOY = new Date('2026-11-26T12:00:00');

(async () => {
  console.log('Pruebas de minimización y almacenamiento');
  await t('mayor de edad: cumple 18 hoy', () => assert.strictEqual(esMayorDeEdad('2008-11-26', HOY), true));
  await t('menor de edad: cumple 18 mañana', () => assert.strictEqual(esMayorDeEdad('2008-11-27', HOY), false));
  await t('fecha inválida se rechaza', () => assert.throws(() => esMayorDeEdad('26/11/2008', HOY)));
  await t('ubicación se redondea a 1 decimal', () => assert.deepStrictEqual(ubicacionAproximada(-33.5098, -70.7575), { lat: -33.5, lon: -70.8 }));
  await t('teléfono enmascarado', () => assert.strictEqual(enmascararTelefono('+56912345678'), '+56 **** 5678'));
  await t('correo enmascarado', () => assert.strictEqual(enmascararCorreo('lauti@mail.cl'), 'l***@mail.cl'));

  const mk = () => { const kv = memKV(), secure = memSecure(); let ahora = HOY; return { kv, secure, setAhora: (d) => (ahora = d), repo: crearRepositorio({ secure, kv, ahora: () => ahora }) }; };
  const datos = { correo: 'ana@mail.cl', token: 'tok_abc', fechaNacimiento: '1995-05-10', telefono: '+56912345678', lat: -33.5098, lon: -70.7575, consentimientos: { recordatorios: true } };

  await t('la credencial va al almacén seguro y NO al AsyncStorage', async () => {
    const { repo, kv, secure } = mk(); await repo.registrar(datos);
    assert.ok(secure.m.has(K_TOKEN)); assert.ok(!kv.m.get(K_PERFIL).includes('tok_abc'));
  });
  await t('no se persiste fecha de nacimiento, RUT, contraseña ni coordenadas exactas', async () => {
    const { repo, kv } = mk(); await repo.registrar(datos); const raw = kv.m.get(K_PERFIL);
    for (const prohibido of ['1995-05-10', '-33.5098', '-70.7575', '912345678', 'password', 'rut']) assert.ok(!raw.includes(prohibido), prohibido);
  });
  await t('derecho de acceso: la exportación contiene todo y es JSON válido', async () => {
    const { repo } = mk(); await repo.registrar(datos); const e = await repo.exportarMisDatos();
    assert.strictEqual(e.perfil.mayorDeEdad, true); assert.strictEqual(e.sesionActiva, true); assert.ok(JSON.parse(JSON.stringify(e)));
  });
  await t('derecho de supresión: no queda nada y es idempotente', async () => {
    const { repo, kv, secure } = mk(); await repo.registrar(datos); await repo.eliminarTodo(); await repo.eliminarTodo();
    assert.strictEqual(kv.m.size, 0); assert.strictEqual(secure.m.size, 0);
  });
  await t('retención: citas > 180 días, ubicación > 24 h y token > 30 días se purgan', async () => {
    const { repo, setAhora, secure } = mk(); await repo.registrar(datos);
    await repo.agregarCita({ id: 1, fecha: '2026-01-01' }); await repo.agregarCita({ id: 2, fecha: '2026-11-20' });
    setAhora(new Date('2026-12-30T12:00:00'));
    const purgados = await repo.purgarVencidos(); const e = await repo.exportarMisDatos();
    assert.strictEqual(e.perfil.citas.length, 1); assert.strictEqual(e.perfil.ubicacion, null); assert.ok(!secure.m.has(K_TOKEN)); assert.strictEqual(purgados, 3);
  });
  await t('agregarCita no muta el arreglo anterior (spread)', async () => {
    const { repo } = mk(); await repo.registrar(datos); await repo.agregarCita({ id: 1, fecha: '2026-11-20' });
    assert.strictEqual((await repo.exportarMisDatos()).perfil.citas.length, 1);
  });
  await t('versión ANTES: la contraseña queda legible en el almacenamiento (el problema)', async () => {
    const kv = memKV(); await guardarPerfilAntes(kv, { correo: 'ana@mail.cl', password: 'Secreta123', rut: '12.345.678-5', fechaNacimiento: '1995-05-10', telefono: '+56912345678', lat: -33.5098, lon: -70.7575, deviceId: 'abc' });
    assert.ok(kv.m.get(KEY_ANTES).includes('Secreta123'));
  });
  console.log(`\n${n} pruebas pasaron.`);
})().catch((e) => { console.error('FALLÓ:', e.message); process.exit(1); });
