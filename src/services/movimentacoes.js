import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  orderBy,
  limit,
  runTransaction,
  writeBatch,
  getDocs,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { docParaObjeto, limparCampos, ErroNegocio } from './doc';
import { estoqueBaixo } from '../utils/estoque';

/**
 * Registra entrada/saída de forma atômica: atualiza o saldo do item, cria a movimentação
 * (imutável) e, se o item cruzou o estoque mínimo, cria um alerta.
 * As Security Rules exigem que `ultimaMovimentacaoId` do item aponte para a movimentação
 * criada nesta mesma transação e que `criadoEm`/`atualizadoEm` sejam serverTimestamp().
 *
 * @param {object} p
 * @param {'entrada'|'saida'} p.tipo
 * @param {string} p.itemId
 * @param {number} p.quantidade  > 0
 * @param {{uid: string, nome: string}} p.usuario  quem registra (responsável)
 * @param {Date} [p.dataMovimento]  padrão: agora
 * Campos opcionais: setor, fornecedor, notaFiscal, finalidade, observacoes, solicitante.
 */
export async function registrarMovimentacao({
  tipo,
  itemId,
  quantidade,
  usuario,
  dataMovimento = new Date(),
  setor,
  fornecedor,
  notaFiscal,
  finalidade,
  observacoes,
  solicitante,
}) {
  if (tipo !== 'entrada' && tipo !== 'saida') throw new ErroNegocio('Tipo de movimentação inválido.');
  if (!itemId) throw new ErroNegocio('Selecione um item.');
  if (!Number.isFinite(quantidade) || quantidade <= 0) {
    throw new ErroNegocio('Informe uma quantidade maior que zero.');
  }

  const itemRef = doc(db, 'itens', itemId);
  const movRef = doc(collection(db, 'movimentacoes'));

  await runTransaction(db, async tx => {
    const snap = await tx.get(itemRef);
    if (!snap.exists() || snap.data().ativo === false) {
      throw new ErroNegocio('Item não encontrado ou desativado.');
    }
    const item = snap.data();

    const novaQuantidade = tipo === 'entrada' ? item.quantidade + quantidade : item.quantidade - quantidade;
    if (novaQuantidade < 0) {
      throw new ErroNegocio(
        `Saldo insuficiente: disponível ${item.quantidade} ${item.unidade}.`
      );
    }
    const baixo = estoqueBaixo(novaQuantidade, item.minimo);

    tx.update(itemRef, {
      quantidade: novaQuantidade,
      estoqueBaixo: baixo,
      atualizadoEm: serverTimestamp(),
      ultimaMovimentacaoId: movRef.id,
    });

    tx.set(movRef, {
      tipo,
      itemId,
      itemNome: item.nome,
      quantidade,
      unidade: item.unidade,
      responsavelUid: usuario.uid,
      responsavelNome: usuario.nome,
      dataMovimento: Timestamp.fromDate(dataMovimento),
      criadoEm: serverTimestamp(),
      ...limparCampos({ setor, fornecedor, notaFiscal, finalidade, observacoes, solicitante }),
    });

    // Alerta só quando o item acabou de cruzar o mínimo.
    if (baixo && !item.estoqueBaixo) {
      tx.set(doc(collection(db, 'alertas')), {
        itemId,
        itemNome: item.nome,
        quantidade: novaQuantidade,
        minimo: item.minimo,
        criadoEm: serverTimestamp(),
        lidoPor: [],
      });
    }
  });

  return movRef.id;
}

/**
 * Movimentações mais recentes primeiro.
 * @param {{tipo?: 'todos'|'entrada'|'saida', itemId?: string, limite?: number}} filtros
 */
export function observarMovimentacoes(callback, onError, { tipo = 'todos', itemId, limite = 100 } = {}) {
  const restricoes = [];
  if (itemId) restricoes.push(where('itemId', '==', itemId));
  else if (tipo !== 'todos') restricoes.push(where('tipo', '==', tipo));
  const q = query(
    collection(db, 'movimentacoes'),
    ...restricoes,
    orderBy('criadoEm', 'desc'),
    limit(limite)
  );
  return onSnapshot(q, snap => callback(snap.docs.map(docParaObjeto)), onError);
}

/**
 * Entrada de um item que ainda não existe (somente admin, pelas Rules): cria o item já com o saldo
 * da entrada e a movimentação, no mesmo batch. Se o saldo ficar <= mínimo, também cria o alerta.
 */
export async function registrarEntradaNovoItem({
  nome,
  categoria,
  unidade,
  minimo = 0,
  quantidade,
  usuario,
  dataMovimento = new Date(),
  fornecedor,
  notaFiscal,
  observacoes,
}) {
  const nomeLimpo = (nome || '').trim();
  if (!nomeLimpo) throw new ErroNegocio('Informe o nome do item.');
  if (!(categoria || '').trim() || !(unidade || '').trim()) {
    throw new ErroNegocio('Informe categoria e unidade do novo item.');
  }
  if (!Number.isFinite(minimo) || minimo < 0) throw new ErroNegocio('Informe um estoque mínimo válido.');
  if (!Number.isFinite(quantidade) || quantidade <= 0) {
    throw new ErroNegocio('Informe uma quantidade maior que zero.');
  }

  // Evita duplicar: o nome já existe (ativo ou não)?
  const existentes = await getDocs(
    query(collection(db, 'itens'), where('nomeLower', '==', nomeLimpo.toLowerCase()), limit(1))
  );
  if (!existentes.empty) {
    const inativo = existentes.docs[0].data().ativo === false;
    throw new ErroNegocio(
      inativo
        ? 'Já existe um item desativado com esse nome. Reative-o em Itens > Editar Item.'
        : 'Já existe um item com esse nome. Selecione-o na lista.'
    );
  }

  const itemRef = doc(collection(db, 'itens'));
  const movRef = doc(collection(db, 'movimentacoes'));
  const baixo = estoqueBaixo(quantidade, minimo);
  const unidadeLimpa = unidade.trim();

  const lote = writeBatch(db);
  lote.set(itemRef, {
    nome: nomeLimpo,
    nomeLower: nomeLimpo.toLowerCase(),
    categoria: categoria.trim(),
    unidade: unidadeLimpa,
    quantidade,
    minimo,
    estoqueBaixo: baixo,
    ativo: true,
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
    ultimaMovimentacaoId: movRef.id,
  });
  lote.set(movRef, {
    tipo: 'entrada',
    itemId: itemRef.id,
    itemNome: nomeLimpo,
    quantidade,
    unidade: unidadeLimpa,
    responsavelUid: usuario.uid,
    responsavelNome: usuario.nome,
    dataMovimento: Timestamp.fromDate(dataMovimento),
    criadoEm: serverTimestamp(),
    ...limparCampos({ fornecedor, notaFiscal, observacoes }),
  });
  if (baixo) {
    lote.set(doc(collection(db, 'alertas')), {
      itemId: itemRef.id,
      itemNome: nomeLimpo,
      quantidade,
      minimo,
      criadoEm: serverTimestamp(),
      lidoPor: [],
    });
  }
  await lote.commit();

  return { itemId: itemRef.id, movimentacaoId: movRef.id };
}

// Uma movimentação; callback recebe o objeto ou null se não existir.
export function observarMovimentacao(id, callback, onError) {
  return onSnapshot(
    doc(db, 'movimentacoes', id),
    snap => callback(snap.exists() ? docParaObjeto(snap) : null),
    onError
  );
}
