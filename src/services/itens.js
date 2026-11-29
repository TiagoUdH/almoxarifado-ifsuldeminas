import {
  collection,
  doc,
  addDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { docParaObjeto, ErroNegocio } from './doc';
import { estoqueBaixo } from '../utils/estoque';

// Itens ordenados por nome. Por padrão só os ativos.
export function observarItens(callback, onError, { incluirInativos = false } = {}) {
  const base = collection(db, 'itens');
  const q = incluirInativos
    ? query(base, orderBy('nomeLower'))
    : query(base, where('ativo', '==', true), orderBy('nomeLower'));
  return onSnapshot(q, snap => callback(snap.docs.map(docParaObjeto)), onError);
}

// callback recebe o item ou null se não existir.
export function observarItem(id, callback, onError) {
  return onSnapshot(
    doc(db, 'itens', id),
    snap => callback(snap.exists() ? docParaObjeto(snap) : null),
    onError
  );
}

// Somente admin (regras).
export async function criarItem({ nome, categoria, unidade, minimo, quantidade = 0 }) {
  const nomeLimpo = nome.trim();
  const ref = await addDoc(collection(db, 'itens'), {
    nome: nomeLimpo,
    nomeLower: nomeLimpo.toLowerCase(),
    categoria: categoria.trim(),
    unidade: unidade.trim(),
    quantidade,
    minimo,
    estoqueBaixo: estoqueBaixo(quantidade, minimo),
    ativo: true,
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });
  return ref.id;
}

// Somente admin. A quantidade nunca é editada aqui (só por movimentação).
// Transação para recalcular `estoqueBaixo` com a quantidade atual.
export function atualizarItem(id, { nome, categoria, unidade, minimo }) {
  const ref = doc(db, 'itens', id);
  return runTransaction(db, async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new ErroNegocio('Item não encontrado.');
    const nomeLimpo = nome.trim();
    tx.update(ref, {
      nome: nomeLimpo,
      nomeLower: nomeLimpo.toLowerCase(),
      categoria: categoria.trim(),
      unidade: unidade.trim(),
      minimo,
      estoqueBaixo: estoqueBaixo(snap.data().quantidade, minimo),
      atualizadoEm: serverTimestamp(),
    });
  });
}

// Itens não são apagados: desativar/reativar (somente admin).
export function definirItemAtivo(id, ativo) {
  return updateDoc(doc(db, 'itens', id), { ativo, atualizadoEm: serverTimestamp() });
}

// Categorias ordenadas por nome.
export function observarCategorias(callback, onError) {
  const q = query(collection(db, 'categorias'), orderBy('nome'));
  return onSnapshot(q, snap => callback(snap.docs.map(docParaObjeto)), onError);
}

// Somente admin.
export async function criarCategoria(nome) {
  const ref = await addDoc(collection(db, 'categorias'), { nome: nome.trim() });
  return ref.id;
}
