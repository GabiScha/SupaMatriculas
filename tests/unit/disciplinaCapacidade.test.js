import { describe, it } from "node:test";
import assert from "node:assert/strict";

const CAPACIDADE_MAXIMA = 60;
const MINIMO_ALUNOS_ATIVA = 3;

function verificarDisponibilidadeVaga(totalMatriculados) {
  if (totalMatriculados >= CAPACIDADE_MAXIMA) {
    return {
      disponivel: false,
      inscricoesEncerradas: true,
      motivo: "Capacidade máxima de 60 alunos atingida.",
    };
  }

  return {
    disponivel: true,
    inscricoesEncerradas: false,
    motivo: null,
  };
}

function consolidarStatusDisciplina(totalMatriculados) {
  if (totalMatriculados < MINIMO_ALUNOS_ATIVA) {
    return "cancelada";
  }
  return "ativa";
}

describe("Capacidade máxima e quórum mínimo da disciplina", () => {
  it("permite inscrição quando há menos de 60 alunos", () => {
    const res = verificarDisponibilidadeVaga(59);
    assert.equal(res.disponivel, true);
    assert.equal(res.inscricoesEncerradas, false);
  });

  it("encerra inscrições e bloqueia quando atinge 60 alunos", () => {
    const res = verificarDisponibilidadeVaga(60);
    assert.equal(res.disponivel, false);
    assert.equal(res.inscricoesEncerradas, true);
  });

  it("cancela disciplina ao fim do período se tiver menos de 3 alunos", () => {
    assert.equal(consolidarStatusDisciplina(0), "cancelada");
    assert.equal(consolidarStatusDisciplina(2), "cancelada");
  });

  it("mantém disciplina ativa ao fim do período se tiver 3 ou mais alunos", () => {
    assert.equal(consolidarStatusDisciplina(3), "ativa");
    assert.equal(consolidarStatusDisciplina(25), "ativa");
  });
});
