// Indica estoque baixo quando a quantidade é menor ou igual ao mínimo.
export function estoqueBaixo(quantidade, minimo) {
  return quantidade <= minimo;
}

// Define cor e texto do status: baixo, atenção (até o dobro do mínimo) ou normal.
// Com `short`, o texto de estoque baixo é abreviado.
export function getStatusEstoque(quantidade, minimo, short = false) {
  if (estoqueBaixo(quantidade, minimo)) return { cor: '#ff4444', texto: short ? 'Baixo' : 'Estoque Baixo' };
  if (quantidade <= minimo * 2) return { cor: '#ffaa00', texto: 'Atenção' };
  return { cor: '#00C851', texto: 'Normal' };
}
