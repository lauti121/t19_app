import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';
const { crearRepositorio } = require('./core/storageAfter');

const secure = {
  setItem: (k, v) => SecureStore.setItemAsync(k, v, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
  getItem: (k) => SecureStore.getItemAsync(k),
  deleteItem: (k) => SecureStore.deleteItemAsync(k),
};
export const repo = crearRepositorio({ secure, kv: AsyncStorage });
