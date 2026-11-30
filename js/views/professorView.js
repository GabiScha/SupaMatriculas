import { DISCIPLINA_REGRAS, STATUS_DISCIPLINA } from "../config/constants.js";
import { esc } from "../utils/dom.js";
import { mensagemDeErro } from "../utils/erros.js";
import { formatarData, plural } from "../utils/formatadores.js";
import { badgeStatusDisciplina, badgeTipoOpcao } from "../../components/StatusBadge.js";
import { renderOccupancyMeter } from "../../components/OccupancyMeter.js";
import { renderDataTable } from "../../components/DataTable.js";
import { renderEmptyState } from "../../components/EmptyState.js";
import { renderizarAlerta, mostrarToast } from "../../components/Feedback.js";

/**
 * View do professor.
 * Interface esperada pelo ProfessorController: renderizarDisciplinas(lista) e renderizarAlunos(lista).
 * A seleção de disciplina sai por vincularAcoes({ selecionarDisciplina }).
 */
export class ProfessorView {
  constructor({ raiz }) {
    this.raiz = raiz;
    this.disciplinas = [];
    this.alunos = [];
    this.periodo = null;
    this.selecionadaId = null;
    this.carregando = false;
    this.acoes = {};
    this.montado = false;
  }

  vincularAcoes(acoes) {
    this.acoes = acoes;
  }

  /** Semestre exibido na turma (a página informa o período ativo, se houver). */
  definirPeriodo(periodo) {
    this.periodo = periodo;
  }

  // ---------------------------------------------------------------- interface do controller
  renderizarDisciplinas(disciplinas) {
    this.disciplinas = disciplinas;
    if (!this.montado) this.montar();
    this.renderizarLista();
    if (!this.selecionadaId) this.renderizarTurma();
  }

  renderizarAlunos(alunos) {
    this.alunos = [...alunos].sort((a, b) =>
      (a.profiles?.nome ?? "").localeCompare(b.profiles?.nome ?? "", "pt-BR"),
    );
    this.renderizarTurma();
  }

  // ---------------------------------------------------------------- montagem
  montar() {
    this.montado = true;
    this.raiz.setAttribute("aria-busy", "false");
    this.raiz.innerHTML = `
      <header class="sm-page-header">
        <h1>Minhas turmas</h1>
        <p class="sm-page-sub">Veja quem está matriculado em cada disciplina que você leciona.</p>
      </header>
      <div class="row g-4">
        <section class="col-lg-4" aria-labelledby="titulo-disciplinas-prof">
          <div class="sm-panel">
            <h2 id="titulo-disciplinas-prof" class="sm-panel-titulo">Disciplinas</h2>
            <div id="prof-lista"></div>
          </div>
        </section>
        <section class="col-lg-8" aria-labelledby="titulo-turma" aria-live="polite">
          <div class="sm-panel" id="prof-turma"></div>
        </section>
      </div>`;

    this.raiz.querySelector("#prof-lista").addEventListener("click", (e) => {
      const item = e.target.closest("[data-disciplina-id]");
      if (item) this.selecionar(item.dataset.disciplinaId);
    });
  }

  // ---------------------------------------------------------------- seleção
  async selecionar(disciplinaId) {
    if (this.carregando || !disciplinaId) return;
    this.selecionadaId = disciplinaId;
    this.carregando = true;
    this.renderizarLista();
    this.raiz.querySelector("#prof-turma").innerHTML = `
      <div class="sm-carregando" role="status"><span class="spinner-border spinner-border-sm" aria-hidden="true"></span>Carregando alunos…</div>`;

    try {
      await this.acoes.selecionarDisciplina(disciplinaId); // o controller chama renderizarAlunos()
    } catch (err) {
      mostrarToast(mensagemDeErro(err), "danger");
      renderizarAlerta(this.raiz.querySelector("#prof-turma"), {
        tipo: "danger",
        titulo: "Não foi possível carregar a turma",
        mensagem: mensagemDeErro(err),
      });
    } finally {
      this.carregando = false;
      this.renderizarLista();
    }
  }

  get disciplinaSelecionada() {
    return this.disciplinas.find((d) => d.id === this.selecionadaId) ?? null;
  }

