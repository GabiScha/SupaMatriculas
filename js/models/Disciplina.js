import { DISCIPLINA_REGRAS, STATUS_DISCIPLINA } from "../config/constants.js";

export class Disciplina {
  constructor({
    id = null,
    cursoId = null,
    professorId = null,
    codigo = "",
    nome = "",
    capacidadeMaxima = DISCIPLINA_REGRAS.CAPACIDADE_MAXIMA,
    minimoAlunos = DISCIPLINA_REGRAS.MINIMO_ALUNOS_ATIVA,
    status = STATUS_DISCIPLINA.ABERTA,
  } = {}) {
    this.id = id;
    this.cursoId = cursoId;
    this.professorId = professorId;
    this.codigo = codigo;
    this.nome = nome;
    this.capacidadeMaxima = capacidadeMaxima;
    this.minimoAlunos = minimoAlunos;
    this.status = status;
  }

  possuiVaga(totalMatriculados) {
    if (this.status === STATUS_DISCIPLINA.CANCELADA) return false;
    return totalMatriculados < this.capacidadeMaxima;
  }

  avaliarStatusFinal(totalMatriculados) {
    if (totalMatriculados < this.minimoAlunos) {
      return STATUS_DISCIPLINA.CANCELADA;
    }
    return STATUS_DISCIPLINA.ATIVA;
  }
}
