import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy,
  limit,
  updateDoc,
  arrayUnion,
} from 'firebase/firestore';
import { db } from './firebase';
import { docParaObjeto } from './doc';

const CHAVE_PREFERENCIA = 'notificacoes:ativas';

// Mostra a notificação mesmo com o app em primeiro plano. Chamar uma vez na inicialização.
export function configurarNotificacoes() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function notificacoesAtivadas() {
  return (await AsyncStorage.getItem(CHAVE_PREFERENCIA)) !== 'false';
}

// Liga/desliga a preferência local; ao ligar, pede permissão ao sistema. Retorna o estado final.
export async function definirNotificacoes(ativar) {
  if (!ativar) {
    await AsyncStorage.setItem(CHAVE_PREFERENCIA, 'false');
    return false;
  }
  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  const concedido = status === 'granted';
  await AsyncStorage.setItem(CHAVE_PREFERENCIA, String(concedido));
  return concedido;
}

export function observarAlertas(callback, onError, limite = 30) {
  const q = query(collection(db, 'alertas'), orderBy('criadoEm', 'desc'), limit(limite));
  return onSnapshot(q, snap => callback(snap.docs.map(docParaObjeto)), onError);
}

export function marcarAlertaComoLido(alertaId, uid) {
  return updateDoc(doc(db, 'alertas', alertaId), { lidoPor: arrayUnion(uid) });
}

/**
 * Escuta novos alertas e dispara uma notificação local para cada um criado por outro
 * dispositivo (ignora o snapshot inicial e escritas locais pendentes). Retorna `unsubscribe`.
 * Sem Cloud Functions não há push remoto: funciona com o app aberto ou em segundo plano ativo.
 */
export function escutarNovosAlertas() {
  const q = query(collection(db, 'alertas'), orderBy('criadoEm', 'desc'), limit(20));
  let primeiro = true;

  return onSnapshot(q, async snap => {
    if (primeiro) {
      primeiro = false;
      return;
    }
    if (!(await notificacoesAtivadas())) return;

    for (const mudanca of snap.docChanges()) {
      if (mudanca.type !== 'added' || mudanca.doc.metadata.hasPendingWrites) continue;
      const alerta = mudanca.doc.data({ serverTimestamps: 'estimate' });
      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Estoque baixo',
          body: `${alerta.itemNome}: ${alerta.quantidade} em estoque (mínimo ${alerta.minimo}).`,
        },
        trigger: null,
      });
    }
  });
}
