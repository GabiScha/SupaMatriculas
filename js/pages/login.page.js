import { AuthService } from "../services/authService.js";
import { AuthController } from "../controllers/authController.js";
import { AuthView } from "../views/authView.js";
import { renderBrandMark } from "../../components/BrandMark.js";

const authService = new AuthService();
const view = new AuthView({ form: document.getElementById("form-login") });
const controller = new AuthController({ authService, authView: view });

// Marca do sistema (mesmo componente usado na navbar das páginas internas).
document.querySelectorAll("[data-marca]").forEach((el) => {
  el.innerHTML = renderBrandMark({ largura: Number(el.dataset.marca) || 24, classe: el.dataset.classe || "sm-brand-mark" });
});

// Quem já está logado vai direto para o próprio painel.
(async () => {
  try {
    const perfil = await controller.inicializar();
    if (!perfil) return;
    const destino = controller.resolverRotaPorPapel(perfil.papel);
    if (!destino.endsWith("index.html")) window.location.replace(destino);
  } catch {
    /* sem sessão válida: segue para o formulário */
  }
})();

view.aoSubmeter(async ({ email, senha }) => {
  const resultado = await controller.realizarLogin(email, senha);
  if (resultado.destino.endsWith("index.html")) {
    await authService.logout();
    throw new Error("Seu perfil não tem um papel válido (aluno, professor ou secretaria). Procure a secretaria.");
  }
});
