import { describe, it } from "node:test";
import assert from "node:assert/strict";

const MAX_OBRIGATORIAS = 4;
const MAX_OPTATIVAS = 2;

function validarLimiteMatricula({ matriculasAtuais, tipoOpcao }) {
  const obrigatóriasCount = matriculasAtuais.filter(
    (m) => m.tipoOpcao === "obrigatoria" && m.status !== "cancelado",
  ).length;

  const optativasCount = matriculasAtuais.filter(
    (m) => m.tipoOpcao === "optativa" && m.status !== "cancelado",
  ).length;

  if (tipoOpcao === "obrigatoria" && obrigatóriasCount >= MAX_OBRIGATORIAS) {
    return {
      permitido: false,
      motivo: "Limite de 4 disciplinas obrigatórias (1ª opção) atingido.",
    };
  }

  if (tipoOpcao === "optativa" && optativasCount >= MAX_OPTATIVAS) {
    return {
      permitido: false,
      motivo: "Limite de 2 disciplinas optativas (alternativas) atingido.",
    };
  }

  return { permitido: true, motivo: null };
}

describe("Limites de matrícula do aluno (obrigatórias e optativas)", () => {
  it("permite matricular na 4ª disciplina obrigatória (1ª opção)", () => {
    const atuais = [
      { tipoOpcao: "obrigatoria", status: "matriculado" },
      { tipoOpcao: "obrigatoria", status: "matriculado" },
      { tipoOpcao: "obrigatoria", status: "matriculado" },
    ];

    const resultado = validarLimiteMatricula({
      matriculasAtuais: atuais,
      tipoOpcao: "obrigatoria",
    });

    assert.equal(resultado.permitido, true);
  });

  it("bloqueia a 5ª disciplina obrigatória (1ª opção)", () => {
    const atuais = Array.from({ length: 4 }, () => ({
      tipoOpcao: "obrigatoria",
      status: "matriculado",
    }));

    const resultado = validarLimiteMatricula({
      matriculasAtuais: atuais,
      tipoOpcao: "obrigatoria",
    });

    assert.equal(resultado.permitido, false);
    assert.match(resultado.motivo, /4 disciplinas obrigatórias/i);
  });

  it("permite matricular na 2ª disciplina optativa (alternativa)", () => {
    const atuais = [{ tipoOpcao: "optativa", status: "matriculado" }];

    const resultado = validarLimiteMatricula({
      matriculasAtuais: atuais,
      tipoOpcao: "optativa",
    });

    assert.equal(resultado.permitido, true);
  });

  it("bloqueia a 3ª disciplina optativa (alternativa)", () => {
    const atuais = [
      { tipoOpcao: "optativa", status: "matriculado" },
      { tipoOpcao: "optativa", status: "matriculado" },
    ];

    const resultado = validarLimiteMatricula({
      matriculasAtuais: atuais,
      tipoOpcao: "optativa",
    });

    assert.equal(resultado.permitido, false);
    assert.match(resultado.motivo, /2 disciplinas optativas/i);
  });

  it("não conta matrículas canceladas ao verificar limites", () => {
    const atuais = Array.from({ length: 4 }, () => ({
      tipoOpcao: "obrigatoria",
      status: "cancelado",
    }));

    const resultado = validarLimiteMatricula({
      matriculasAtuais: atuais,
      tipoOpcao: "obrigatoria",
    });

    assert.equal(resultado.permitido, true);
  });
});
