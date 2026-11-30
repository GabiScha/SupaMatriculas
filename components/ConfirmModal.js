import { esc } from "../js/utils/dom.js";

let contador = 0;

/**
 * Modal de confirmação (Bootstrap). Resolve true se o usuário confirmar.
 * Se o JS do Bootstrap não carregar, cai para window.confirm.
 */
export function confirmar({ titulo, mensagem, rotuloConfirmar = "Confirmar", variante = "primary" }) {
  const Modal = window.bootstrap?.Modal;
  if (!Modal) return Promise.resolve(window.confirm(`${titulo}\n\n${mensagem}`));

  return new Promise((resolve) => {
    const id = `sm-confirm-${++contador}`;
    const el = document.createElement("div");
    el.className = "modal fade";
    el.tabIndex = -1;
    el.setAttribute("aria-labelledby", `${id}-titulo`);
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content sm-modal">
          <div class="modal-header">
            <h2 class="modal-title h5" id="${id}-titulo">${esc(titulo)}</h2>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
          </div>
          <div class="modal-body"><p class="mb-0">${esc(mensagem)}</p></div>
          <div class="modal-footer">
            <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Voltar</button>
            <button type="button" class="btn btn-${esc(variante)}" data-confirmar>${esc(rotuloConfirmar)}</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(el);

    const modal = new Modal(el);
    let confirmado = false;
    el.querySelector("[data-confirmar]").addEventListener("click", () => {
      confirmado = true;
      modal.hide();
    });
    el.addEventListener("hidden.bs.modal", () => {
      modal.dispose();
      el.remove();
      resolve(confirmado);
    });
    modal.show();
  });
}
