import { Usuario } from "./Usuario.js";

export class Professor extends Usuario {
  constructor({ id = null, nome = "", email = "", departamento = "" } = {}) {
    super({ id, nome, email, papel: "professor" });
    this.departamento = departamento;
  }

  consultarAlunosDisciplina(_disciplinaId) {
    throw new Error(
      "Método consultarAlunosDisciplina() ainda não implementado.",
    );
  }
}
