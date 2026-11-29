export class ProfessorController {
  constructor({ curriculumService, enrollmentService, professorView } = {}) {
    this.curriculumService = curriculumService;
    this.enrollmentService = enrollmentService;
    this.professorView = professorView;
  }

  async carregarDisciplinasProfessor(professorId) {
    const disciplinas = await this.curriculumService.listarDisciplinas({
      professorId,
    });
    this.professorView?.renderizarDisciplinas?.(disciplinas);
    return disciplinas;
  }

  async carregarAlunosDaDisciplina(disciplinaId, periodoId = null) {
    const alunos = await this.enrollmentService.listarAlunosPorDisciplina(
      disciplinaId,
      periodoId,
    );
    this.professorView?.renderizarAlunos?.(alunos);
    return alunos;
  }
}
