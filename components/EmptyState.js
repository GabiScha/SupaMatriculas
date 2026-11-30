import { esc } from "../js/utils/dom.js";

/** Estado vazio com orientação do que fazer a seguir. `acaoHtml` deve vir já escapado. */
export function renderEmptyState({ icone = "inbox", titulo, descricao = "", acaoHtml = "" }) {
  return `
    <div class="sm-empty">
      <i class="bi bi-${esc(icone)}" aria-hidden="true"></i>
      <p class="sm-empty-titulo">${esc(titulo)}</p>
      ${descricao ? `<p class="sm-empty-desc">${esc(descricao)}</p>` : ""}
      ${acaoHtml}
    </div>`;
}
