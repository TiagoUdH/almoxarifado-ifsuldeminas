// 'Maria dos Santos' -> 'MS' ; ignora conectivos como "de", "dos".
export function iniciais(nome) {
  const partes = (nome || '')
    .trim()
    .split(/\s+/)
    .filter(p => p && !/^(d[aeo]s?|e)$/i.test(p));
  if (partes.length === 0) return '?';
  const primeira = partes[0][0];
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

// Nome exibido de cada papel de acesso.
export const ROTULO_PAPEL = { admin: 'Administrador', almoxarife: 'Almoxarife' };
