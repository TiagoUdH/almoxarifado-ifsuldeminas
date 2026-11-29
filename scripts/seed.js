/* eslint-disable no-console */
/**
 * Seed do Firestore com os dados de exemplo que existiam como mocks nas telas
 * (categorias, 8 itens e 8 movimentações) e o usuário administrador.
 *
 * Uso:
 *   ADMIN_EMAIL=admin@muz.ifsuldeminas.edu.br ADMIN_PASSWORD='senha-forte' pnpm seed --yes
 *
 * Alvo:
 *   - Projeto real: defina GOOGLE_APPLICATION_CREDENTIALS com o caminho da chave de service account
 *     (nunca commitar essa chave) e o projeto vem de EXPO_PUBLIC_FIREBASE_PROJECT_ID (.env.local).
 *   - Emulador: defina FIRESTORE_EMULATOR_HOST=localhost:8080 e FIREBASE_AUTH_EMULATOR_HOST=localhost:9099.
 *
 * É idempotente: usa IDs fixos (seed-*) e pode ser executado mais de uma vez.
 * ADMIN_PASSWORD só é necessário se o usuário ainda não existir no Auth.
 */
let initializeApp, applicationDefault, getAuth, getFirestore, Timestamp;
try {
  // firebase-admin 12+ usa a API modular (o namespace `admin.*` não existe mais).
  ({ initializeApp, applicationDefault } = require('firebase-admin/app'));
  ({ getAuth } = require('firebase-admin/auth'));
  ({ getFirestore, Timestamp } = require('firebase-admin/firestore'));
} catch (erro) {
  console.error('Dependência ausente. Instale com: pnpm add -D firebase-admin');
  process.exit(1);
}

const projectId = process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT;
const usandoEmulador = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
const adminSenha = process.env.ADMIN_PASSWORD;
const confirmado = process.argv.includes('--yes');

if (!projectId) {
  console.error('Defina EXPO_PUBLIC_FIREBASE_PROJECT_ID (ex.: no .env.local) ou GCLOUD_PROJECT.');
  process.exit(1);
}
if (!adminEmail) {
  console.error('Defina ADMIN_EMAIL (e ADMIN_PASSWORD se o usuário ainda não existir).');
  process.exit(1);
}
if (!usandoEmulador && !process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Defina GOOGLE_APPLICATION_CREDENTIALS (chave de service account) ou use os emuladores.');
  process.exit(1);
}
if (!confirmado) {
  console.error(
    `Alvo: ${usandoEmulador ? 'EMULADOR' : 'PROJETO REAL'} "${projectId}". ` +
      'Reexecute com --yes para confirmar.'
  );
  process.exit(1);
}

initializeApp({
  projectId,
  ...(usandoEmulador ? {} : { credential: applicationDefault() }),
});
const db = getFirestore();
const auth = getAuth();

const ITENS = [
  { id: 'seed-item-1', nome: 'Papel A4', categoria: 'Papelaria', quantidade: 150, unidade: 'resmas', minimo: 20 },
  { id: 'seed-item-2', nome: 'Toner HP 83A', categoria: 'Informática', quantidade: 8, unidade: 'unidades', minimo: 5 },
  { id: 'seed-item-3', nome: 'Caneta Esferográfica Azul', categoria: 'Papelaria', quantidade: 200, unidade: 'unidades', minimo: 50 },
  { id: 'seed-item-4', nome: 'Grampeador', categoria: 'Papelaria', quantidade: 3, unidade: 'unidades', minimo: 5 },
  { id: 'seed-item-5', nome: 'Cabo de Rede Cat5e', categoria: 'Informática', quantidade: 50, unidade: 'metros', minimo: 20 },
  { id: 'seed-item-6', nome: 'Lâmpada LED 9W', categoria: 'Elétrica', quantidade: 12, unidade: 'unidades', minimo: 10 },
  { id: 'seed-item-7', nome: 'Álcool 70%', categoria: 'Limpeza', quantidade: 25, unidade: 'litros', minimo: 10 },
  { id: 'seed-item-8', nome: 'Café 500g', categoria: 'Copa', quantidade: 15, unidade: 'pacotes', minimo: 5 },
];

