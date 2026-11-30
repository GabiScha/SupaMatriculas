import { esc } from "../js/utils/dom.js";

const ICONES = {
  success: "check-circle-fill",
  danger: "exclamation-octagon-fill",
  warning: "exclamation-triangle-fill",
  info: "info-circle-fill",
};

function obterPilha() {
  let pilha = document.getElementById("sm-toasts");
  if (!pilha) {
    pilha = document.createElement("div");
    pilha.id = "sm-toasts";
    pilha.className = "sm-toasts";
    pilha.setAttribute("aria-live", "polite");
    document.body.appendChild(pilha);
  }
  return pilha;
}

/** Aviso passageiro para o resultado de uma ação (sucesso ou erro). */
export function mostrarToast(mensagem, tipo = "success", { duracao } = {}) {
  const tempo = duracao ?? (tipo === "danger" ? 9000 : 5000);
  const el = document.createElement("div");
  el.className = `sm-toast sm-toast-${tipo}`;
  el.setAttribute("role", tipo === "danger" ? "alert" : "status");
  el.innerHTML = `
    <i class="bi bi-${ICONES[tipo] ?? ICONES.info}" aria-hidden="true"></i>
    <span class="sm-toast-texto">${esc(mensagem)}</span>
    <button type="button" class="btn-close" aria-label="Fechar aviso"></button>`;

  const remover = () => el.remove();
  el.querySelector(".btn-close").addEventListener("click", remover);
  obterPilha().appendChild(el);
  if (tempo > 0) setTimeout(remover, tempo);
  return el;
}

/** Alerta fixo dentro de uma região da página (erros de formulário, falhas de carga). */
export function renderizarAlerta(container, { tipo = "info", titulo = "", mensagem = "", acoesHtml = "" } = {}) {
  if (!container) return;
  container.innerHTML = `
    <div class="alert alert-${tipo} sm-alert" role="${tipo === "danger" ? "alert" : "status"}">
      <i class="bi bi-${ICONES[tipo] ?? ICONES.info}" aria-hidden="true"></i>
      <div>
        ${titulo ? `<strong class="d-block">${esc(titulo)}</strong>` : ""}
        <span>${esc(mensagem)}</span>
        ${acoesHtml}
      </div>
    </div>`;
}

export function limparAlerta(container) {
  if (container) container.innerHTML = "";
}

/** Estado de erro da página inteira, com botão para tentar de novo. */
export function renderizarErroDePagina(container, mensagem) {
  container.setAttribute("aria-busy", "false");
  renderizarAlerta(container, {
    tipo: "danger",
    titulo: "Não foi possível carregar esta página",
    mensagem,
    acoesHtml: `<div class="mt-2"><button type="button" class="btn btn-sm btn-outline-danger" data-recarregar>Tentar novamente</button></div>`,
  });
  container.querySelector("[data-recarregar]")?.addEventListener("click", () => window.location.reload());
}
