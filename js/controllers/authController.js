import { PAPEL_USUARIO } from "../config/constants.js";

export class AuthController {
  constructor({ authService, authView } = {}) {
    this.authService = authService;
    this.authView = authView;
  }

  resolverRotaPorPapel(papel) {
    switch (papel) {
      case PAPEL_USUARIO.ALUNO:
        return "./pages/aluno.html";
      case PAPEL_USUARIO.PROFESSOR:
        return "./pages/professor.html";
      case PAPEL_USUARIO.SECRETARIA:
        return "./pages/secretaria.html";
      default:
        return "./index.html";
    }
  }

  async inicializar() {
    const session = await this.authService.obterSessaoAtual();
    if (!session?.user) return null;

    const perfil = await this.authService.buscarPerfil(session.user.id);
    this.authView?.exibirUsuarioLogado?.(perfil);
    return perfil;
  }

  async realizarLogin(email, senha) {
    const resultado = await this.authService.login(email, senha);
    const destino = this.resolverRotaPorPapel(resultado.perfil?.papel);
    this.authView?.aoLogar?.(resultado, destino);
    return { ...resultado, destino };
  }

  async realizarLogout() {
    await this.authService.logout();
    this.authView?.aoDeslogar?.();
  }
}
