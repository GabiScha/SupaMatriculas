import { esc } from "../js/utils/dom.js";
import { DISCIPLINA_REGRAS, MATRICULA_LIMITES, STATUS_DISCIPLINA } from "../js/config/constants.js";
import { badgeStatusDisciplina, badgeTipoOpcao } from "./StatusBadge.js";
import { renderOccupancyMeter } from "./OccupancyMeter.js";

function situacao(icone, texto, variante = "neutra") {
  return `<p class="sm-disc-situacao sm-disc-situacao-${variante}"><i class="bi bi-${icone}" aria-hidden="true"></i>${texto}</p>`;
}

/**
 * Linha do catálogo de disciplinas do aluno.
 * Os botões refletem as regras (limites, período, lotação), mas quem decide é o StudentController.
 *
 * @param {object} d  disciplina crua do Supabase (snake_case + courses/profiles)
 * @param {{ inscritos?: number, matriculaAtiva?: object|null, periodoAberto: boolean,
 *           vagasLivres: {obrigatoria: boolean, optativa: boolean} }} ctx
 */
export function renderDisciplinaItem(d, { inscritos, matriculaAtiva = null, periodoAberto, vagasLivres }) {
  const capacidade = d.capacidade_maxima ?? DISCIPLINA_REGRAS.CAPACIDADE_MAXIMA;
  const minimo = d.minimo_alunos ?? DISCIPLINA_REGRAS.MINIMO_ALUNOS_ATIVA;
  const cancelada = d.status === STATUS_DISCIPLINA.CANCELADA;
  const lotada = d.status === STATUS_DISCIPLINA.ENCERRADA || (typeof inscritos === "number" && inscritos >= capacidade);

  const curso = d.courses ? `${d.courses.nome}, ${d.courses.creditos} créditos` : "";
  const professor = d.profiles?.nome ?? "Professor a definir";

  let acoes;
  if (matriculaAtiva) {
    acoes = situacao("check-circle-fill", `Você está matriculado ${badgeTipoOpcao(matriculaAtiva.tipoOpcao)}`, "ok");
  } else if (cancelada) {
    acoes = situacao("x-octagon", "Turma cancelada. Não aceita novas matrículas.");
  } else if (lotada) {
    acoes = situacao("people", "Turma lotada. Se alguém cancelar, a vaga reabre.");
  } else if (!periodoAberto) {
    acoes = situacao("lock", "Matrículas fechadas no momento.");
  } else {
    const nome = esc(d.nome);
    const dicas = [];
    if (!vagasLivres.obrigatoria) dicas.push(`Você já usou as ${MATRICULA_LIMITES.MAX_OBRIGATORIAS} vagas de 1ª opção.`);
    if (!vagasLivres.optativa) dicas.push(`Você já usou as ${MATRICULA_LIMITES.MAX_OPTATIVAS} vagas de alternativa.`);
    acoes = `
      <div class="sm-disc-botoes">
        <button type="button" class="btn btn-primary btn-sm" data-acao="matricular" data-disciplina-id="${esc(d.id)}" data-tipo="obrigatoria"
          ${vagasLivres.obrigatoria ? "" : "disabled"} aria-label="Matricular como 1ª opção em ${nome}">Matricular como 1ª opção</button>
        <button type="button" class="btn btn-outline-primary btn-sm" data-acao="matricular" data-disciplina-id="${esc(d.id)}" data-tipo="optativa"
          ${vagasLivres.optativa ? "" : "disabled"} aria-label="Matricular como alternativa em ${nome}">Matricular como alternativa</button>
      </div>
      ${dicas.map((t) => `<p class="sm-disc-dica">${esc(t)}</p>`).join("")}`;
  }

  return `
    <article class="sm-disc ${matriculaAtiva ? "sm-disc-matriculada" : ""} ${cancelada ? "sm-disc-cancelada" : ""}">
      <div class="sm-disc-principal">
        <span class="sm-disc-codigo">${esc(d.codigo)}</span>
        <h3 class="sm-disc-nome">${esc(d.nome)}</h3>
        ${curso ? `<p class="sm-disc-meta">${esc(curso)}</p>` : ""}
        <p class="sm-disc-meta">${esc(professor)}</p>
      </div>
      <div class="sm-disc-ocupacao">
        ${badgeStatusDisciplina(d.status)}
        ${renderOccupancyMeter({ inscritos, capacidade, minimo })}
      </div>
      <div class="sm-disc-acoes">${acoes}</div>
    </article>`;
}
