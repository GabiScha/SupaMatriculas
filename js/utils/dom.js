/** Helpers de DOM compartilhados por componentes e views. */

const ENTIDADES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/** Escapa texto antes de interpolar em template strings HTML (evita XSS). */
export function esc(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (c) => ENTIDADES[c]);
}

export function qs(seletor, raiz = document) {
  return raiz.querySelector(seletor);
}

/** Delegação de eventos: executa handler quando o alvo casa com o seletor. */
export function delegar(raiz, evento, seletor, handler) {
  raiz.addEventListener(evento, (e) => {
    const alvo = e.target.closest(seletor);
    if (alvo && raiz.contains(alvo)) handler(e, alvo);
  });
}

/** Troca o rótulo do botão por um spinner enquanto uma operação está em andamento. */
export function definirCarregando(botao, carregando, texto = "Aguarde…") {
  if (!botao) return;
  if (carregando) {
    botao.dataset.rotuloOriginal = botao.innerHTML;
    botao.disabled = true;
    botao.innerHTML = `<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>${esc(texto)}`;
  } else {
    botao.disabled = false;
    if (botao.dataset.rotuloOriginal !== undefined) {
      botao.innerHTML = botao.dataset.rotuloOriginal;
      delete botao.dataset.rotuloOriginal;
    }
  }
}
