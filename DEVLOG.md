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
