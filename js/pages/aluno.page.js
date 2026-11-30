import { PAPEL_USUARIO } from "../config/constants.js";
import { CurriculumService } from "../services/curriculumService.js";
import { EnrollmentService } from "../services/enrollmentService.js";
import { BillingService } from "../services/billingService.js";
import { StudentController } from "../controllers/studentController.js";
import { StudentView } from "../views/studentView.js";
import { renderizarErroDePagina } from "../../components/Feedback.js";
import { mensagemDeErro } from "../utils/erros.js";
import { iniciarPagina } from "./pageShell.js";

async function iniciar() {
  const sessao = await iniciarPagina({ papel: PAPEL_USUARIO.ALUNO });
  if (!sessao) return;

  const { perfil } = sessao;
  const raiz = document.getElementById("conteudo-principal");
  const billingService = new BillingService();

  const view = new StudentView({ raiz, perfil });
  const controller = new StudentController({
    curriculumService: new CurriculumService(),
    enrollmentService: new EnrollmentService(),
    billingService,
    studentView: view,
  });

  view.vincularAcoes({
    matricular: (disciplinaId, tipoOpcao) => controller.matricularEmDisciplina(perfil.id, disciplinaId, tipoOpcao),
    cancelar: (matriculaId) => controller.cancelarMatricula(perfil.id, matriculaId),
    notificar: () => controller.confirmarInscricaoSemestre(perfil.id, view.periodoId),
  });

  try {
    const estado = await controller.carregarPainelAluno(perfil.id);

    // Mostra se a cobrança do semestre já foi notificada (falha aqui não derruba o painel).
    if (estado.periodo) {
      try {
        const [ultima] = await billingService.consultarNotificacoesPorAluno(perfil.id, estado.periodo.id);
        view.definirNotificacao(ultima ?? null);
      } catch (err) {
        console.warn("Não foi possível consultar notificações de cobrança.", err);
      }
    }
  } catch (err) {
    renderizarErroDePagina(raiz, mensagemDeErro(err));
  }
}

iniciar();
