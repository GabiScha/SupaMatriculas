import { Disciplina } from "../models/Disciplina.js";
import { DISCIPLINA_REGRAS, STATUS_DISCIPLINA } from "../config/constants.js";
import { esc, definirCarregando } from "../utils/dom.js";
import { mensagemDeErro } from "../utils/erros.js";
import { formatarDataHora, intervaloPeriodo, paraInputDatetimeLocal, plural } from "../utils/formatadores.js";
import { badgeSituacaoPeriodo, badgeStatusDisciplina, situacaoPeriodo } from "../../components/StatusBadge.js";
import { renderDataTable } from "../../components/DataTable.js";
import { renderOccupancyMeter } from "../../components/OccupancyMeter.js";
import { renderEmptyState } from "../../components/EmptyState.js";
import { renderizarAlerta, limparAlerta, mostrarToast } from "../../components/Feedback.js";
import { confirmar } from "../../components/ConfirmModal.js";

const UUID_OPCIONAL = "(?:[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12})?";

/**
 * View da secretaria.
 * Interface esperada pelo SecretaryController: renderizarPainel({ cursos, disciplinas, periodos }).
 * Ações saem por vincularAcoes({ cadastrarCurso, cadastrarDisciplina, salvarPeriodo, consolidar, carregarOcupacao }).
 */
export class SecretaryView {
  constructor({ raiz }) {
    this.raiz = raiz;
    this.estado = { cursos: [], disciplinas: [], periodos: [] };
    this.acoes = {};
    this.montado = false;
    this.ocupado = false;
    this.ocupacao = null; // { [disciplinaId]: inscritos } do período selecionado na consolidação
    this.tokenOcupacao = 0;
  }

  vincularAcoes(acoes) {
    this.acoes = acoes;
  }

  $(seletor) {
    return this.raiz.querySelector(seletor);
  }

  // ---------------------------------------------------------------- interface do controller
  renderizarPainel(estado) {
    const periodoAnteriorId = this.periodoSelecionado?.id ?? null;
    this.estado = estado;
    const primeiraVez = !this.montado;
    if (primeiraVez) this.montar();
    this.renderizarCursos();
    this.renderizarDisciplinas();
    this.renderizarPeriodos();
    this.renderizarSeletorPeriodo();
    this.renderizarConsolidacao();
    if (primeiraVez || this.periodoSelecionado?.id !== periodoAnteriorId) {
      this.ocupacao = null;
      this.carregarOcupacao();
    }
  }

