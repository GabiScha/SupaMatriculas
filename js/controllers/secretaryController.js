import { Disciplina } from "../models/Disciplina.js";

export class SecretaryController {
  constructor({ curriculumService, enrollmentService, secretaryView } = {}) {
    this.curriculumService = curriculumService;
    this.enrollmentService = enrollmentService;
    this.secretaryView = secretaryView;
  }

  async carregarPainelSecretaria() {
    const [cursos, disciplinas, periodos] = await Promise.all([
      this.curriculumService.listarCursos(),
      this.curriculumService.listarDisciplinas(),
      this.curriculumService.listarPeriodos(),
    ]);

    const estado = { cursos, disciplinas, periodos };
    this.secretaryView?.renderizarPainel?.(estado);
    return estado;
  }

  async cadastrarCurso(dadosCurso) {
    const curso = await this.curriculumService.criarCurso(dadosCurso);
    await this.carregarPainelSecretaria();
    return curso;
  }

  async cadastrarDisciplina(dadosDisciplina) {
    const disciplina =
      await this.curriculumService.criarDisciplina(dadosDisciplina);
    await this.carregarPainelSecretaria();
    return disciplina;
  }

  async salvarPeriodoMatricula(dadosPeriodo) {
    const periodo =
      await this.curriculumService.salvarPeriodoMatricula(dadosPeriodo);
    await this.carregarPainelSecretaria();
    return periodo;
  }

  // NOVO: { [disciplinaId]: inscritos } de um período, sem alterar nada no banco.
  async obterOcupacaoPorDisciplina(periodoId) {
    const disciplinas = await this.curriculumService.listarDisciplinas();
    const pares = await Promise.all(
      disciplinas.map(async (d) => [
        d.id,
        await this.enrollmentService.contarInscritosDisciplina(d.id, periodoId),
      ]),
    );
    return Object.fromEntries(pares);
  }

  async consolidarTurmasAoFimDoPeriodo(periodoId) {
    const disciplinasRaw = await this.curriculumService.listarDisciplinas();
    const resultados = [];

    for (const discRaw of disciplinasRaw) {
      const model = new Disciplina({
        id: discRaw.id,
        cursoId: discRaw.course_id,
        professorId: discRaw.professor_id,
        codigo: discRaw.codigo,
        nome: discRaw.nome,
        capacidadeMaxima: discRaw.capacidade_maxima,
        minimoAlunos: discRaw.minimo_alunos,
        status: discRaw.status,
      });

      const total = await this.enrollmentService.contarInscritosDisciplina(
        discRaw.id,
        periodoId,
      );
      const novoStatus = model.avaliarStatusFinal(total);
      await this.curriculumService.atualizarStatusDisciplina(
        discRaw.id,
        novoStatus,
      );
      resultados.push({
        disciplinaId: discRaw.id,
        nome: discRaw.nome,
        total,
        novoStatus,
      });
    }

    await this.carregarPainelSecretaria();
    return resultados;
  }
}
