import { esc } from "../js/utils/dom.js";
import { formatarDataHora, intervaloPeriodo } from "../js/utils/formatadores.js";
import { situacaoPeriodo } from "./StatusBadge.js";

/** Faixa que diz ao aluno, logo no topo, se ele pode matricular ou cancelar agora. */
export function renderPeriodoBanner(periodo) {
  const situacao = situacaoPeriodo(periodo);
  const { inicio, fim } = intervaloPeriodo(periodo);
  const sem = periodo?.semestre ?? "";

  const conteudo = {
    aberto: ["ok", "unlock-fill", `Matrículas abertas para ${sem}`, `Você pode se matricular e cancelar até ${formatarDataHora(fim)}.`],
    aguardando: ["aviso", "hourglass-split", `Matrículas de ${sem} ainda não começaram`, `Elas abrem em ${formatarDataHora(inicio)}.`],
    encerrado: ["fechado", "lock-fill", `Período de ${sem} encerrado`, `Matrículas e cancelamentos estão bloqueados desde ${formatarDataHora(fim)}.`],
    inativo: ["fechado", "pause-circle", `Período de ${sem} desativado`, "A Secretaria desativou este período. Matrículas e cancelamentos estão bloqueados."],
    ausente: ["aviso", "calendar-x", "Nenhum período de matrículas ativo", "Você poderá se matricular quando a Secretaria abrir um novo período."],
  }[situacao];

  const [variante, icone, titulo, texto] = conteudo;
  return `
    <div class="sm-periodo sm-periodo-${variante}" role="status">
      <i class="bi bi-${icone}" aria-hidden="true"></i>
      <div><strong>${esc(titulo)}</strong><span>${esc(texto)}</span></div>
    </div>`;
}