// Movimentações históricas de exemplo (não alteram os saldos acima).
const MOVIMENTACOES = [
  { id: 1, tipo: 'saida', itemId: 'seed-item-1', quantidade: 10, responsavel: 'João Silva', setor: 'Administrativo', data: '31/08/2026 10:30' },
  { id: 2, tipo: 'entrada', itemId: 'seed-item-2', quantidade: 5, responsavel: 'Maria Santos', setor: 'TI', data: '31/08/2026 08:15' },
  { id: 3, tipo: 'saida', itemId: 'seed-item-3', quantidade: 50, responsavel: 'Pedro Costa', setor: 'RH', data: '30/08/2026 16:45' },
  { id: 4, tipo: 'entrada', itemId: 'seed-item-5', quantidade: 100, responsavel: 'Ana Oliveira', setor: 'TI', data: '30/08/2026 14:20' },
  { id: 5, tipo: 'saida', itemId: 'seed-item-7', quantidade: 5, responsavel: 'Carlos Lima', setor: 'Limpeza', data: '30/08/2026 11:00' },
  { id: 6, tipo: 'entrada', itemId: 'seed-item-6', quantidade: 20, responsavel: 'José Alves', setor: 'Manutenção', data: '29/08/2026 15:30' },
  { id: 7, tipo: 'saida', itemId: 'seed-item-8', quantidade: 3, responsavel: 'Lucia Ferreira', setor: 'Copa', data: '29/08/2026 09:45' },
  { id: 8, tipo: 'entrada', itemId: 'seed-item-4', quantidade: 10, responsavel: 'Roberto Dias', setor: 'Papelaria', data: '28/08/2026 13:15' },
];

function paraData(texto) {
  const [dia, hora] = texto.split(' ');
  const [dd, mm, aaaa] = dia.split('/').map(Number);
  const [h, min] = hora.split(':').map(Number);
  return Timestamp.fromDate(new Date(aaaa, mm - 1, dd, h, min));
}

const slug = nome =>
  nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

async function garantirAdmin() {
  let usuario;
  try {
    usuario = await auth.getUserByEmail(adminEmail);
    console.log(`Usuário já existe no Auth: ${usuario.uid}`);
  } catch (erro) {
    if (erro.code !== 'auth/user-not-found') throw erro;
    if (!adminSenha) throw new Error('Usuário não existe no Auth: defina ADMIN_PASSWORD para criá-lo.');
    usuario = await auth.createUser({ email: adminEmail, password: adminSenha, displayName: 'Administrador do Sistema' });
    console.log(`Usuário criado no Auth: ${usuario.uid}`);
  }

  await db.doc(`users/${usuario.uid}`).set(
    {
      nome: 'Administrador do Sistema',
      email: adminEmail,
      matricula: '123456',
      cargo: 'Administrador',
      campus: 'Muz',
      papel: 'admin',
      ativo: true,
      criadoEm: Timestamp.now(),
    },
    { merge: true }
  );
  console.log('Perfil admin gravado em users/.');
  return usuario;
}

async function main() {
  const adminUser = await garantirAdmin();
  const lote = db.batch();
  const agora = Timestamp.now();

  for (const categoria of [...new Set(ITENS.map(i => i.categoria))]) {
    lote.set(db.doc(`categorias/${slug(categoria)}`), { nome: categoria });
  }

  const porId = {};
  for (const { id, ...item } of ITENS) {
    porId[id] = item;
    lote.set(db.doc(`itens/${id}`), {
      ...item,
      nomeLower: item.nome.toLowerCase(),
      estoqueBaixo: item.quantidade <= item.minimo,
      ativo: true,
      criadoEm: agora,
      atualizadoEm: agora,
    });
  }

  for (const mov of MOVIMENTACOES) {
    const item = porId[mov.itemId];
    const dados = {
      tipo: mov.tipo,
      itemId: mov.itemId,
      itemNome: item.nome,
      quantidade: mov.quantidade,
      unidade: item.unidade,
      responsavelUid: adminUser.uid,
      responsavelNome: 'Administrador do Sistema',
      setor: mov.setor,
      dataMovimento: paraData(mov.data),
      criadoEm: paraData(mov.data),
    };
    if (mov.tipo === 'saida') dados.solicitante = mov.responsavel;
    else dados.observacoes = `Recebido por ${mov.responsavel}`;
    lote.set(db.doc(`movimentacoes/seed-mov-${mov.id}`), dados);
  }

  await lote.commit();
  console.log(`Seed concluído: ${ITENS.length} itens, ${MOVIMENTACOES.length} movimentações.`);
}

main().catch(erro => {
  console.error('Falha no seed:', erro.message);
  process.exit(1);
});
