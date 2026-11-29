import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
  connectAuthEmulator,
} from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

// Configuração do app web do Firebase, lida das variáveis EXPO_PUBLIC_* do .env.local.
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Evita inicializar o app duas vezes, por exemplo em recarga durante o desenvolvimento.
const jaInicializado = getApps().length > 0;
export const app = jaInicializado ? getApp() : initializeApp(firebaseConfig);

// Na web o Auth usa a persistência padrão do navegador; no nativo, AsyncStorage.
export const auth = jaInicializado
  ? getAuth(app)
  : Platform.OS === 'web'
    ? getAuth(app)
    : initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });

// Instância do Firestore.
export const db = getFirestore(app);

// Em desenvolvimento, aponta Auth e Firestore para os emuladores locais.
if (!jaInicializado && process.env.EXPO_PUBLIC_USE_EMULATOR === 'true') {
  // Android Emulator: 10.0.2.2; dispositivo físico: IP da máquina na rede local.
  const host = process.env.EXPO_PUBLIC_EMULATOR_HOST || 'localhost';
  connectAuthEmulator(auth, `http://${host}:9099`, { disableWarnings: true });
  connectFirestoreEmulator(db, host, 8080);
}
