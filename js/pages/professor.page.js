import { PAPEL_USUARIO } from "../config/constants.js";
import { CurriculumService } from "../services/curriculumService.js";
import { EnrollmentService } from "../services/enrollmentService.js";
import { ProfessorController } from "../controllers/professorController.js";
import { ProfessorView } from "../views/professorView.js";
import { renderizarErroDePagina } from "../../components/Feedback.js";
import { mensagemDeErro } from "../utils/erros.js";
import { iniciarPagina } from "./pageShell.js";

async function iniciar() {
  const sessao = await iniciarPagina({ papel: PAPEL_USUARIO.PROFESSOR });
  if (!sessao) return;

  const { perfil } = sessao;
  const raiz = document.getElementById("conteudo-principal");
  const curriculumService = new CurriculumService();

  const view = new ProfessorView({ raiz });
  const controller = new ProfessorController({
    curriculumService,
    enrollmentService: new EnrollmentService(),
    professorView: view,
  });

  try {
    // Período ativo (opcional): limita a lista aos alunos do semestre em curso.
    const periodo = await curriculumService.obterPeriodoAtivo().catch(() => null);
    view.definirPeriodo(periodo);
    view.vincularAcoes({
      selecionarDisciplina: (disciplinaId) => controller.carregarAlunosDaDisciplina(disciplinaId, periodo?.id ?? null),
    });

    const disciplinas = await controller.carregarDisciplinasProfessor(perfil.id);
    if (disciplinas.length) await view.selecionar(disciplinas[0].id);
  } catch (err) {
    renderizarErroDePagina(raiz, mensagemDeErro(err));
  }
}

iniciar();
