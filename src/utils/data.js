// Completa com zero à esquerda até 2 dígitos.
const pad = n => String(n).padStart(2, '0');

// Aceita Date ou Timestamp do Firestore.
export function paraDate(valor) {
  if (!valor) return null;
  if (typeof valor.toDate === 'function') return valor.toDate();
  return valor instanceof Date ? valor : new Date(valor);
}

// 'DD/MM/AAAA' -> Date (meio-dia local, evita virar o dia por fuso). null se inválida.
export function parseDataBR(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((texto || '').trim());
  if (!m) return null;
  const [, dd, mm, aaaa] = m.map(Number);
  const data = new Date(aaaa, mm - 1, dd, 12, 0, 0);
  const valida = data.getFullYear() === aaaa && data.getMonth() === mm - 1 && data.getDate() === dd;
  return valida ? data : null;
}

// Formata como DD/MM/AAAA.
export function formatarDataBR(valor) {
  const d = paraDate(valor);
  if (!d) return '';
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

// Formata como HH:MM.
export function formatarHora(valor) {
  const d = paraDate(valor);
  if (!d) return '';
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// '31/08/2026 10:30'
export function formatarDataHora(valor) {
  const d = paraDate(valor);
  if (!d) return '';
  return `${formatarDataBR(d)} ${formatarHora(d)}`;
}

// Retorna o início (00:00) do dia informado; o padrão é hoje.
export function inicioDoDia(base = new Date()) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0);
}

// 'Hoje, 10:30' | 'Ontem, 16:45' | '28/08/2026'
export function formatarRelativa(valor) {
  const d = paraDate(valor);
  if (!d) return '';
  const hoje = inicioDoDia();
  const dia = inicioDoDia(d);
  const diffDias = Math.round((hoje - dia) / 86400000);
  if (diffDias === 0) return `Hoje, ${formatarHora(d)}`;
  if (diffDias === 1) return `Ontem, ${formatarHora(d)}`;
  return formatarDataBR(d);
}

// '1,5' ou '1.5' -> 1.5 ; NaN se inválido
export function parseNumero(texto) {
  return Number(String(texto ?? '').trim().replace(',', '.'));
}