  // ---------------------------------------------------------------- renderização por região
  renderizarLista() {
    const alvo = this.raiz.querySelector("#prof-lista");
    if (!this.disciplinas.length) {
      alvo.innerHTML = renderEmptyState({
        icone: "journal-x",
        titulo: "Nenhuma disciplina atribuída",
        descricao: "Peça à Secretaria para vincular seu perfil a uma disciplina.",
      });
      return;
    }
    alvo.innerHTML = `<div class="sm-lista" role="group" aria-label="Disciplinas que você leciona">${this.disciplinas
      .map((d) => {
        const ativa = d.id === this.selecionadaId;
        return `
          <button type="button" class="sm-lista-item ${ativa ? "is-ativa" : ""}" data-disciplina-id="${esc(d.id)}"
            ${ativa ? 'aria-current="true"' : ""} ${this.carregando ? "disabled" : ""}>
            <span class="sm-lista-codigo">${esc(d.codigo)}</span>
            <span class="sm-lista-nome">${esc(d.nome)}</span>
            ${badgeStatusDisciplina(d.status)}
          </button>`;
      })
      .join("")}</div>`;
  }

  renderizarTurma() {
    const alvo = this.raiz.querySelector("#prof-turma");
    const d = this.disciplinaSelecionada;

    if (!d) {
      alvo.innerHTML = renderEmptyState({
        icone: "people",
        titulo: "Escolha uma disciplina",
        descricao: "Selecione uma disciplina na lista para ver os alunos matriculados.",
      });
      return;
    }

    const primeira = this.alunos.filter((a) => a.tipo_opcao === "obrigatoria").length;
    const alternativa = this.alunos.length - primeira;
    const escopo = this.periodo
      ? `Matrículas do período ${this.periodo.semestre}.`
      : "Sem período ativo: mostrando as matrículas de todos os períodos.";

    const tabela = renderDataTable({
      rotulo: `Alunos matriculados em ${d.nome}`,
      linhas: this.alunos,
      vazio: {
        icone: "person-x",
        titulo: "Nenhum aluno matriculado",
        descricao: "Assim que alguém se matricular nesta disciplina, o nome aparece aqui.",
      },
      colunas: [
        { titulo: "Aluno", cabecalhoDeLinha: true, render: (a) => esc(a.profiles?.nome ?? "—") },
        { titulo: "Matrícula", render: (a) => esc(a.profiles?.matricula ?? "—") },
        {
          titulo: "E-mail",
          render: (a) =>
            a.profiles?.email ? `<a href="mailto:${esc(a.profiles.email)}">${esc(a.profiles.email)}</a>` : "—",
        },
        { titulo: "Opção", render: (a) => badgeTipoOpcao(a.tipo_opcao) },
        { titulo: "Matriculado em", render: (a) => esc(formatarData(a.created_at)) },
      ],
    });

    alvo.innerHTML = `
      <div class="sm-turma-topo">
        <div>
          <span class="sm-disc-codigo">${esc(d.codigo)}</span>
          <h2 id="titulo-turma" class="mb-1">${esc(d.nome)}</h2>
          <p class="sm-disc-meta mb-0">${esc(d.courses?.nome ?? "")}</p>
        </div>
        ${badgeStatusDisciplina(d.status)}
      </div>
      <p class="sm-nota">${esc(escopo)}</p>
      ${d.status === STATUS_DISCIPLINA.CANCELADA ? `<div class="alert alert-secondary sm-alert" role="status"><i class="bi bi-info-circle-fill" aria-hidden="true"></i><span>Turma cancelada: menos de ${DISCIPLINA_REGRAS.MINIMO_ALUNOS_ATIVA} alunos ao fim do período.</span></div>` : ""}
      <div class="sm-turma-resumo">
        ${renderOccupancyMeter({ inscritos: this.alunos.length, capacidade: d.capacidade_maxima, minimo: d.minimo_alunos })}
        <p class="sm-nota mb-0">${esc(plural(primeira, "aluno", "alunos"))} de 1ª opção e ${esc(plural(alternativa, "aluno", "alunos"))} como alternativa.</p>
      </div>
      ${tabela}`;
  }
}
