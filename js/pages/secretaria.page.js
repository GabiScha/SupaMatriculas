import { PAPEL_USUARIO } from "../config/constants.js";
import { CurriculumService } from "../services/curriculumService.js";
import { EnrollmentService } from "../services/enrollmentService.js";
import { SecretaryController } from "../controllers/secretaryController.js";
import { SecretaryView } from "../views/secretaryView.js";
import { renderizarErroDePagina } from "../../components/Feedback.js";
import { mensagemDeErro } from "../utils/erros.js";
import { iniciarPagina } from "./pageShell.js";

async function iniciar() {
  const sessao = await iniciarPagina({ papel: PAPEL_USUARIO.SECRETARIA });
  if (!sessao) return;

  const raiz = document.getElementById("conteudo-principal");
  const view = new SecretaryView({ raiz });
  const controller = new SecretaryController({
    curriculumService: new CurriculumService(),
    enrollmentService: new EnrollmentService(),
    secretaryView: view,
  });

  view.vincularAcoes({
    cadastrarCurso: (dados) => controller.cadastrarCurso(dados),
    cadastrarDisciplina: (dados) => controller.cadastrarDisciplina(dados),
    salvarPeriodo: (dados) => controller.salvarPeriodoMatricula(dados),
    consolidar: (periodoId) => controller.consolidarTurmasAoFimDoPeriodo(periodoId),
    carregarOcupacao: (periodoId) => controller.obterOcupacaoPorDisciplina(periodoId), // método novo
  });

  try {
    await controller.carregarPainelSecretaria();
  } catch (err) {
    renderizarErroDePagina(raiz, mensagemDeErro(err));
  }
}

iniciar();
