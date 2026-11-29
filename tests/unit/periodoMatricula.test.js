import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { PeriodoMatricula } from "../../js/models/PeriodoMatricula.js";

describe("Validação da janela do período de matrículas", () => {
  const periodo = new PeriodoMatricula({
    id: "p1",
    semestre: "2026/2",
    dataInicio: "2026-11-20T00:00:00Z",
    dataFim: "2026-11-30T23:59:59Z",
    ativo: true,
  });

  it("permite operação quando a data está dentro do período ativo", () => {
    assert.equal(periodo.estaAberto("2026-11-29T14:22:00Z"), true);
  });

  it("bloqueia operação antes do início do período", () => {
    assert.equal(periodo.estaAberto("2026-11-19T23:59:59Z"), false);
  });

  it("bloqueia operação após o término do período", () => {
    assert.equal(periodo.estaAberto("2026-12-01T00:00:00Z"), false);
  });

  it("bloqueia operação se o período estiver marcado como inativo", () => {
    const inativo = new PeriodoMatricula({
      id: "p2",
      semestre: "2026/2",
      dataInicio: "2026-11-20T00:00:00Z",
      dataFim: "2026-11-30T23:59:59Z",
      ativo: false,
    });
    assert.equal(inativo.estaAberto("2026-11-29T14:22:00Z"), false);
  });
});
