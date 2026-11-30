import { STATUS_MATRICULA, MATRICULA_LIMITES } from "../config/constants.js";
import { contarMatriculasAtivasPorTipo } from "../utils/regrasMatricula.js";
import { esc } from "../utils/dom.js";
import { mensagemDeErro } from "../utils/erros.js";
import { definirCarregando } from "../utils/dom.js";
import { formatarDataHora, normalizarBusca, plural, primeiroNome } from "../utils/formatadores.js";
import { renderGradeSlots } from "../../components/GradeSlots.js";
import { renderDisciplinaItem } from "../../components/DisciplinaItem.js";
import { renderPeriodoBanner } from "../../components/PeriodoBanner.js";
import { renderEmptyState } from "../../components/EmptyState.js";
import { mostrarToast } from "../../components/Feedback.js";
import { confirmar } from "../../components/ConfirmModal.js";

/**
 * View do painel do aluno.
 * Interface esperada pelo StudentController: renderizarPainel(estado) e aoNotificarCobranca(notificacao).
 * As ações do usuário saem por vincularAcoes({ matricular, cancelar, notificar }).
 */
export class StudentView {
  constructor({ raiz, perfil }) {
    this.raiz = raiz;
    this.perfil = perfil;
    this.estado = null;
    this.notificacao = null;
    this.filtro = "";
    this.acoes = {};
    this.ocupado = false;
    this.montado = false;
  }

  get periodoId() {
    return this.estado?.periodo?.id ?? null;
  }

  vincularAcoes(acoes) {
    this.acoes = acoes;
  }

  // ---------------------------------------------------------------- interface do controller
  renderizarPainel(estado) {
    this.estado = estado;
    if (!this.montado) this.montar();
    this.renderizarPeriodo();
    this.renderizarGrade();
    this.renderizarCobranca();
    this.renderizarCatalogo();
  }

  aoNotificarCobranca(notificacao) {
    this.notificacao = notificacao;
    this.renderizarCobranca();
    mostrarToast(`Cobranças notificadas: ${plural(Number(notificacao.total_disciplinas), "disciplina", "disciplinas")}.`);
  }

  /** Última notificação já enviada neste período (carregada pela página). */
  definirNotificacao(notificacao) {
    this.notificacao = notificacao;
    if (this.montado) this.renderizarCobranca();
  }

  // ---------------------------------------------------------------- montagem
  montar() {
    this.montado = true;
    this.raiz.setAttribute("aria-busy", "false");
    const nome = primeiroNome(this.perfil?.nome) || "aluno";

    this.raiz.innerHTML = `
      <header class="sm-page-header">
        <h1>Olá, ${esc(nome)}</h1>
        <p class="sm-page-sub">Monte sua grade com até ${MATRICULA_LIMITES.MAX_OBRIGATORIAS} disciplinas de 1ª opção e até ${MATRICULA_LIMITES.MAX_OPTATIVAS} alternativas.${
          this.perfil?.matricula ? ` Matrícula ${esc(this.perfil.matricula)}.` : ""
        }</p>
      </header>
      <div id="aluno-periodo" class="mb-4"></div>
      <div class="row g-4">
        <aside class="col-lg-4 order-lg-2" aria-label="Minha grade e cobrança">
          <div class="sm-sticky">
            <section class="sm-panel" aria-labelledby="titulo-grade">
              <h2 id="titulo-grade" class="sm-panel-titulo">Minha grade</h2>
              <div id="aluno-grade"></div>
            </section>
            <section class="sm-panel mt-3" aria-labelledby="titulo-cobranca">
              <h2 id="titulo-cobranca" class="sm-panel-titulo">Cobrança do semestre</h2>
              <div id="aluno-cobranca"></div>
            </section>
          </div>
        </aside>
        <section class="col-lg-8 order-lg-1" aria-labelledby="titulo-catalogo">
          <div class="sm-panel">
            <div class="sm-catalogo-topo">
              <h2 id="titulo-catalogo" class="sm-panel-titulo mb-0">Disciplinas do semestre</h2>
              <div class="sm-busca">
                <label class="visually-hidden" for="filtro-disciplinas">Buscar disciplina por código ou nome</label>
                <input id="filtro-disciplinas" type="search" class="form-control" placeholder="Buscar por código ou nome" autocomplete="off" />
              </div>
            </div>
            <p id="catalogo-contagem" class="visually-hidden" aria-live="polite"></p>
            <div id="aluno-catalogo"></div>
          </div>
        </section>
      </div>`;

    this.raiz.addEventListener("click", (e) => {
      const botao = e.target.closest("[data-acao]");
      if (botao && this.raiz.contains(botao) && !botao.disabled) this.tratarAcao(botao);
    });

    this.raiz.querySelector("#filtro-disciplinas").addEventListener("input", (e) => {
      this.filtro = e.target.value;
      this.renderizarCatalogo();
    });
  }

  // ---------------------------------------------------------------- dados derivados
  get periodoAberto() {
    return this.estado?.periodo?.estaAberto?.() ?? false;
  }

  /** Matrículas ativas já normalizadas (o back-end entrega snake_case). */
  get matriculasAtivas() {
    return (this.estado?.matriculas ?? [])
      .filter((m) => m.status === STATUS_MATRICULA.MATRICULADO)
      .map((m) => ({
        id: m.id,
        disciplinaId: m.subject_id ?? m.subjects?.id,
        tipoOpcao: m.tipo_opcao,
        status: m.status,
        disciplina: m.subjects ?? {},
      }));
  }

  nomeDaDisciplina(id) {
    return this.estado?.disciplinas?.find((d) => d.id === id)?.nome ?? "disciplina";
  }

