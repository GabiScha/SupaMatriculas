import { Disciplina } from "../models/Disciplina.js";
import { PeriodoMatricula } from "../models/PeriodoMatricula.js";
import { validarSolicitacaoMatricula } from "../utils/regrasMatricula.js";

export class StudentController {
  constructor({
    curriculumService,
    enrollmentService,
    billingService,
    studentView,
  } = {}) {
    this.curriculumService = curriculumService;
    this.enrollmentService = enrollmentService;
    this.billingService = billingService;
    this.studentView = studentView;
  }

  // NOVO: devolve { [disciplinaId]: totalMatriculados } para o período informado.
  async contarInscritosPorDisciplina(disciplinas, periodoId = null) {
    const pares = await Promise.all(
      disciplinas.map(async (d) => [
        d.id,
        await this.enrollmentService.contarInscritosDisciplina(d.id, periodoId),
      ]),
    );
    return Object.fromEntries(pares);
  }

  async carregarPainelAluno(alunoId) {
    const periodoRaw = await this.curriculumService.obterPeriodoAtivo();
    const periodo = periodoRaw
      ? new PeriodoMatricula({
          id: periodoRaw.id,
          semestre: periodoRaw.semestre,
          dataInicio: periodoRaw.data_inicio,
          dataFim: periodoRaw.data_fim,
          ativo: periodoRaw.ativo,
        })
      : null;

    const disciplinasRaw = await this.curriculumService.listarDisciplinas();
    const matriculas = await this.enrollmentService.listarMatriculasDoAluno(
      alunoId,
      periodo?.id ?? null,
    );

    // NOVO (aditivo): ocupação de cada turma, usada pela UI para mostrar vagas e quórum.
    const inscritosPorDisciplina = await this.contarInscritosPorDisciplina(
      disciplinasRaw,
      periodo?.id ?? null,
    );

    const estado = {
      periodo,
      disciplinas: disciplinasRaw,
      matriculas,
      inscritosPorDisciplina,
    };

    this.studentView?.renderizarPainel?.(estado);
    return estado;
  }

  async matricularEmDisciplina(alunoId, disciplinaId, tipoOpcao) {
    const periodoRaw = await this.curriculumService.obterPeriodoAtivo();
    if (!periodoRaw) {
      throw new Error("Não há período de matrículas ativo no momento.");
    }

    const periodo = new PeriodoMatricula({
      id: periodoRaw.id,
      semestre: periodoRaw.semestre,
      dataInicio: periodoRaw.data_inicio,
      dataFim: periodoRaw.data_fim,
      ativo: periodoRaw.ativo,
    });

    const disciplinas = await this.curriculumService.listarDisciplinas();
    const discRaw = disciplinas.find((d) => d.id === disciplinaId);
    if (!discRaw) {
      throw new Error("Disciplina não encontrada.");
    }

    const disciplina = new Disciplina({
      id: discRaw.id,
      cursoId: discRaw.course_id,
      professorId: discRaw.professor_id,
      codigo: discRaw.codigo,
      nome: discRaw.nome,
      capacidadeMaxima: discRaw.capacidade_maxima,
      minimoAlunos: discRaw.minimo_alunos,
      status: discRaw.status,
    });

    const totalInscritos =
      await this.enrollmentService.contarInscritosDisciplina(
        disciplinaId,
        periodo.id,
      );
    const matriculasAtuais =
      await this.enrollmentService.listarMatriculasDoAluno(alunoId, periodo.id);

    const matriculasNormalizadas = matriculasAtuais.map((m) => ({
      ...m,
      disciplinaId: m.disciplinaId ?? m.subject_id,
      tipoOpcao: m.tipoOpcao ?? m.tipo_opcao,
    }));

    const validacao = validarSolicitacaoMatricula({
      periodo,
      disciplina,
      disciplinaId,
      totalMatriculadosDisciplina: totalInscritos,
      matriculasAtuaisAluno: matriculasNormalizadas,
      tipoOpcao,
    });

    if (!validacao.permitido) {
      throw new Error(validacao.motivo);
    }

    const matriculaCriada = await this.enrollmentService.registrarMatricula({
      alunoId,
      disciplinaId,
      periodoId: periodo.id,
      tipoOpcao,
    });

    if (totalInscritos + 1 >= disciplina.capacidadeMaxima) {
      await this.curriculumService.atualizarStatusDisciplina(
        disciplinaId,
        "encerrada",
      );
    }

    await this.carregarPainelAluno(alunoId);
    return matriculaCriada;
  }

  async cancelarMatricula(alunoId, matriculaId) {
    const periodoRaw = await this.curriculumService.obterPeriodoAtivo();
    const periodo = periodoRaw
      ? new PeriodoMatricula({
          id: periodoRaw.id,
          semestre: periodoRaw.semestre,
          dataInicio: periodoRaw.data_inicio,
          dataFim: periodoRaw.data_fim,
          ativo: periodoRaw.ativo,
        })
      : null;

    if (!periodo || !periodo.estaAberto()) {
      throw new Error(
        "Cancelamento permitido apenas durante o período de matrículas ativo.",
      );
    }

    const cancelada =
      await this.enrollmentService.cancelarMatricula(matriculaId);
    const disciplinaId = cancelada?.subject_id;

    if (disciplinaId) {
      const disciplinas = await this.curriculumService.listarDisciplinas();
      const discRaw = disciplinas.find((d) => d.id === disciplinaId);
      const totalAtual = await this.enrollmentService.contarInscritosDisciplina(
        disciplinaId,
        periodo.id,
      );

      if (
        discRaw?.status === "encerrada" &&
        totalAtual < (discRaw.capacidade_maxima ?? 60)
      ) {
        await this.curriculumService.atualizarStatusDisciplina(
          disciplinaId,
          "aberta",
        );
      }
    }

    await this.carregarPainelAluno(alunoId);
    return cancelada;
  }

  async confirmarInscricaoSemestre(alunoId, periodoId) {
    const matriculas = await this.enrollmentService.listarMatriculasDoAluno(
      alunoId,
      periodoId,
    );
    const ativas = matriculas.filter((m) => m.status === "matriculado");

    const notificacao = await this.billingService.notificarInscricaoSemestre({
      alunoId,
      periodoId,
      totalDisciplinas: ativas.length,
    });

    this.studentView?.aoNotificarCobranca?.(notificacao);
    return notificacao;
  }
}
