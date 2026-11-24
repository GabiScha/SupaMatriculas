# Casos de Teste — Sistema de Matrículas

## 1. Autenticação e Perfis

- **CT01 — Login válido por perfil:** Usuário com senha válida realiza login e é direcionado conforme seu perfil (Aluno, Professor ou Secretaria)[cite: 1, 2].
- **CT02 — Login com senha inválida:** Usuário informa senha incorreta; o login é recusado e uma mensagem de erro é exibida[cite: 1, 2].

## 2. Regras de Matrícula e Cancelamento

- **CT03 — 4ª disciplina obrigatória (1ª opção):** Aluno dentro do período ativo com 3 obrigatórias consegue matricular na 4ª.
- **CT04 — Bloqueio da 5ª obrigatória:** Aluno com 4 obrigatórias não consegue adicionar uma 5ª disciplina como 1ª opção.
- **CT05 — 2ª disciplina optativa (alternativa):** Aluno dentro do período ativo com 1 optativa consegue matricular na 2ª.
- **CT06 — Bloqueio da 3ª optativa:** Aluno com 2 optativas não consegue adicionar uma 3ª disciplina alternativa.
- **CT07 — Limite de 60 alunos na disciplina:** Disciplina com 60 inscritos encerra novas matrículas e bloqueia a 61ª inscrição[cite: 1].
- **CT08 — Cancelamento dentro do período:** Aluno matriculado cancela uma disciplina enquanto o período está aberto e a vaga volta a ficar disponível[cite: 1].
- **CT09 — Operação fora do período:** Tentativa de matricular ou cancelar fora do período de matrículas é bloqueada[cite: 1].

## 3. Encerramento do Período, Cobrança e Turmas

- **CT10 — Disciplina cancelada (< 3 alunos):** Ao fim do período, disciplina com 2 inscritos é marcada como cancelada[cite: 1].
- **CT11 — Disciplina ativa (>= 3 alunos):** Ao fim do período, disciplina com 3 inscritos permanece ativa para o semestre seguinte[cite: 1].
- **CT12 — Notificação ao sistema de cobranças:** Ao confirmar inscrição no semestre, o sistema de cobranças é notificado para cobrança das disciplinas do semestre.
- **CT13 — Consulta de alunos pelo professor:** Professor acessa sua disciplina e visualiza os alunos matriculados nela[cite: 2].
