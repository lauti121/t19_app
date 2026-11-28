// Inventario de datos personales con su finalidad (entregable del tema T19).
// destinoAntes / destinoDespues: dónde vive el dato en cada versión de la app.
const INVENTARIO = [
  { dato: 'Correo electrónico', finalidad: 'Identificar la cuenta y enviar confirmaciones', antes: 'AsyncStorage (texto plano)', despues: 'AsyncStorage (necesario para operar)', retencion: 'Mientras exista la cuenta' },
  { dato: 'Contraseña', finalidad: 'Iniciar sesión', antes: 'AsyncStorage (texto plano)', despues: 'No se guarda en el equipo', retencion: 'No aplica' },
  { dato: 'Token de sesión', finalidad: 'Mantener la sesión abierta', antes: 'No existía (se reenviaba la contraseña)', despues: 'SecureStore (Keychain / Keystore)', retencion: '30 días' },
  { dato: 'RUT', finalidad: 'Ninguna en la app (se pedía "por si acaso")', antes: 'AsyncStorage (texto plano)', despues: 'Se deja de recolectar', retencion: 'No aplica' },
  { dato: 'Fecha de nacimiento', finalidad: 'Verificar que la persona es mayor de edad', antes: 'AsyncStorage (texto plano)', despues: 'Solo "mayor de edad: sí/no"', retencion: 'Mientras exista la cuenta' },
  { dato: 'Ubicación GPS', finalidad: 'Proponer la sucursal más cercana', antes: 'Coordenadas exactas, cada 30 s', despues: 'Celda de ~11 km, una vez por búsqueda', retencion: '24 horas' },
  { dato: 'Teléfono', finalidad: 'Recordatorio de la cita', antes: 'AsyncStorage (texto plano)', despues: 'Enmascarado en pantalla; completo solo con consentimiento', retencion: 'Mientras exista la cuenta' },
  { dato: 'Identificador del dispositivo', finalidad: 'Ninguna', antes: 'AsyncStorage', despues: 'Se deja de recolectar', retencion: 'No aplica' },
  { dato: 'Historial de citas', finalidad: 'Mostrar citas pasadas y próximas', antes: 'Sin límite de tiempo', despues: 'Se purgan las de más de 180 días', retencion: '180 días' },
];
module.exports = { INVENTARIO };
