import { collection, query, where, getCountFromServer, Timestamp } from 'firebase/firestore';
import { db } from './firebase';
import { inicioDoDia } from '../utils/data';

// Conta os documentos que atendem às restrições, sem baixá-los.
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

  // allSettled: se uma contagem falhar (ex.: índice ausente), as outras continuam aparecendo.
  const resultados = await Promise.allSettled([
    contar(itens, where('ativo', '==', true)),
    contar(itens, where('ativo', '==', true), where('estoqueBaixo', '==', true)),
    contar(movs, where('tipo', '==', 'saida'), where('criadoEm', '>=', inicio)),
    contar(movs, where('tipo', '==', 'entrada'), where('criadoEm', '>=', inicio)),
  ]);
  const [totalItens, estoqueBaixo, saidasHoje, entradasHoje] = resultados.map(r =>
    r.status === 'fulfilled' ? r.value : null
  );
  const falhou = resultados.find(r => r.status === 'rejected');

  return { totalItens, estoqueBaixo, saidasHoje, entradasHoje, erro: falhou ? falhou.reason : null };
}
