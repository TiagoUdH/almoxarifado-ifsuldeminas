import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  getAuth,
  initializeAuth,
  inMemoryPersistence,
  connectAuthEmulator,
} from 'firebase/auth';
import { initializeApp, getApps } from 'firebase/app';
import {
  doc,
  collection,
  onSnapshot,
  setDoc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { app, auth, db } from './firebase';
import { docParaObjeto } from './doc';

// Notifica mudanças no login do Firebase Auth; retorna a função que cancela.
export function observarAutenticacao(callback) {
  return onAuthStateChanged(auth, callback);
}

// Entra com e-mail e senha.
export function login(email, senha) {
  return signInWithEmailAndPassword(auth, email.trim(), senha);
}

// Encerra a sessão atual.
export function logout() {
  return signOut(auth);
}

// Reautentica com a senha atual e define a nova senha.
export async function alterarSenha(senhaAtual, novaSenha) {
  const usuario = auth.currentUser;
  if (!usuario?.email) throw new Error('Nenhum usuário autenticado.');
  const credencial = EmailAuthProvider.credential(usuario.email, senhaAtual);
  await reauthenticateWithCredential(usuario, credencial);
  await updatePassword(usuario, novaSenha);
}

// Perfil de users/{uid}; callback recebe o objeto ou null se não existir.
export function observarUsuario(uid, callback, onError) {
  return onSnapshot(
    doc(db, 'users', uid),
    snap => callback(snap.exists() ? docParaObjeto(snap) : null),
    onError
  );
}

// Somente admin (regras): lista todos os usuários.
export function observarUsuarios(callback, onError) {
  const q = query(collection(db, 'users'), orderBy('nome'));
  return onSnapshot(q, snap => callback(snap.docs.map(docParaObjeto)), onError);
}

// Auth de um app secundário, em memória, para criar contas sem encerrar a sessão do admin.
function authSecundario() {
  const existente = getApps().find(a => a.name === 'secundario');
  if (existente) return getAuth(existente);
  const secundario = initializeApp(app.options, 'secundario');
  const authSec = initializeAuth(secundario, { persistence: inMemoryPersistence });
  if (process.env.EXPO_PUBLIC_USE_EMULATOR === 'true') {
    const host = process.env.EXPO_PUBLIC_EMULATOR_HOST || 'localhost';
    connectAuthEmulator(authSec, `http://${host}:9099`, { disableWarnings: true });
  }
  return authSec;
}

// Somente admin. Cria a conta no Auth e grava o perfil em users/{uid}.
export async function criarUsuario({ email, senha, nome, matricula, cargo, campus, papel }) {
  const authSec = authSecundario();
  const cred = await createUserWithEmailAndPassword(authSec, email.trim(), senha);
  try {
    await setDoc(doc(db, 'users', cred.user.uid), {
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      matricula: (matricula || '').trim(),
      cargo: (cargo || '').trim(),
      campus: (campus || '').trim(),
      papel,
      ativo: true,
      criadoEm: serverTimestamp(),
    });
  } catch (erro) {
    // Evita conta órfã no Auth sem perfil.
    await deleteUser(cred.user).catch(() => {});
    throw erro;
  } finally {
    await signOut(authSec).catch(() => {});
  }
  return cred.user.uid;
}

// Somente admin: papel, ativo, nome, matricula, cargo, campus.
export function atualizarUsuario(uid, campos) {
  return updateDoc(doc(db, 'users', uid), campos);
}

// Traduz códigos de erro do Firebase Auth para mensagens em português.
export function mensagemErroAuth(erro) {
  switch (erro?.code) {
    case 'auth/invalid-email':
      return 'E-mail inválido.';
    case 'auth/user-disabled':
      return 'Usuário desativado.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Aguarde um pouco e tente novamente.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet.';
    case 'auth/weak-password':
      return 'A nova senha deve ter pelo menos 6 caracteres.';
    case 'auth/email-already-in-use':
      return 'Já existe um usuário com este e-mail.';
    case 'auth/requires-recent-login':
      return 'Faça login novamente para continuar.';
    default:
      return 'Não foi possível concluir a operação. Tente novamente.';
  }
}
