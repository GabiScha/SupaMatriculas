import { esc } from "../js/utils/dom.js";
import { MATRICULA_LIMITES } from "../js/config/constants.js";

function slotPreenchido(m, podeCancelar, variante) {
  const nome = m.disciplina?.nome ?? "Disciplina";
  return `
    <li class="sm-slot sm-slot-cheio sm-slot-${variante}">
      <div class="sm-slot-info">
        <span class="sm-slot-codigo">${esc(m.disciplina?.codigo ?? "")}</span>
        <span class="sm-slot-nome">${esc(nome)}</span>
      </div>
      <button type="button" class="btn btn-sm sm-slot-cancelar" data-acao="cancelar"
        data-matricula-id="${esc(m.id)}" data-nome="${esc(nome)}" ${podeCancelar ? "" : "disabled"}
        aria-label="Cancelar matrícula em ${esc(nome)}">
        <i class="bi bi-x-lg" aria-hidden="true"></i><span class="d-none d-sm-inline ms-1">Cancelar</span>
      </button>
    </li>`;
}

function grupo({ titulo, tipo, maximo, matriculas, podeCancelar }) {
  const total = Math.max(maximo, matriculas.length);
  const itens = Array.from({ length: total }, (_, i) =>
    matriculas[i]
      ? slotPreenchido(matriculas[i], podeCancelar, tipo)
      : `<li class="sm-slot sm-slot-vazio"><i class="bi bi-plus-lg" aria-hidden="true"></i>Vaga livre</li>`,
  ).join("");

  return `
    <section class="sm-slot-grupo" aria-labelledby="grupo-${tipo}">
      <h3 id="grupo-${tipo}" class="sm-slot-titulo">
        ${esc(titulo)}<span class="sm-slot-contagem">${matriculas.length} de ${maximo}</span>
      </h3>
      <ul class="sm-slot-lista">${itens}</ul>
    </section>`;
}

/**
 * Grade do aluno: 4 vagas de 1ª opção + 2 de alternativa, preenchidas conforme ele se matricula.
 * @param {{ matriculas: Array<{id, tipoOpcao, disciplina}>, podeCancelar: boolean }} dados
 */
export function renderGradeSlots({ matriculas, podeCancelar }) {
  const por = (tipo) => matriculas.filter((m) => m.tipoOpcao === tipo);
  return (
    grupo({ titulo: "1ª opção", tipo: "obrigatoria", maximo: MATRICULA_LIMITES.MAX_OBRIGATORIAS, matriculas: por("obrigatoria"), podeCancelar }) +
    grupo({ titulo: "Alternativas", tipo: "optativa", maximo: MATRICULA_LIMITES.MAX_OPTATIVAS, matriculas: por("optativa"), podeCancelar })
  );
}
