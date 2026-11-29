import { MATRICULA_LIMITES, STATUS_MATRICULA } from "../config/constants.js";

export function contarMatriculasAtivasPorTipo(matriculas = []) {
  const ativas = matriculas.filter(
    (m) => m.status !== STATUS_MATRICULA.CANCELADO,
  );

  return {
    obrigatorias: ativas.filter((m) => m.tipoOpcao === "obrigatoria").length,
    optativas: ativas.filter((m) => m.tipoOpcao === "optativa").length,
    total: ativas.length,
  };
}

export function possuiMatriculaAtivaNaDisciplina(
  matriculas = [],
  disciplinaId,
) {
  return matriculas.some(
    (m) =>
      m.disciplinaId === disciplinaId &&
      m.status !== STATUS_MATRICULA.CANCELADO,
  );
}

export function validarLimiteMatricula({ matriculasAtuais = [], tipoOpcao }) {
  const contagem = contarMatriculasAtivasPorTipo(matriculasAtuais);

  if (
    tipoOpcao === "obrigatoria" &&
    contagem.obrigatorias >= MATRICULA_LIMITES.MAX_OBRIGATORIAS
  ) {
    return {
      permitido: false,
      motivo: `Limite de ${MATRICULA_LIMITES.MAX_OBRIGATORIAS} disciplinas obrigatórias (1ª opção) atingido.`,
    };
  }

  if (
    tipoOpcao === "optativa" &&
    contagem.optativas >= MATRICULA_LIMITES.MAX_OPTATIVAS
  ) {
    return {
      permitido: false,
      motivo: `Limite de ${MATRICULA_LIMITES.MAX_OPTATIVAS} disciplinas optativas (alternativas) atingido.`,
    };
  }

  if (tipoOpcao !== "obrigatoria" && tipoOpcao !== "optativa") {
    return {
      permitido: false,
      motivo: 'Tipo de opção inválido. Use "obrigatoria" ou "optativa".',
    };
  }

  return { permitido: true, motivo: null };
}

export function validarSolicitacaoMatricula({
  periodo,
  disciplina,
  disciplinaId = null,
  totalMatriculadosDisciplina,
  matriculasAtuaisAluno,
  tipoOpcao,
  dataReferencia = new Date(),
}) {
  if (!periodo || !periodo.estaAberto(dataReferencia)) {
    return {
      permitido: false,
      motivo: "Fora do período de matrículas ou período inativo.",
    };
  }

  const alvoId = disciplinaId ?? disciplina?.id ?? null;
  if (
    alvoId &&
    possuiMatriculaAtivaNaDisciplina(matriculasAtuaisAluno, alvoId)
  ) {
    return {
      permitido: false,
      motivo: "Aluno já possui matrícula ativa nesta disciplina.",
    };
  }

  if (!disciplina || !disciplina.possuiVaga(totalMatriculadosDisciplina)) {
    return {
      permitido: false,
      motivo: "Disciplina sem vagas disponíveis (capacidade máxima atingida).",
    };
  }

  return validarLimiteMatricula({
    matriculasAtuais: matriculasAtuaisAluno,
    tipoOpcao,
  });
}
