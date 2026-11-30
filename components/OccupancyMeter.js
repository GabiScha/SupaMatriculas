import { DISCIPLINA_REGRAS } from "../js/config/constants.js";
import { plural } from "../js/utils/formatadores.js";

/**
 * Barra de ocupação da turma. O traço vertical marca o quórum mínimo.
 * O estado também é dito em texto, então não depende só de cor.
 */
export function renderOccupancyMeter({
  inscritos,
  capacidade = DISCIPLINA_REGRAS.CAPACIDADE_MAXIMA,
  minimo = DISCIPLINA_REGRAS.MINIMO_ALUNOS_ATIVA,
}) {
  if (typeof inscritos !== "number") return "";

  const pct = Math.min(100, Math.round((inscritos / capacidade) * 100));
  const pctMinimo = Math.min(100, (minimo / capacidade) * 100);
  const estado = inscritos >= capacidade ? "lotada" : inscritos < minimo ? "abaixo" : "ok";
  const livres = capacidade - inscritos;

  const texto = {
    lotada: "Turma lotada",
    abaixo: `Faltam ${minimo - inscritos} para o mínimo de ${minimo}`,
    ok: plural(livres, "vaga livre", "vagas livres"),
  }[estado];

  return `
    <div class="sm-meter sm-meter-${estado}">
      <div class="sm-meter-track" role="meter" aria-valuemin="0" aria-valuemax="${capacidade}" aria-valuenow="${inscritos}" aria-valuetext="${inscritos} de ${capacidade} vagas. ${texto}">
        <div class="sm-meter-fill" style="width:${pct}%"></div>
        <span class="sm-meter-quorum" style="left:${pctMinimo}%" title="Quórum mínimo: ${minimo} alunos"></span>
      </div>
      <div class="sm-meter-texto"><span class="sm-meter-contagem">${inscritos}/${capacidade}</span><span>${texto}</span></div>
    </div>`;
}
