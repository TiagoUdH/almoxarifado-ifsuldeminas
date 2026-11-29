import { collection, query, where, getCountFromServer, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import { inicioDoDia } from '../utils/data';

async function contar(...restricoes) {
  const snap = await getCountFromServer(query(...restricoes));
  return snap.data().count;
}

// Contadores do Dashboard. Não é em tempo real: recarregar ao focar a tela.
// "Hoje" = movimentações registradas hoje (criadoEm), independente da data informada no formulário.
export async function carregarResumo() {
  const itens = collection(db, 'itens');
  const movs = collection(db, 'movimentacoes');
  const inicio = Timestamp.fromDate(inicioDoDia());

  const [totalItens, estoqueBaixo, saidasHoje, entradasHoje] = await Promise.all([
    contar(itens, where('ativo', '==', true)),
    contar(itens, where('ativo', '==', true), where('estoqueBaixo', '==', true)),
    contar(movs, where('tipo', '==', 'saida'), where('criadoEm', '>=', inicio)),
    contar(movs, where('tipo', '==', 'entrada'), where('criadoEm', '>=', inicio)),
  ]);

  return { totalItens, estoqueBaixo, saidasHoje, entradasHoje };
}