  // ---------------------------------------------------------------- renderização por região
  renderizarPeriodo() {
    this.raiz.querySelector("#aluno-periodo").innerHTML = renderPeriodoBanner(this.estado.periodo);
  }

  renderizarGrade() {
    const podeCancelar = this.periodoAberto;
    this.raiz.querySelector("#aluno-grade").innerHTML =
      renderGradeSlots({ matriculas: this.matriculasAtivas, podeCancelar }) +
      (podeCancelar ? "" : `<p class="sm-nota mb-0">Cancelamentos só são possíveis durante o período de matrículas.</p>`);
  }

  renderizarCobranca() {
    const alvo = this.raiz.querySelector("#aluno-cobranca");
    const total = this.matriculasAtivas.length;
    const n = this.notificacao;
    const semPeriodo = !this.estado.periodo;

    let texto;
    let rotulo = "Notificar cobranças";
    let variante = "btn-primary";
    let desabilitado = false;

    if (semPeriodo) {
      texto = "Disponível quando houver um período de matrículas ativo.";
      desabilitado = true;
    } else if (total === 0) {
      texto = "Matricule-se em pelo menos uma disciplina para notificar as cobranças.";
      desabilitado = true;
    } else if (!n) {
      texto = `Quando sua grade estiver pronta, avise o sistema de cobranças. Serão enviadas ${plural(total, "disciplina", "disciplinas")}.`;
    } else if (Number(n.total_disciplinas) === total) {
      texto = `Cobranças notificadas em ${formatarDataHora(n.notified_at)} com ${plural(total, "disciplina", "disciplinas")}.`;
      rotulo = "Notificar novamente";
      variante = "btn-outline-primary";
    } else {
      texto = `Sua grade mudou desde a última notificação (${plural(Number(n.total_disciplinas), "disciplina", "disciplinas")}). Notifique de novo para atualizar a cobrança.`;
    }

    alvo.innerHTML = `
      <p class="sm-nota">${esc(texto)}</p>
      <button type="button" class="btn ${variante} w-100" data-acao="notificar" ${desabilitado ? "disabled" : ""}>
        <i class="bi bi-receipt me-1" aria-hidden="true"></i>${rotulo}
      </button>`;
  }

  renderizarCatalogo() {
    const { disciplinas = [], inscritosPorDisciplina = {} } = this.estado;
    const termo = normalizarBusca(this.filtro);
    const ativas = this.matriculasAtivas;
    const contagem = contarMatriculasAtivasPorTipo(ativas);
    const vagasLivres = {
      obrigatoria: contagem.obrigatorias < MATRICULA_LIMITES.MAX_OBRIGATORIAS,
      optativa: contagem.optativas < MATRICULA_LIMITES.MAX_OPTATIVAS,
    };
    const porDisciplina = new Map(ativas.map((m) => [m.disciplinaId, m]));

    const lista = disciplinas
      .filter((d) => !termo || normalizarBusca(`${d.codigo} ${d.nome}`).includes(termo))
      .sort((a, b) => Number(a.status === "cancelada") - Number(b.status === "cancelada"));

    const alvo = this.raiz.querySelector("#aluno-catalogo");
    if (!disciplinas.length) {
      alvo.innerHTML = renderEmptyState({
        icone: "journal-x",
        titulo: "Nenhuma disciplina cadastrada",
        descricao: "A Secretaria ainda não publicou disciplinas para este semestre.",
      });
    } else if (!lista.length) {
      alvo.innerHTML = renderEmptyState({
        icone: "search",
        titulo: "Nenhuma disciplina encontrada",
        descricao: "Tente buscar por outro código ou nome.",
      });
    } else {
      alvo.innerHTML = `<div class="sm-disc-lista">${lista
        .map((d) =>
          renderDisciplinaItem(d, {
            inscritos: inscritosPorDisciplina[d.id],
            matriculaAtiva: porDisciplina.get(d.id) ?? null,
            periodoAberto: this.periodoAberto,
            vagasLivres,
          }),
        )
        .join("")}</div>`;
    }

    this.raiz.querySelector("#catalogo-contagem").textContent = termo
      ? `${plural(lista.length, "disciplina encontrada", "disciplinas encontradas")}.`
      : "";
  }

  // ---------------------------------------------------------------- ações do usuário
  async tratarAcao(botao) {
    if (this.ocupado) return;
    const { acao, disciplinaId, tipo, matriculaId, nome } = botao.dataset;

    if (acao === "cancelar") {
      const ok = await confirmar({
        titulo: "Cancelar matrícula?",
        mensagem: `Você vai cancelar a matrícula em ${nome}. A vaga volta para a turma e você pode escolher outra disciplina enquanto o período estiver aberto.`,
        rotuloConfirmar: "Cancelar matrícula",
        variante: "danger",
      });
      if (!ok) return;
    }

    this.definirOcupado(true);
    definirCarregando(botao, true, acao === "notificar" ? "Notificando…" : "Aguarde…");
    try {
      if (acao === "matricular") {
        await this.acoes.matricular(disciplinaId, tipo);
        mostrarToast(`Matrícula realizada: ${this.nomeDaDisciplina(disciplinaId)}.`);
      } else if (acao === "cancelar") {
        await this.acoes.cancelar(matriculaId);
        mostrarToast("Matrícula cancelada.");
      } else if (acao === "notificar") {
        await this.acoes.notificar(); // o toast sai em aoNotificarCobranca()
      }
    } catch (err) {
      mostrarToast(mensagemDeErro(err), "danger");
    } finally {
      definirCarregando(botao, false);
      this.definirOcupado(false);
    }
  }

  definirOcupado(flag) {
    this.ocupado = flag;
    this.raiz.classList.toggle("sm-ocupado", flag);
    this.raiz.setAttribute("aria-busy", String(flag));
  }
}
