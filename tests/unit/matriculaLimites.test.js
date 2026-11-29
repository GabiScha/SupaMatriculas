import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validarLimiteMatricula,
  validarSolicitacaoMatricula,
} from "../../js/utils/regrasMatricula.js";
import { Disciplina } from "../../js/models/Disciplina.js";
import { PeriodoMatricula } from "../../js/models/PeriodoMatricula.js";

describe("Limites de matrícula do aluno (obrigatórias e optativas)", () => {
  it("permite matricular na 4ª disciplina obrigatória (1ª opção)", () => {
    const atuais = Array.from({ length: 3 }, () => ({
      tipoOpcao: "obrigatoria",
      status: "matriculado",
    }));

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
    const atuais = Array.from({ length: 2 }, () => ({
      tipoOpcao: "optativa",
      status: "matriculado",
    }));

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

  it("bloqueia matrícula duplicada na mesma disciplina ativa", () => {
    const periodo = new PeriodoMatricula({
      id: "p1",
      semestre: "2026/2",
      dataInicio: "2026-11-01T00:00:00Z",
      dataFim: "2026-12-10T23:59:59Z",
      ativo: true,
    });
    const disciplina = new Disciplina({
      id: "d1",
      nome: "DIW",
      status: "aberta",
    });

    const resultado = validarSolicitacaoMatricula({
      periodo,
      disciplina,
      disciplinaId: "d1",
      totalMatriculadosDisciplina: 10,
      matriculasAtuaisAluno: [
        { disciplinaId: "d1", tipoOpcao: "obrigatoria", status: "matriculado" },
      ],
      tipoOpcao: "obrigatoria",
      dataReferencia: "2026-11-29T14:00:00Z",
    });

    assert.equal(resultado.permitido, false);
    assert.match(resultado.motivo, /já possui matrícula ativa/i);
  });
});
