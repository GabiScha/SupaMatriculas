## [23/11/2026] — Estruturação Arquitetural e Setup Inicial

### Decisões Tomadas

- Arquitetura escolhida: MVC + Services + camada de UI Components reutilizáveis.
- Navegação: Múltiplas páginas HTML.
- Backend/Auth: Supabase (PostgreSQL + Auth via supabase-js).
- Abordagem de qualidade: Definir casos de teste e critérios de aceite antes da implementação do código.

### O que foi feito

- Definição da árvore de diretórios e responsabilidade de cada camada.

### Próximos passos / Pendências

- Modelar Diagrama de Casos de Uso e Histórias de Usuário no README.md.
- Estruturar Diagrama de Classes.
- Iniciar estruturação de casos de testes.

## [24/11/2026] — Modelagem UML, Documentação no README e Especificação de Casos de Teste

### Decisões Tomadas

- Centralização de todos os diagramas em Mermaid no arquivo `docs/modelagem.md` com controle de versão e link no `README.md`.
- Organização dos testes inicialmente em (`tests/casos-de-teste.md`).

### O que foi feito

- Criação do `docs/modelagem.md` (v1.0) contendo Diagrama de Casos de Uso, Modelo Arquitetural (MVC + Services + Supabase), Diagrama de Classes e Modelagem de Dados (`erDiagram`).
- Adaptação do template oficial para o `README.md` do **SupaMatriculas**, incluindo as Histórias de Usuário (HU01 a HU08), estrutura de pastas e links para a documentação.
- Levantamento e documentação dos cenários de teste (CT01 a CT13) cobrindo autenticação, limites de matrícula, lotação, período, quórum mínimo, cobrança e consulta de turmas.

### Próximos passos / Pendências

- Implementar a suíte de testes unitários em `tests/unit/` antes da codificação das regras de negócio.
- Criar os stubs dos módulos/classes em `js/` alinhados ao Diagrama de Classes.

## [25/11/2026] — Implementação da Suíte de Testes Unitários

### Decisões Tomadas

- Adoção do runner nativo do Node.js (`node:test` e `node:assert/strict`) para manter os testes unitários leves e sem dependências externas desnecessárias.
- Divisão da suíte de testes unitários em três módulos focados nas regras críticas de negócio (`matriculaLimites.test.js`, `disciplinaCapacidade.test.js` e `periodoMatricula.test.js`).

### O que foi feito

- Criação dos testes de limites de matrícula do aluno (até 4 disciplinas obrigatórias como 1 opção e até 2 optativas como alternativas, desconsiderando matrículas canceladas).
- Criação dos testes de capacidade e quórum da disciplina (bloqueio/encerramento ao atingir 60 alunos e consolidação ao fim do período: cancelada com menos de 3 alunos e ativa com 3 ou mais).
- Criação dos testes de janela do período de matrículas (bloqueando operações fora do intervalo de datas ou quando o período estiver inativo).

### Próximos passos / Pendências

- Criar os stubs iniciais das classes e módulos em `js/` alinhados ao Diagrama de Classes.
- Conectar os testes unitários aos módulos reais da camada de domínio (`js/models/` e `js/utils/`).

## [29/11/2026] — Implementação Completa do Back-end, Integração Supabase, Testes

### Decisões Tomadas

- Separação entre regras simples nas entidades de domínio (`Disciplina` e `PeriodoMatricula`) e regras compostas em `js/utils/regrasMatricula.js` (limites de 4 obrigatórias / 2 optativas, período vigente, vaga disponível e bloqueio de matrícula duplicada).
- Reabertura automática de disciplinas encerradas por lotação caso ocorra cancelamento dentro do período ativo, mantendo o total de inscritos abaixo de 60.
- Criação de páginas HTML mínimas com Bootstrap 5 (`index.html`, `pages/secretaria.html`, `pages/aluno.html` e `pages/professor.html`) para validar todo o fluxo com o Supabase antes da etapa de UI/UX.

### O que foi feito

- Implementação das regras de negócio em `js/models/Disciplina.js`, `js/models/PeriodoMatricula.js` e `js/utils/regrasMatricula.js`.
- Correção do nome do arquivo `Disciplina.js` em `js/models/` para resolver erro de carregamento de módulo ES6.
- Criação do banco de dados no Supabase (tabelas `profiles`, `courses`, `subjects`, `enrollment_periods`, `enrollments` e `billing_notifications`, constraints) e vinculação dos usuários de teste (`aluno`, `professor` e `secretaria`).
- Implementação completa das camadas `js/services/` (`supabaseClient`, `authService`, `curriculumService`, `enrollmentService`, `billingService`) e `js/controllers/` (`authController`, `studentController`, `professorController`, `secretaryController`).
- Conexão da suíte de testes unitários (`tests/unit/`) aos módulos reais de domínio e validação manual completa dos fluxos de login, cadastro de currículo/período, matrícula, cancelamento, notificação de cobrança, consulta de turmas e consolidação ao fim do período.

### Próximos passos / Pendências

- Desenvolver a camada visual completa (`components/`, `views/` e estilos customizados com Bootstrap 5) substituindo as telas de teste.
- Atualizar `docs/modelagem.md` e `README.md` com o histórico final de evolução e capturas de tela da interface pronta.
