/**
 * Marca do sistema: 4 quadrados cheios (1ª opção) + 2 tracejados (alternativas),
 * o mesmo limite de matrícula que o aluno vê na grade.
 */
export function renderBrandMark({ largura = 24, classe = "sm-brand-mark" } = {}) {
  const altura = Math.round((largura * 15) / 24);
  return `<svg class="${classe}" viewBox="0 0 24 15" width="${largura}" height="${altura}" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="6" height="6" rx="1.2" fill="currentColor"/>
    <rect x="9" y="0" width="6" height="6" rx="1.2" fill="currentColor"/>
    <rect x="18" y="0" width="6" height="6" rx="1.2" fill="currentColor"/>
    <rect x="0" y="9" width="6" height="6" rx="1.2" fill="currentColor"/>
    <rect x="9.6" y="9.6" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 1.4"/>
    <rect x="18.6" y="9.6" width="4.8" height="4.8" rx="1" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 1.4"/>
  </svg>`;
}
