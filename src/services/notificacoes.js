import { Platform } from 'react-native';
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

// Chave do AsyncStorage com a preferência de notificações.
const CHAVE_PREFERENCIA = 'notificacoes:ativas';

// Mostra a notificação mesmo com o app em primeiro plano. Chamar uma vez na inicialização.
export function configurarNotificacoes() {
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('estoque', {
      name: 'Alertas de estoque',
      importance: Notifications.AndroidImportance.HIGH,
    }).catch(() => {});
  }
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

// Ao entrar no app: se a preferência não foi desligada e a permissão ainda não foi decidida, pergunta.
export async function inicializarNotificacoes() {
  if (!(await notificacoesAtivadas())) return;
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'undetermined') await Notifications.requestPermissionsAsync();
}

// Indica se as notificações estão ativadas; o padrão é ativado.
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

// Alertas mais recentes primeiro.
export function observarAlertas(callback, onError, limite = 30) {
  const q = query(collection(db, 'alertas'), orderBy('criadoEm', 'desc'), limit(limite));
  return onSnapshot(q, snap => callback(snap.docs.map(docParaObjeto)), onError);
}

// Adiciona o usuário à lista de quem já leu o alerta.
export function marcarAlertaComoLido(alertaId, uid) {
  return updateDoc(doc(db, 'alertas', alertaId), { lidoPor: arrayUnion(uid) });
}

// Escuta novos alertas e dispara notificação local para os criados por outros dispositivos.
// Ignora o snapshot inicial e escritas locais pendentes. Retorna a função que cancela.
// Sem Cloud Functions não há push remoto: só funciona com o app aberto ou em segundo plano.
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
      try {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Estoque baixo',
            body: `${alerta.itemNome}: ${alerta.quantidade} em estoque (mínimo ${alerta.minimo}).`,
          },
          trigger: Platform.OS === 'android' ? { channelId: 'estoque' } : null,
        });
      } catch {
        // Sem permissão ou indisponível: o alerta continua visível na lista do app.
      }
    }
  });
}
