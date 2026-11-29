// Converte um DocumentSnapshot em objeto simples com `id`.
// 'estimate' evita `null` em serverTimestamp() de escritas locais ainda pendentes.
export function docParaObjeto(snap) {
  return { id: snap.id, ...snap.data({ serverTimestamps: 'estimate' }) };
}

// Remove chaves undefined e strings vazias (Firestore rejeita undefined).
export function limparCampos(obj) {
  const saida = {};
  for (const [chave, valor] of Object.entries(obj)) {
    if (valor === undefined || valor === null) continue;
    if (typeof valor === 'string') {
      const texto = valor.trim();
      if (texto) saida[chave] = texto;
    } else {
      saida[chave] = valor;
    }
  }
  return saida;
}

// Erro de regra de negócio, com mensagem pronta para exibir ao usuário.
export class ErroNegocio extends Error {
  constructor(mensagem) {
    super(mensagem);
    this.name = 'ErroNegocio';
  }
}

export function mensagemErro(erro) {
  if (erro instanceof ErroNegocio) return erro.message;
  if (erro?.code === 'permission-denied') return 'Você não tem permissão para realizar esta ação.';
  if (erro?.code === 'unavailable') return 'Sem conexão com o servidor. Tente novamente.';
  if (erro?.code === 'failed-precondition') return 'Consulta indisponível: faltam índices no Firestore (pnpm deploy:firestore).';
  return 'Não foi possível concluir a operação. Tente novamente.';
}
