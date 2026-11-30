import { esc } from "../js/utils/dom.js";
import { intervaloPeriodo } from "../js/utils/formatadores.js";
import { DISCIPLINA_REGRAS, STATUS_DISCIPLINA, STATUS_MATRICULA } from "../js/config/constants.js";

function badge(texto, variante, icone, titulo = "") {
  return `<span class="sm-badge sm-badge-${variante}"${titulo ? ` title="${esc(titulo)}"` : ""}><i class="bi bi-${icone}" aria-hidden="true"></i>${esc(texto)}</span>`;
}

const DISCIPLINA = {
  [STATUS_DISCIPLINA.ABERTA]: ["Aberta", "ok", "door-open", "Inscrições abertas"],
  [STATUS_DISCIPLINA.ENCERRADA]: ["Lotada", "bad", "people-fill", `Inscrições encerradas: ${DISCIPLINA_REGRAS.CAPACIDADE_MAXIMA} vagas preenchidas`],
  [STATUS_DISCIPLINA.ATIVA]: ["Confirmada", "brand", "patch-check-fill", "Turma confirmada"],
  [STATUS_DISCIPLINA.CANCELADA]: ["Cancelada", "neutral", "x-octagon-fill", `Turma cancelada: menos de ${DISCIPLINA_REGRAS.MINIMO_ALUNOS_ATIVA} alunos`],
};

export function badgeStatusDisciplina(status) {
  const [texto, variante, icone, titulo] = DISCIPLINA[status] ?? [status ?? "—", "neutral", "dash-circle", ""];
  return badge(texto, variante, icone, titulo);
}

export function badgeStatusMatricula(status) {
  return status === STATUS_MATRICULA.CANCELADO
    ? badge("Cancelada", "neutral", "x-circle")
    : badge("Matriculado", "ok", "check-circle-fill");
}

export function badgeTipoOpcao(tipoOpcao) {
  return tipoOpcao === "optativa"
    ? badge("Alternativa", "warn", "bookmark")
    : badge("1ª opção", "brand", "star-fill");
}

/**
 * Situação de um período, calculada do mesmo jeito que PeriodoMatricula.estaAberto().
 * Aceita o model (camelCase) ou a linha crua do banco (snake_case).
 */
export function situacaoPeriodo(periodo, agora = new Date()) {
  if (!periodo) return "ausente";
  const { inicio, fim } = intervaloPeriodo(periodo);
  const ini = new Date(inicio).getTime();
  const fi = new Date(fim).getTime();
  const t = agora.getTime();
  if (!periodo.ativo || Number.isNaN(ini) || Number.isNaN(fi)) return "inativo";
  if (t < ini) return "aguardando";
  if (t > fi) return "encerrado";
  return "aberto";
}

const PERIODO = {
  aberto: ["Matrículas abertas", "ok", "unlock-fill"],
  aguardando: ["Ainda não começou", "warn", "hourglass-split"],
  encerrado: ["Encerrado", "neutral", "lock-fill"],
  inativo: ["Desativado", "neutral", "pause-circle"],
  ausente: ["Sem período", "neutral", "dash-circle"],
};

export function badgeSituacaoPeriodo(situacao) {
  const [texto, variante, icone] = PERIODO[situacao] ?? PERIODO.ausente;
  return badge(texto, variante, icone);
}
