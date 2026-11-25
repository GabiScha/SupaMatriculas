import { describe, it } from "node:test";
import assert from "node:assert/strict";

function estaDentroDoPeriodo({ dataAtual, dataInicio, dataFim, ativo }) {
  if (!ativo) return false;

  const atual = new Date(dataAtual).getTime();
  const inicio = new Date(dataInicio).getTime();
  const fim = new Date(dataFim).getTime();

  return atual >= inicio && atual <= fim;
}

describe("Validação da janela do período de matrículas", () => {
  const periodo = {
    dataInicio: "2026-11-20T00:00:00Z",
    dataFim: "2026-11-30T23:59:59Z",
    ativo: true,
  };

  it("permite operação quando a data está dentro do período ativo", () => {
    const ok = estaDentroDoPeriodo({
      ...periodo,
      dataAtual: "2026-11-25T11:50:00Z",
    });
    assert.equal(ok, true);
  });

  it("bloqueia operação antes do início do período", () => {
    const ok = estaDentroDoPeriodo({
      ...periodo,
      dataAtual: "2026-11-19T23:59:59Z",
    });
    assert.equal(ok, false);
  });

  it("bloqueia operação após o término do período", () => {
    const ok = estaDentroDoPeriodo({
      ...periodo,
      dataAtual: "2026-12-01T00:00:00Z",
    });
    assert.equal(ok, false);
  });

  it("bloqueia operação se o período estiver marcado como inativo", () => {
    const ok = estaDentroDoPeriodo({
      ...periodo,
      ativo: false,
      dataAtual: "2026-11-25T11:50:00Z",
    });
    assert.equal(ok, false);
  });
});
