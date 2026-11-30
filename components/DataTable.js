import { esc } from "../js/utils/dom.js";
import { renderEmptyState } from "./EmptyState.js";

/**
 * Tabela responsiva e acessível.
 * colunas: [{ titulo, chave?, render?(linha)=>html, classe?, cabecalhoDeLinha? }]
 * `render` deve devolver HTML já escapado; sem `render`, o valor de `chave` é escapado aqui.
 */
export function renderDataTable({ rotulo, colunas, linhas, vazio = {} }) {
  if (!linhas?.length) {
    return renderEmptyState({ icone: "inbox", titulo: "Nada por aqui ainda", ...vazio });
  }

  const cabecalho = colunas.map((c) => `<th scope="col" class="${esc(c.classe ?? "")}">${esc(c.titulo)}</th>`).join("");

  const corpo = linhas
    .map((linha) => {
      const celulas = colunas
        .map((c) => {
          const conteudo = c.render ? c.render(linha) : esc(linha[c.chave] ?? "—");
          return c.cabecalhoDeLinha
            ? `<th scope="row" class="${esc(c.classe ?? "")}">${conteudo}</th>`
            : `<td class="${esc(c.classe ?? "")}">${conteudo}</td>`;
        })
        .join("");
      return `<tr>${celulas}</tr>`;
    })
    .join("");

  return `
    <div class="table-responsive sm-table-wrap">
      <table class="table sm-table align-middle mb-0">
        <caption class="visually-hidden">${esc(rotulo)}</caption>
        <thead><tr>${cabecalho}</tr></thead>
        <tbody>${corpo}</tbody>
      </table>
    </div>`;
}
