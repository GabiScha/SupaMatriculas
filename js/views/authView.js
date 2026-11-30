import { renderizarAlerta, limparAlerta } from "../../components/Feedback.js";
import { definirCarregando } from "../utils/dom.js";
import { mensagemDeErro } from "../utils/erros.js";

/**
 * View do login. Implementa a interface esperada pelo AuthController:
 *   aoLogar(resultado, destino) · exibirUsuarioLogado(perfil) · aoDeslogar()
 */
export class AuthView {
  constructor({ form }) {
    this.form = form;
    this.email = form.querySelector("#email");
    this.senha = form.querySelector("#senha");
    this.botao = form.querySelector('[type="submit"]');
    this.feedback = document.getElementById("login-feedback");
    this.ligarAlternarSenha();
  }

  /** Registra o handler do envio. O handler deve chamar controller.realizarLogin(). */
  aoSubmeter(handler) {
    this.form.addEventListener("submit", async (e) => {
      e.preventDefault();
      limparAlerta(this.feedback);

      if (!this.form.checkValidity()) {
        this.form.classList.add("was-validated");
        this.form.querySelector(":invalid")?.focus();
        return;
      }

      definirCarregando(this.botao, true, "Entrando…");
      try {
        await handler({ email: this.email.value.trim(), senha: this.senha.value });
        // Em caso de sucesso a página é redirecionada; o botão segue em "Entrando…".
      } catch (err) {
        this.exibirErro(err);
        this.senha.value = "";
        this.senha.focus();
        definirCarregando(this.botao, false);
      }
    });
  }

  exibirErro(err) {
    renderizarAlerta(this.feedback, {
      tipo: "danger",
      titulo: "Não foi possível entrar",
      mensagem: mensagemDeErro(err),
    });
  }

  ligarAlternarSenha() {
    const botao = document.getElementById("alternar-senha");
    if (!botao) return;
    botao.addEventListener("click", () => {
      const mostrar = this.senha.type === "password";
      this.senha.type = mostrar ? "text" : "password";
      botao.setAttribute("aria-pressed", String(mostrar));
      botao.setAttribute("aria-label", mostrar ? "Ocultar senha" : "Mostrar senha");
      botao.querySelector("i").className = `bi bi-${mostrar ? "eye-slash" : "eye"}`;
    });
  }

  // ---- Interface do AuthController ----
  aoLogar(_resultado, destino) {
    // "./index.html" é o destino de papel desconhecido: quem trata é o login.page.js.
    if (!destino.endsWith("index.html")) window.location.assign(destino);
  }

  exibirUsuarioLogado() {}

  aoDeslogar() {
    window.location.replace("./index.html");
  }
}