  // ---------------------------------------------------------------- montagem
  montar() {
    this.montado = true;
    this.raiz.setAttribute("aria-busy", "false");
    this.raiz.innerHTML = `
      <header class="sm-page-header">
        <h1>Secretaria</h1>
        <p class="sm-page-sub">Cadastre cursos e disciplinas, abra períodos de matrícula e consolide as turmas ao final.</p>
      </header>

      <ul class="nav sm-tabs" role="tablist">
        ${this.aba("periodos", "Períodos", true)}
        ${this.aba("cursos", "Cursos")}
        ${this.aba("disciplinas", "Disciplinas")}
        ${this.aba("consolidacao", "Consolidação")}
      </ul>

      <div class="tab-content pt-4">
        <div class="tab-pane fade show active" id="painel-periodos" role="tabpanel" aria-labelledby="tab-periodos" tabindex="0">
          <div class="row g-4">
            <div class="col-lg-4">
              <form id="form-periodo" class="sm-panel" novalidate>
                <h2 id="titulo-form-periodo" class="sm-panel-titulo">Novo período</h2>
                <input type="hidden" id="per-id" />
                <div class="mb-3">
                  <label for="per-semestre" class="form-label">Semestre</label>
                  <input id="per-semestre" class="form-control" placeholder="Ex.: 2026/2" maxlength="20" required />
                  <div class="invalid-feedback">Informe o semestre.</div>
                </div>
                <div class="mb-3">
                  <label for="per-inicio" class="form-label">Início</label>
                  <input id="per-inicio" type="datetime-local" class="form-control" required />
                  <div class="invalid-feedback">Informe a data e hora de início.</div>
                </div>
                <div class="mb-3">
                  <label for="per-fim" class="form-label">Término</label>
                  <input id="per-fim" type="datetime-local" class="form-control" required />
                  <div class="invalid-feedback" id="per-fim-erro">Informe a data e hora de término.</div>
                </div>
                <div class="form-check form-switch mb-3">
                  <input class="form-check-input" type="checkbox" role="switch" id="per-ativo" checked />
                  <label class="form-check-label" for="per-ativo">Período ativo</label>
                  <div class="form-text">Os alunos veem o período ativo com início mais recente.</div>
                </div>
                <div class="d-flex flex-wrap gap-2">
                  <button type="submit" class="btn btn-primary" id="per-salvar">Salvar período</button>
                  <button type="button" class="btn btn-outline-secondary d-none" id="per-cancelar">Cancelar edição</button>
                </div>
              </form>
            </div>
            <div class="col-lg-8">
              <section class="sm-panel" aria-labelledby="titulo-lista-periodos">
                <h2 id="titulo-lista-periodos" class="sm-panel-titulo">Períodos de matrícula</h2>
                <div id="sec-periodos"></div>
              </section>
            </div>
          </div>
        </div>

        <div class="tab-pane fade" id="painel-cursos" role="tabpanel" aria-labelledby="tab-cursos" tabindex="0">
          <div class="row g-4">
            <div class="col-lg-4">
              <form id="form-curso" class="sm-panel" novalidate>
                <h2 class="sm-panel-titulo">Novo curso</h2>
                <div class="mb-3">
                  <label for="curso-nome" class="form-label">Nome do curso</label>
                  <input id="curso-nome" class="form-control" maxlength="120" required />
                  <div class="invalid-feedback">Informe o nome do curso.</div>
                </div>
                <div class="mb-3">
                  <label for="curso-creditos" class="form-label">Créditos</label>
                  <input id="curso-creditos" type="number" class="form-control" min="1" step="1" inputmode="numeric" required />
                  <div class="invalid-feedback">Informe um número de créditos maior que zero.</div>
                </div>
                <button type="submit" class="btn btn-primary">Salvar curso</button>
              </form>
            </div>
            <div class="col-lg-8">
              <section class="sm-panel" aria-labelledby="titulo-lista-cursos">
                <h2 id="titulo-lista-cursos" class="sm-panel-titulo">Cursos cadastrados</h2>
                <div id="sec-cursos"></div>
              </section>
            </div>
          </div>
        </div>

        <div class="tab-pane fade" id="painel-disciplinas" role="tabpanel" aria-labelledby="tab-disciplinas" tabindex="0">
          <div class="row g-4">
            <div class="col-lg-4">
              <form id="form-disciplina" class="sm-panel" novalidate>
                <h2 class="sm-panel-titulo">Nova disciplina</h2>
                <div class="mb-3">
                  <label for="disc-curso" class="form-label">Curso</label>
                  <select id="disc-curso" class="form-select" required></select>
                  <div class="invalid-feedback">Escolha o curso da disciplina.</div>
                </div>
                <div class="mb-3">
                  <label for="disc-codigo" class="form-label">Código</label>
                  <input id="disc-codigo" class="form-control" placeholder="Ex.: DIW03" maxlength="20" required />
                  <div class="invalid-feedback">Informe o código da disciplina.</div>
                </div>
                <div class="mb-3">
                  <label for="disc-nome" class="form-label">Nome da disciplina</label>
                  <input id="disc-nome" class="form-control" maxlength="160" required />
                  <div class="invalid-feedback">Informe o nome da disciplina.</div>
                </div>
                <div class="mb-3">
                  <label for="disc-professor" class="form-label">ID do professor (opcional)</label>
                  <input id="disc-professor" class="form-control" pattern="${UUID_OPCIONAL}" placeholder="UUID do usuário professor" autocomplete="off" />
                  <div class="invalid-feedback">Use o formato de UUID ou deixe em branco.</div>
                  <div class="form-text">Deixe em branco se ainda não houver professor.</div>
                </div>
                <p class="sm-nota">Cada turma aceita até ${DISCIPLINA_REGRAS.CAPACIDADE_MAXIMA} inscritos e precisa de pelo menos ${DISCIPLINA_REGRAS.MINIMO_ALUNOS_ATIVA} para ser confirmada.</p>
                <div id="disc-aviso-sem-curso"></div>
                <button type="submit" class="btn btn-primary" id="disc-salvar">Salvar disciplina</button>
              </form>
            </div>
            <div class="col-lg-8">
              <section class="sm-panel" aria-labelledby="titulo-lista-disciplinas">
                <h2 id="titulo-lista-disciplinas" class="sm-panel-titulo">Disciplinas cadastradas</h2>
                <div id="sec-disciplinas"></div>
              </section>
            </div>
          </div>
        </div>

        <div class="tab-pane fade" id="painel-consolidacao" role="tabpanel" aria-labelledby="tab-consolidacao" tabindex="0">
          <section class="sm-panel" aria-labelledby="titulo-consolidacao">
            <h2 id="titulo-consolidacao" class="sm-panel-titulo">Consolidar turmas</h2>
            <p class="sm-nota">Ao fim do período, turmas com menos de ${DISCIPLINA_REGRAS.MINIMO_ALUNOS_ATIVA} inscritos são canceladas e as demais ficam ativas.</p>
            <div class="row g-3 align-items-end">
              <div class="col-md-6">
                <label for="cons-periodo" class="form-label">Período</label>
                <select id="cons-periodo" class="form-select"></select>
              </div>
              <div class="col-md-6 d-flex justify-content-md-end">
                <button type="button" class="btn btn-warning" id="btn-consolidar">
                  <i class="bi bi-flag-fill me-1" aria-hidden="true"></i>Consolidar turmas
                </button>
              </div>
            </div>
            <div id="cons-aviso" class="mt-3"></div>
            <div id="cons-tabela" class="mt-3"></div>
          </section>
        </div>
      </div>`;

    this.ligarEventos();
  }

