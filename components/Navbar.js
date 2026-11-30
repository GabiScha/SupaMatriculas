import { esc, definirCarregando } from "../js/utils/dom.js";
import { renderBrandMark } from "./BrandMark.js";

const ROTULO_PAPEL = {
  aluno: "Aluno",
  professor: "Professor",
  secretaria: "Secretaria",
};

/**
 * Cabeçalho com marca, dados do usuário logado e botão Sair.
 * @param {HTMLElement} container
 * @param {{ perfil: object, onLogout: () => Promise<void> }} opcoes
 */
export function renderNavbar(container, { perfil, onLogout }) {
  const nome = perfil?.nome || perfil?.email || "Usuário";
  const papel = ROTULO_PAPEL[perfil?.papel] ?? "";

  container.innerHTML = `
    <header class="sm-navbar">
      <div class="container-xl d-flex align-items-center justify-content-between gap-3">
        <span class="sm-brand">${renderBrandMark({ largura: 26 })}<span>SupaMatriculas</span></span>
        <div class="d-flex align-items-center gap-3">
          <div class="text-end d-none d-sm-block">
            <div class="sm-user-nome">${esc(nome)}</div>
            <div class="sm-user-papel">${esc(papel)}</div>
          </div>
          <span class="visually-hidden d-sm-none">Conectado como ${esc(nome)}, ${esc(papel)}</span>
          <span class="sm-avatar" aria-hidden="true">${esc(nome.trim().charAt(0).toUpperCase())}</span>
          <button type="button" class="btn btn-outline-light btn-sm" data-acao-navbar="logout">
            <i class="bi bi-box-arrow-right me-1" aria-hidden="true"></i>Sair
          </button>
        </div>
      </div>
    </header>`;

  const botao = container.querySelector('[data-acao-navbar="logout"]');
  botao.addEventListener("click", async () => {
    definirCarregando(botao, true, "Saindo…");
    try {
      await onLogout?.();
    } finally {
      definirCarregando(botao, false);
    }
  });
}
