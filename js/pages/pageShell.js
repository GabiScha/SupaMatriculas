import { AuthService } from "../services/authService.js";
import { AuthController } from "../controllers/authController.js";
import { PAPEL_USUARIO } from "../config/constants.js";
import { renderNavbar } from "../../components/Navbar.js";
import { mostrarToast } from "../../components/Feedback.js";
import { mensagemDeErro } from "../utils/erros.js";

// Rotas relativas a /pages/*.html (o AuthController devolve rotas relativas ao index.html).
const ROTAS_DAS_PAGINAS = {
  [PAPEL_USUARIO.ALUNO]: "./aluno.html",
  [PAPEL_USUARIO.PROFESSOR]: "./professor.html",
  [PAPEL_USUARIO.SECRETARIA]: "./secretaria.html",
};
const LOGIN = "../index.html";

/**
 * Cabeçalho comum das páginas internas:
 *  1. exige sessão válida e o papel correto (senão redireciona);
 *  2. desenha a navbar com o usuário logado e o botão Sair;
 *  3. devolve { perfil, authService } para a página montar seu controller.
 * Devolve null quando redirecionou (a página deve parar).
 */
export async function iniciarPagina({ papel }) {
  const authService = new AuthService();
  const authController = new AuthController({
    authService,
    authView: { aoDeslogar: () => window.location.replace(LOGIN) },
  });

  // Evita mostrar painel antigo ao voltar pelo histórico depois do logout.
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) window.location.reload();
  });

  let perfil = null;
  try {
    perfil = await authController.inicializar();
  } catch (err) {
    console.error(err);
  }

  if (!perfil) {
    window.location.replace(LOGIN);
    return null;
  }
  if (perfil.papel !== papel) {
    window.location.replace(ROTAS_DAS_PAGINAS[perfil.papel] ?? LOGIN);
    return null;
  }

  renderNavbar(document.getElementById("navbar"), {
    perfil,
    onLogout: async () => {
      try {
        await authController.realizarLogout();
      } catch (err) {
        mostrarToast(mensagemDeErro(err), "danger");
      }
    },
  });

  return { perfil, authService };
}
