import React, { useEffect, useState } from 'react';
import { SafeAreaView, Text, TextInput, Button, Switch, View, ScrollView, Alert, StyleSheet } from 'react-native';
import { repo } from './src/storage';
const { INVENTARIO } = require('./src/core/inventory');

export default function App() {
  const [pantalla, setPantalla] = useState('registro');
  const [f, setF] = useState({ correo: '', fecha: '', telefono: '' });
  const [aceptaTel, setAceptaTel] = useState(false);
  const [datos, setDatos] = useState(null);

  useEffect(() => { repo.purgarVencidos().catch(() => {}); }, []);   // retención al abrir la app

  async function registrar() {
    try {
      // En la app real el token lo entrega el servidor; aquí se simula para la demostración.
      await repo.registrar({
        correo: f.correo, token: 'tok_' + Math.random().toString(36).slice(2),
        fechaNacimiento: f.fecha, telefono: aceptaTel ? f.telefono : null,
        consentimientos: { recordatorios: aceptaTel },
      });
      setPantalla('privacidad');
    } catch (e) { Alert.alert('Revise los datos', e.message); }
  }
  async function verMisDatos() { setDatos(await repo.exportarMisDatos()); }
  async function borrar() {
    Alert.alert('Eliminar mis datos', 'Se borrará todo, incluida la sesión. ¿Continuar?', [
      { text: 'Cancelar' },
      { text: 'Eliminar', style: 'destructive', onPress: async () => { await repo.eliminarTodo(); setDatos(null); setPantalla('registro'); } },
    ]);
  }

  return (
    <SafeAreaView style={s.c}><ScrollView contentContainerStyle={{ padding: 16 }}>
      {pantalla === 'registro' ? (<>
        <Text style={s.h}>Crear cuenta</Text>
        <Text style={s.p}>Pedimos solo lo necesario para reservar tu hora.</Text>
        <TextInput style={s.i} placeholder="Correo" autoCapitalize="none" value={f.correo} onChangeText={(v) => setF({ ...f, correo: v })} />
        <TextInput style={s.i} placeholder="Fecha de nacimiento (AAAA-MM-DD)" value={f.fecha} onChangeText={(v) => setF({ ...f, fecha: v })} />
        <Text style={s.p}>Solo guardaremos si eres mayor de edad, no tu fecha.</Text>
        <View style={s.r}><Switch value={aceptaTel} onValueChange={setAceptaTel} /><Text style={s.p}> Quiero recordatorios por teléfono</Text></View>
        {aceptaTel && <TextInput style={s.i} placeholder="Teléfono" keyboardType="phone-pad" value={f.telefono} onChangeText={(v) => setF({ ...f, telefono: v })} />}
        <Button title="Registrarme" onPress={registrar} />
      </>) : (<>
        <Text style={s.h}>Mi privacidad</Text>
        <Button title="Ver / descargar mis datos" onPress={verMisDatos} />
        {datos && <Text style={s.m}>{JSON.stringify(datos, null, 2)}</Text>}
        <View style={{ height: 12 }} />
        <Button title="Eliminar todos mis datos" color="#b00020" onPress={borrar} />
        <Text style={[s.h, { marginTop: 20 }]}>Qué guardamos y por qué</Text>
        {INVENTARIO.filter((x) => x.despues.indexOf('deja de') < 0 && x.despues.indexOf('No se guarda') < 0).map((x) => (
          <Text key={x.dato} style={s.p}>• {x.dato}: {x.finalidad}. Conservación: {x.retencion}.</Text>))}
      </>)}
    </ScrollView></SafeAreaView>
  );
}
const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: '#fff' }, h: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  p: { fontSize: 14, marginVertical: 6 }, i: { borderWidth: 1, borderColor: '#999', borderRadius: 6, padding: 10, marginVertical: 6 },
  r: { flexDirection: 'row', alignItems: 'center' }, m: { fontFamily: 'Courier', fontSize: 11, marginTop: 10 },
});
