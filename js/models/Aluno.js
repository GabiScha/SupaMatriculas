import { Usuario } from "./Usuario.js";

export class Aluno extends Usuario {
  constructor({ id = null, nome = "", email = "", matricula = "" } = {}) {
    super({ id, nome, email, papel: "aluno" });
    this.matricula = matricula;
  }

  matricularDisciplina(_disciplinaId, _tipoOpcao) {
    throw new Error("Método matricularDisciplina() ainda não implementado.");
  }

  cancelarMatricula(_matriculaId) {
    throw new Error("Método cancelarMatricula() ainda não implementado.");
  }
}
