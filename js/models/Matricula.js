export class PeriodoMatricula {
  constructor({
    id = null,
    semestre = "",
    dataInicio = null,
    dataFim = null,
    ativo = false,
  } = {}) {
    this.id = id;
    this.semestre = semestre;
    this.dataInicio = dataInicio;
    this.dataFim = dataFim;
    this.ativo = ativo;
  }

  estaAberto(dataReferencia = new Date()) {
    if (!this.ativo || !this.dataInicio || !this.dataFim) {
      return false;
    }

    const atual = new Date(dataReferencia).getTime();
    const inicio = new Date(this.dataInicio).getTime();
    const fim = new Date(this.dataFim).getTime();

    if (Number.isNaN(atual) || Number.isNaN(inicio) || Number.isNaN(fim)) {
      return false;
    }

    return atual >= inicio && atual <= fim;
  }
}
