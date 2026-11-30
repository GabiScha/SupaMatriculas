/** Formatação de datas, plural e busca (pt-BR). */

const fmtDataHora = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const fmtData = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

function dataValida(valor) {
  if (!valor) return null;
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatarDataHora(valor) {
  const d = dataValida(valor);
  return d ? fmtDataHora.format(d) : "—";
}

export function formatarData(valor) {
  const d = dataValida(valor);
  return d ? fmtData.format(d) : "—";
}

/** ISO -> "YYYY-MM-DDTHH:mm" (valor aceito por <input type="datetime-local">). */
export function paraInputDatetimeLocal(valor) {
  const d = dataValida(valor);
  if (!d) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export function plural(n, singular, pluralForma) {
  return `${n} ${n === 1 ? singular : pluralForma}`;
}

export function primeiroNome(nome = "") {
  return String(nome).trim().split(/\s+/)[0] || "";
}

/** Remove acentos e caixa para buscas tolerantes. */
export function normalizarBusca(texto = "") {
  return String(texto)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Aceita tanto o model PeriodoMatricula (camelCase) quanto a linha crua
 * do Supabase (snake_case), pois os controllers entregam os dois formatos.
 */
export function intervaloPeriodo(periodo) {
  return {
    inicio: periodo?.dataInicio ?? periodo?.data_inicio ?? null,
    fim: periodo?.dataFim ?? periodo?.data_fim ?? null,
  };
}
