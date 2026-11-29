import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { Disciplina } from "../../js/models/Disciplina.js";

describe("Capacidade máxima e quórum mínimo da disciplina", () => {
  it("permite inscrição quando há menos de 60 alunos", () => {
    const disc = new Disciplina({ id: "d1", nome: "Engenharia de Software" });
    assert.equal(disc.possuiVaga(59), true);
  });

  it("encerra novas inscrições ao atingir 60 alunos", () => {
    const disc = new Disciplina({ id: "d1", nome: "Engenharia de Software" });
    assert.equal(disc.possuiVaga(60), false);
  });

  it("cancela disciplina ao fim do período se tiver menos de 3 alunos", () => {
    const disc = new Disciplina({ id: "d1", nome: "Optativa X" });
    assert.equal(disc.avaliarStatusFinal(0), "cancelada");
    assert.equal(disc.avaliarStatusFinal(2), "cancelada");
  });

  it("mantém disciplina ativa ao fim do período se tiver 3 ou mais alunos", () => {
    const disc = new Disciplina({ id: "d1", nome: "Optativa Y" });
    assert.equal(disc.avaliarStatusFinal(3), "ativa");
    assert.equal(disc.avaliarStatusFinal(30), "ativa");
  });
});
