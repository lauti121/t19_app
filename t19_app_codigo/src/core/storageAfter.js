// VERSIÓN REDISEÑADA: minimización + almacén seguro para credenciales + acceso y supresión.
const { esMayorDeEdad, ubicacionAproximada, enmascararTelefono } = require('./minimize');

const K_PERFIL = 'perfil_v2';        // datos no secretos (AsyncStorage)
const K_TOKEN = 'sesion_token';      // credencial (SecureStore)
const K_CONSENT = 'consentimientos'; // registro de consentimiento
const DIAS_RETENCION_CITAS = 180;
const DIAS_VIDA_TOKEN = 30;

/** secure: {setItem,getItem,deleteItem} sobre SecureStore. kv: {setItem,getItem,removeItem} sobre AsyncStorage. */
function crearRepositorio({ secure, kv, ahora = () => new Date() }) {
  return {
    async registrar({ correo, token, fechaNacimiento, telefono, lat, lon, consentimientos }) {
      const hoy = ahora();
      const perfil = {
        correo,
        mayorDeEdad: esMayorDeEdad(fechaNacimiento, hoy),            // dato derivado en vez del original
        telefonoMostrar: telefono ? enmascararTelefono(telefono) : null,
        ubicacion: lat != null ? { ...ubicacionAproximada(lat, lon), expira: new Date(hoy.getTime() + 24 * 3600e3).toISOString() } : null,
        citas: [],
      };
      await kv.setItem(K_PERFIL, JSON.stringify(perfil));
      // la credencial va SOLO al almacén seguro, con fecha de vencimiento
      await secure.setItem(K_TOKEN, JSON.stringify({ token, expira: new Date(hoy.getTime() + DIAS_VIDA_TOKEN * 864e5).toISOString() }));
      await kv.setItem(K_CONSENT, JSON.stringify({ version: 'politica-1', fecha: hoy.toISOString(), ...consentimientos }));
      return perfil;
    },

    async agregarCita(cita) {
      const p = JSON.parse(await kv.getItem(K_PERFIL));
      p.citas = [...p.citas, cita];                                   // inmutabilidad con spread (Unidad 3)
      await kv.setItem(K_PERFIL, JSON.stringify(p));
    },

    /** Retención: elimina lo que ya cumplió su plazo (ubicación vencida, citas antiguas, token vencido). */
    async purgarVencidos() {
      const hoy = ahora();
      const raw = await kv.getItem(K_PERFIL);
      let purgados = 0;
      if (raw) {
        const p = JSON.parse(raw);
        const limite = new Date(hoy.getTime() - DIAS_RETENCION_CITAS * 864e5);
        const vigentes = p.citas.filter((c) => new Date(c.fecha) >= limite);
        purgados += p.citas.length - vigentes.length;
        if (p.ubicacion && new Date(p.ubicacion.expira) < hoy) { p.ubicacion = null; purgados += 1; }
        await kv.setItem(K_PERFIL, JSON.stringify({ ...p, citas: vigentes }));
      }
      const t = await secure.getItem(K_TOKEN);
      if (t && new Date(JSON.parse(t).expira) < hoy) { await secure.deleteItem(K_TOKEN); purgados += 1; }
      return purgados;
    },

    /** Derecho de ACCESO y PORTABILIDAD: entrega TODO lo que la app tiene del titular, en JSON estructurado. */
    async exportarMisDatos() {
      const perfil = JSON.parse((await kv.getItem(K_PERFIL)) || 'null');
      const consent = JSON.parse((await kv.getItem(K_CONSENT)) || 'null');
      const hayToken = (await secure.getItem(K_TOKEN)) != null;
      return { generadoEl: ahora().toISOString(), perfil, consentimientos: consent, sesionActiva: hayToken };
    },

    /** Derecho de SUPRESIÓN: borra todo, incluida la credencial. Idempotente. */
    async eliminarTodo() {
      await kv.removeItem(K_PERFIL);
      await kv.removeItem(K_CONSENT);
      await secure.deleteItem(K_TOKEN);
    },
    async leerToken() {
      const t = await secure.getItem(K_TOKEN);
      return t ? JSON.parse(t).token : null;
    },
  };
}
module.exports = { crearRepositorio, K_PERFIL, K_TOKEN, K_CONSENT };
