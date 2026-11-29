export class Curso {
  constructor({ id = null, nome = "", creditos = 0 } = {}) {
    this.id = id;
    this.nome = nome;
    this.creditos = creditos;
  }
}
