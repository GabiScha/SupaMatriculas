import { Usuario } from "./Usuario.js";

export class Secretaria extends Usuario {
  constructor({ id = null, nome = "", email = "" } = {}) {
    super({ id, nome, email, papel: "secretaria" });
  }

  criarCurso(_nome, _creditos) {
    throw new Error("Método criarCurso() ainda não implementado.");
  }

  cadastrarDisciplina(_dados) {
    throw new Error("Método cadastrarDisciplina() ainda não implementado.");
  }

  gerenciarPeriodo(_dataInicio, _dataFim, _ativo) {
    throw new Error("Método gerenciarPeriodo() ainda não implementado.");
  }

  consolidarDisciplinas(_periodoId) {
    throw new Error("Método consolidarDisciplinas() ainda não implementado.");
  }
}