  aba(id, rotulo, ativa = false) {
    return `<li class="nav-item" role="presentation">
      <button class="nav-link ${ativa ? "active" : ""}" id="tab-${id}" data-bs-toggle="tab" data-bs-target="#painel-${id}"
        type="button" role="tab" aria-controls="painel-${id}" aria-selected="${ativa}">
        ${rotulo}<span class="sm-tab-contagem" id="contagem-${id}"></span>
      </button></li>`;
  }

  ligarEventos() {
    this.$("#form-curso").addEventListener("submit", (e) => {
      e.preventDefault();
      this.submeter(e.target, {
        executar: () =>
          this.acoes.cadastrarCurso({
            nome: this.$("#curso-nome").value.trim(),
            creditos: Number(this.$("#curso-creditos").value),
          }),
        sucesso: "Curso salvo.",
      });
    });

    this.$("#form-disciplina").addEventListener("submit", (e) => {
      e.preventDefault();
      this.submeter(e.target, {
        executar: () =>
          this.acoes.cadastrarDisciplina({
            courseId: this.$("#disc-curso").value,
            codigo: this.$("#disc-codigo").value.trim(),
            nome: this.$("#disc-nome").value.trim(),
            professorId: this.$("#disc-professor").value.trim() || null,
          }),
        sucesso: "Disciplina salva.",
      });
    });

    this.$("#form-periodo").addEventListener("submit", (e) => {
      e.preventDefault();
      const inicio = this.$("#per-inicio");
      const fim = this.$("#per-fim");
      fim.setCustomValidity(
        inicio.value && fim.value && new Date(fim.value) <= new Date(inicio.value)
          ? "O término deve ser depois do início."
          : "",
      );
      this.$("#per-fim-erro").textContent = fim.validationMessage || "Informe a data e hora de término.";

      this.submeter(e.target, {
        executar: () =>
          this.acoes.salvarPeriodo({
            id: this.$("#per-id").value || null,
            semestre: this.$("#per-semestre").value.trim(),
            dataInicio: inicio.value,
            dataFim: fim.value,
            ativo: this.$("#per-ativo").checked,
          }),
        sucesso: "Período salvo.",
        aposSucesso: () => this.sairDaEdicaoDePeriodo(),
      });
    });

    ["#per-inicio", "#per-fim"].forEach((id) =>
      this.$(id).addEventListener("input", () => this.$("#per-fim").setCustomValidity("")),
    );
    this.$("#per-cancelar").addEventListener("click", () => this.sairDaEdicaoDePeriodo());

    this.$("#cons-periodo").addEventListener("change", () => {
      this.ocupacao = null;
      this.renderizarConsolidacao();
      this.carregarOcupacao();
    });
    this.$("#btn-consolidar").addEventListener("click", () => this.consolidar());

    this.raiz.addEventListener("click", (e) => {
      const botao = e.target.closest("[data-acao]");
      if (!botao || !this.raiz.contains(botao) || botao.disabled) return;
      if (botao.dataset.acao === "editar-periodo") this.editarPeriodo(botao.dataset.id);
      if (botao.dataset.acao === "alternar-periodo") this.alternarPeriodo(botao);
    });
  }

