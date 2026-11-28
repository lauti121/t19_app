// Almacenes en memoria que imitan AsyncStorage y SecureStore (sirven para probar y medir en Node).
function memKV() { const m = new Map(); return { m, setItem: async (k, v) => void m.set(k, v), getItem: async (k) => (m.has(k) ? m.get(k) : null), removeItem: async (k) => void m.delete(k) }; }
function memSecure() { const m = new Map(); return { m, setItem: async (k, v) => { if (Buffer.byteLength(v) > 2048) throw new Error('SecureStore: valor > 2048 bytes'); m.set(k, v); }, getItem: async (k) => (m.has(k) ? m.get(k) : null), deleteItem: async (k) => void m.delete(k) }; }
module.exports = { memKV, memSecure };