  // ---------------------------------------------------------------- formulários
  async submeter(form, { executar, sucesso, aposSucesso }) {
    if (this.ocupado) return;
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      form.querySelector(":invalid")?.focus();
      return;
    }

    const botao = form.querySelector('[type="submit"]');
    this.ocupado = true;
    definirCarregando(botao, true, "Salvando…");
    try {
      await executar();
      form.reset();
      form.classList.remove("was-validated");
      aposSucesso?.();
      mostrarToast(sucesso);
    } catch (err) {
      mostrarToast(mensagemDeErro(err), "danger");
    } finally {
      definirCarregando(botao, false);
      this.ocupado = false;
      this.renderizarDisciplinas(); // reavalia o estado do botão "Salvar disciplina"
    }
  }

  editarPeriodo(id) {
    const p = this.estado.periodos.find((x) => x.id === id);
    if (!p) return;
    this.$("#per-id").value = p.id;
    this.$("#per-semestre").value = p.semestre;
    this.$("#per-inicio").value = paraInputDatetimeLocal(p.data_inicio);
    this.$("#per-fim").value = paraInputDatetimeLocal(p.data_fim);
    this.$("#per-ativo").checked = Boolean(p.ativo);
    this.$("#titulo-form-periodo").textContent = `Editar período ${p.semestre}`;
    this.$("#per-salvar").textContent = "Salvar alterações";
    this.$("#per-cancelar").classList.remove("d-none");
    this.$("#form-periodo").classList.remove("was-validated");
    this.$("#form-periodo").scrollIntoView({ behavior: "smooth", block: "nearest" });
    this.$("#per-semestre").focus();
  }

  sairDaEdicaoDePeriodo() {
    this.$("#form-periodo").reset();
    this.$("#form-periodo").classList.remove("was-validated");
    this.$("#per-id").value = "";
    this.$("#titulo-form-periodo").textContent = "Novo período";
    this.$("#per-salvar").textContent = "Salvar período";
    this.$("#per-cancelar").classList.add("d-none");
  }

  async alternarPeriodo(botao) {
    if (this.ocupado) return;
    const p = this.estado.periodos.find((x) => x.id === botao.dataset.id);
    if (!p) return;
    const desativar = Boolean(p.ativo);

    if (desativar) {
      const ok = await confirmar({
        titulo: `Desativar o período ${p.semestre}?`,
        mensagem: "Os alunos deixam de poder se matricular e cancelar. Você pode ativá-lo de novo depois.",
        rotuloConfirmar: "Desativar período",
        variante: "danger",
      });
      if (!ok) return;
    }

    this.ocupado = true;
    definirCarregando(botao, true, "Salvando…");
    try {
      await this.acoes.salvarPeriodo({
        id: p.id,
        semestre: p.semestre,
        dataInicio: p.data_inicio,
        dataFim: p.data_fim,
        ativo: !desativar,
      });
      mostrarToast(desativar ? `Período ${p.semestre} desativado.` : `Período ${p.semestre} ativado.`);
    } catch (err) {
      mostrarToast(mensagemDeErro(err), "danger");
    } finally {
      definirCarregando(botao, false);
      this.ocupado = false;
    }
  }

  // ---------------------------------------------------------------- tabelas
  atualizarContagem(id, n) {
    const el = this.$(`#contagem-${id}`);
    if (el) el.textContent = String(n);
  }

  renderizarPeriodos() {
    const { periodos } = this.estado;
    this.atualizarContagem("periodos", periodos.length);
    this.$("#sec-periodos").innerHTML = renderDataTable({
      rotulo: "Períodos de matrícula",
      linhas: periodos,
      vazio: {
        icone: "calendar-plus",
        titulo: "Nenhum período criado",
        descricao: "Preencha o formulário ao lado para abrir o primeiro período de matrículas.",
      },
      colunas: [
        { titulo: "Semestre", cabecalhoDeLinha: true, render: (p) => esc(p.semestre) },
        { titulo: "Início", render: (p) => esc(formatarDataHora(p.data_inicio)) },
        { titulo: "Término", render: (p) => esc(formatarDataHora(p.data_fim)) },
        { titulo: "Situação", render: (p) => badgeSituacaoPeriodo(situacaoPeriodo(p)) },
        {
          titulo: "Ações",
          classe: "text-end text-nowrap",
          render: (p) => `
            <button type="button" class="btn btn-sm btn-outline-secondary" data-acao="editar-periodo" data-id="${esc(p.id)}"
              aria-label="Editar período ${esc(p.semestre)}">Editar</button>
            <button type="button" class="btn btn-sm ${p.ativo ? "btn-outline-danger" : "btn-outline-primary"}" data-acao="alternar-periodo" data-id="${esc(p.id)}"
              aria-label="${p.ativo ? "Desativar" : "Ativar"} período ${esc(p.semestre)}">${p.ativo ? "Desativar" : "Ativar"}</button>`,
        },
      ],
    });
  }

  renderizarCursos() {
    const { cursos } = this.estado;
    this.atualizarContagem("cursos", cursos.length);
    this.$("#sec-cursos").innerHTML = renderDataTable({
      rotulo: "Cursos cadastrados",
      linhas: cursos,
      vazio: {
        icone: "mortarboard",
        titulo: "Nenhum curso cadastrado",
        descricao: "Cadastre um curso antes de criar disciplinas.",
      },
      colunas: [
        { titulo: "Curso", cabecalhoDeLinha: true, render: (c) => esc(c.nome) },
        { titulo: "Créditos", classe: "text-end", render: (c) => esc(c.creditos) },
      ],
    });
  }

  renderizarDisciplinas() {
    const { disciplinas, cursos } = this.estado;
    this.atualizarContagem("disciplinas", disciplinas.length);

    const select = this.$("#disc-curso");
    const atual = select.value;
    select.innerHTML =
      `<option value="">Selecione o curso</option>` +
      cursos.map((c) => `<option value="${esc(c.id)}">${esc(c.nome)} (${esc(c.creditos)} créd.)</option>`).join("");
    if (cursos.some((c) => c.id === atual)) select.value = atual;

    const semCurso = cursos.length === 0;
    this.$("#disc-salvar").disabled = semCurso;
    if (semCurso) {
      renderizarAlerta(this.$("#disc-aviso-sem-curso"), {
        tipo: "warning",
        mensagem: "Cadastre um curso na aba Cursos para poder criar disciplinas.",
      });
    } else {
      limparAlerta(this.$("#disc-aviso-sem-curso"));
    }

    this.$("#sec-disciplinas").innerHTML = renderDataTable({
      rotulo: "Disciplinas cadastradas",
      linhas: disciplinas,
      vazio: {
        icone: "journal-plus",
        titulo: "Nenhuma disciplina cadastrada",
        descricao: "Use o formulário ao lado para criar a primeira disciplina.",
      },
      colunas: [
        { titulo: "Código", cabecalhoDeLinha: true, render: (d) => esc(d.codigo) },
        { titulo: "Disciplina", render: (d) => esc(d.nome) },
        { titulo: "Curso", render: (d) => esc(d.courses?.nome ?? "—") },
        { titulo: "Professor", render: (d) => esc(d.profiles?.nome ?? "A definir") },
        { titulo: "Status", render: (d) => badgeStatusDisciplina(d.status) },
      ],
    });
  }

  // ---------------------------------------------------------------- consolidação
  renderizarSeletorPeriodo() {
    const select = this.$("#cons-periodo");
    const atual = select.value;
    const { periodos } = this.estado;
    select.innerHTML = periodos.length
      ? periodos.map((p) => `<option value="${esc(p.id)}">${esc(p.semestre)}</option>`).join("")
      : `<option value="">Nenhum período</option>`;
    if (periodos.some((p) => p.id === atual)) select.value = atual;
  }

  get periodoSelecionado() {
    return this.estado.periodos.find((p) => p.id === this.$("#cons-periodo").value) ?? null;
  }

  /** Só consolida depois que o período começou e terminou (janela vencida ou desativado). */
  podeConsolidar(periodo) {
    if (!periodo) return false;
    const { inicio, fim } = intervaloPeriodo(periodo);
    const agora = Date.now();
    return agora >= new Date(inicio).getTime() && (agora > new Date(fim).getTime() || !periodo.ativo);
  }

  previsao(disciplina, total) {
    return new Disciplina({
      minimoAlunos: disciplina.minimo_alunos ?? undefined,
    }).avaliarStatusFinal(total);
  }

  resumoPrevisto() {
    let canceladas = 0;
    let ativas = 0;
    for (const d of this.estado.disciplinas) {
      const total = this.ocupacao?.[d.id] ?? 0;
      if (this.previsao(d, total) === STATUS_DISCIPLINA.CANCELADA) canceladas++;
      else ativas++;
    }
    return { canceladas, ativas };
  }

  async carregarOcupacao() {
    const periodo = this.periodoSelecionado;
    if (!periodo || !this.acoes.carregarOcupacao) return;
    const token = ++this.tokenOcupacao;
    try {
      const mapa = await this.acoes.carregarOcupacao(periodo.id);
      if (token !== this.tokenOcupacao) return; // o usuário trocou de período no meio
      this.ocupacao = mapa;
      this.renderizarConsolidacao();
    } catch (err) {
      mostrarToast(mensagemDeErro(err), "danger");
    }
  }

  renderizarConsolidacao() {
    const periodo = this.periodoSelecionado;
    const botao = this.$("#btn-consolidar");
    const aviso = this.$("#cons-aviso");
    const tabela = this.$("#cons-tabela");

    if (!periodo) {
      botao.disabled = true;
      limparAlerta(aviso);
      tabela.innerHTML = renderEmptyState({
        icone: "calendar-plus",
        titulo: "Crie um período primeiro",
        descricao: "A consolidação avalia as turmas de um período de matrículas.",
      });
      return;
    }

    const pode = this.podeConsolidar(periodo);
    botao.disabled = !pode || !this.ocupacao;
    if (pode) {
      limparAlerta(aviso);
    } else {
      renderizarAlerta(aviso, {
        tipo: "info",
        mensagem: "Este período ainda está em andamento ou não começou. A consolidação fica disponível quando o prazo terminar ou o período for desativado.",
      });
    }

    if (!this.ocupacao) {
      tabela.innerHTML = `<div class="sm-carregando" role="status"><span class="spinner-border spinner-border-sm" aria-hidden="true"></span>Contando inscritos…</div>`;
      return;
    }

    tabela.innerHTML = renderDataTable({
      rotulo: `Resultado previsto da consolidação de ${periodo.semestre}`,
      linhas: this.estado.disciplinas,
      vazio: { icone: "journal-x", titulo: "Nenhuma disciplina para consolidar" },
      colunas: [
        { titulo: "Disciplina", cabecalhoDeLinha: true, render: (d) => `<span class="sm-disc-codigo">${esc(d.codigo)}</span><br>${esc(d.nome)}` },
        {
          titulo: "Inscritos",
          classe: "sm-col-meter",
          render: (d) =>
            renderOccupancyMeter({
              inscritos: this.ocupacao[d.id] ?? 0,
              capacidade: d.capacidade_maxima,
              minimo: d.minimo_alunos,
            }),
        },
        { titulo: "Status atual", render: (d) => badgeStatusDisciplina(d.status) },
        {
          titulo: "Após consolidar",
          render: (d) => badgeStatusDisciplina(this.previsao(d, this.ocupacao[d.id] ?? 0)),
        },
      ],
    });
  }

  async consolidar() {
    const periodo = this.periodoSelecionado;
    if (!periodo || this.ocupado || !this.ocupacao) return;

    const { canceladas, ativas } = this.resumoPrevisto();
    const ok = await confirmar({
      titulo: `Consolidar as turmas de ${periodo.semestre}?`,
      mensagem: `${plural(canceladas, "turma será cancelada", "turmas serão canceladas")} por ter menos de ${DISCIPLINA_REGRAS.MINIMO_ALUNOS_ATIVA} inscritos e ${plural(ativas, "ficará ativa", "ficarão ativas")}. O status de todas as disciplinas será atualizado e o sistema não desfaz essa ação.`,
      rotuloConfirmar: "Consolidar turmas",
      variante: "warning",
    });
    if (!ok) return;

    const botao = this.$("#btn-consolidar");
    this.ocupado = true;
    definirCarregando(botao, true, "Consolidando…");
    try {
      const resultados = await this.acoes.consolidar(periodo.id);
      const canc = resultados.filter((r) => r.novoStatus === STATUS_DISCIPLINA.CANCELADA).length;
      mostrarToast(`Turmas consolidadas: ${resultados.length - canc} ativas e ${canc} canceladas.`);
    } catch (err) {
      mostrarToast(mensagemDeErro(err), "danger");
    } finally {
      definirCarregando(botao, false);
      this.ocupado = false;
      this.renderizarConsolidacao();
    }
  }
}
