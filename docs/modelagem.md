# Modelagem do Sistema — Sistema de Matrículas

## 1. Modelo de Análise — Diagrama de Casos de Uso

### Versão 1.0

```mermaid
flowchart LR
    Aluno(["Aluno"])
    Professor(["Professor"])
    Secretaria(["Secretaria"])
    Cobrancas(["Sistema de Cobranças"])

    subgraph SistemaMatriculas["Sistema de Matrículas"]
        UC01["UC01: Autenticar Usuário"]
        UC02["UC02: Gerenciar Cursos e Disciplinas"]
        UC03["UC03: Gerenciar Período de Matrículas"]
        UC04["UC04: Realizar Matrícula em Disciplinas"]
        UC05["UC05: Cancelar Matrícula"]
        UC06["UC06: Notificar Sistema de Cobranças"]
        UC07["UC07: Consultar Alunos por Disciplina"]
        UC08["UC08: Consolidar Disciplinas ao Fim do Período"]
    end

    Aluno --> UC01
    Aluno --> UC04
    Aluno --> UC05

    Professor --> UC01
    Professor --> UC07

    Secretaria --> UC01
    Secretaria --> UC02
    Secretaria --> UC03
    Secretaria --> UC08

    UC04 -.->|"<<include>>"| UC06
    UC06 --> Cobrancas
```

## 2. Modelo Arquitetural (MVC + Services + Components + Supabase)

### Versão 1.2

```mermaid
flowchart TB
    subgraph Client["Frontend (HTML5 + CSS3 + Bootstrap 5 + JS ES6+)"]
        Pages["Pages HTML (index, aluno, professor, secretaria)"]
        EntryJS["Entry Points (js/pages/*.page.js & pageShell.js)"]
        Components["Components (components/*.js)"]
        Views["Views (js/views/*.js)"]
        Controllers["Controllers (js/controllers/*.js)"]
        Models["Models & Utils (js/models/*.js, regrasMatricula.js)"]
        Services["Services (js/services/*.js)"]
        Styles["Styles (assets/css/*.css)"]
    end

    subgraph Cloud["Backend-as-a-Service (Supabase)"]
        Auth["Supabase Auth (Login e Sessão)"]
        DB["PostgreSQL (Tabelas, Constraints e RLS)"]
    end

    Billing["Sistema de Cobranças (Notificação Semestral)"]

    Pages --> EntryJS
    Pages --> Styles
    EntryJS --> Views
    EntryJS --> Controllers
    Views --> Components
    Views --> Controllers
    Controllers --> Models
    Controllers --> Services
    Services <-->|supabase-js| Auth
    Services <-->|supabase-js| DB
    Services -.->|Notifica Inscrição| Billing
```

## 3. Projeto Estrutural — Diagrama de Classes

### Versão 1.1 — Entidades de Domínio (`js/models/`)

```mermaid
classDiagram
    class Usuario {
        +string id
        +string nome
        +string email
        +string papel
        +autenticar(senha) boolean
    }

    class Aluno {
        +string matricula
        +matricularDisciplina(disciplinaId, tipoOpcao) boolean
        +cancelarMatricula(matriculaId) boolean
    }

    class Professor {
        +string departamento
        +consultarAlunosDisciplina(disciplinaId) array
    }

    class Secretaria {
        +criarCurso(nome, creditos) Curso
        +cadastrarDisciplina(dados) Disciplina
        +gerenciarPeriodo(dataInicio, dataFim, ativo) PeriodoMatricula
        +consolidarDisciplinas(periodoId) array
    }

    class Curso {
        +string id
        +string nome
        +number creditos
    }

    class Disciplina {
        +string id
        +string cursoId
        +string professorId
        +string nome
        +number capacidadeMaxima
        +number minimoAlunos
        +string status
        +possuiVaga(totalMatriculados) boolean
        +avaliarStatusFinal(totalMatriculados) string
    }

    class PeriodoMatricula {
        +string id
        +string semestre
        +string dataInicio
        +string dataFim
        +boolean ativo
        +estaAberto(dataReferencia) boolean
    }

    class Matricula {
        +string id
        +string alunoId
        +string disciplinaId
        +string periodoId
        +string tipoOpcao
        +string status
    }

    Usuario <|-- Aluno
    Usuario <|-- Professor
    Usuario <|-- Secretaria
    Curso "1" --> "*" Disciplina
    Professor "1" --> "*" Disciplina
    Aluno "1" --> "*" Matricula
    Disciplina "1" --> "*" Matricula
    PeriodoMatricula "1" --> "*" Matricula
```

### Versão 1.2 — Camadas de Aplicação e Apresentação (`js/controllers/`, `js/services/`, `js/views/`, `js/pages/`)

```mermaid
classDiagram
    class AuthController {
        -AuthService authService
        -AuthView authView
        +inicializar() Promise~void~
        +realizarLogin(email, senha) Promise~void~
        +realizarLogout() Promise~void~
    }

    class StudentController {
        -CurriculumService curriculumService
        -EnrollmentService enrollmentService
        -BillingService billingService
        -StudentView studentView
        +carregarPainelAluno(alunoId) Promise~void~
        +matricularEmDisciplina(alunoId, disciplinaId, tipoOpcao) Promise~void~
        +cancelarMatricula(alunoId, matriculaId) Promise~void~
        +confirmarInscricaoSemestre(alunoId, periodoId) Promise~void~
    }

    class ProfessorController {
        -CurriculumService curriculumService
        -EnrollmentService enrollmentService
        -ProfessorView professorView
        +carregarDisciplinasProfessor(professorId) Promise~void~
        +carregarAlunosDaDisciplina(disciplinaId) Promise~void~
    }

    class SecretaryController {
        -CurriculumService curriculumService
        -EnrollmentService enrollmentService
        -SecretaryView secretaryView
        +carregarPainelSecretaria() Promise~void~
        +cadastrarCurso(dadosCurso) Promise~void~
        +cadastrarDisciplina(dadosDisciplina) Promise~void~
        +salvarPeriodoMatricula(dadosPeriodo) Promise~void~
        +consolidarTurmasAoFimDoPeriodo(periodoId) Promise~void~
    }

    class AuthService {
        +login(email, senha) Promise~object~
        +logout() Promise~void~
        +obterSessaoAtual() Promise~object~
        +buscarPerfil(usuarioId) Promise~object~
    }

    class CurriculumService {
        +listarCursos() Promise~array~
        +criarCurso(dadosCurso) Promise~object~
        +listarDisciplinas(filtros) Promise~array~
        +criarDisciplina(dadosDisciplina) Promise~object~
        +atualizarStatusDisciplina(disciplinaId, novoStatus) Promise~object~
        +obterPeriodoAtivo() Promise~object~
        +salvarPeriodoMatricula(dadosPeriodo) Promise~object~
    }

    class EnrollmentService {
        +listarMatriculasDoAluno(alunoId, periodoId) Promise~array~
        +contarInscritosDisciplina(disciplinaId, periodoId) Promise~number~
        +registrarMatricula(dadosMatricula) Promise~object~
        +cancelarMatricula(matriculaId) Promise~object~
        +listarAlunosPorDisciplina(disciplinaId, periodoId) Promise~array~
    }

    class BillingService {
        +notificarInscricaoSemestre(dados) Promise~object~
        +consultarNotificacoesPorAluno(alunoId, periodoId) Promise~array~
    }

    AuthController --> AuthService
    StudentController --> CurriculumService
    StudentController --> EnrollmentService
    StudentController --> BillingService
    ProfessorController --> CurriculumService
    ProfessorController --> EnrollmentService
    SecretaryController --> CurriculumService
    SecretaryController --> EnrollmentService
```

## 4. Modelagem de Dados (Supabase / PostgreSQL)

```mermaid
erDiagram
    PROFILES {
        uuid id PK "FK -> auth.users.id"
        string nome
        string email
        string papel "aluno | professor | secretaria"
        string matricula "Opcional (aluno)"
        string departamento "Opcional (professor)"
        timestamp created_at
    }

    COURSES {
        uuid id PK
        string nome
        int creditos
        timestamp created_at
    }

    SUBJECTS {
        uuid id PK
        uuid course_id FK
        uuid professor_id FK
        string codigo
        string nome
        int capacidade_maxima "Default: 60"
        int minimo_alunos "Default: 3"
        string status "aberta | encerrada | ativa | cancelada"
        timestamp created_at
    }

    ENROLLMENT_PERIODS {
        uuid id PK
        string semestre
        timestamp data_inicio
        timestamp data_fim
        boolean ativo
    }

    ENROLLMENTS {
        uuid id PK
        uuid student_id FK
        uuid subject_id FK
        uuid period_id FK
        string tipo_opcao "obrigatoria | optativa"
        string status "matriculado | cancelado"
        timestamp created_at
    }

    BILLING_NOTIFICATIONS {
        uuid id PK
        uuid student_id FK
        uuid period_id FK
        int total_disciplinas
        string status_notificacao "enviada | pendente"
        timestamp notified_at
    }

    COURSES ||--o{ SUBJECTS : "contém"
    PROFILES ||--o{ SUBJECTS : "ministra (professor)"
    PROFILES ||--o{ ENROLLMENTS : "realiza (aluno)"
    SUBJECTS ||--o{ ENROLLMENTS : "recebe"
    ENROLLMENT_PERIODS ||--o{ ENROLLMENTS : "regula"
    PROFILES ||--o{ BILLING_NOTIFICATIONS : "gera cobrança"
    ENROLLMENT_PERIODS ||--o{ BILLING_NOTIFICATIONS : "refere-se a"
```

## 5. Histórico de Atualizações dos Modelos

- **v1.0 (24/11/2026):** Modelagem inicial de Casos de Uso, Arquitetura, Classes de Domínio e Banco de Dados.
- **v1.1 (25/11/2026):** Inclusão do Diagrama de Classes das camadas de aplicação (`Controllers` e `Services`) alinhado aos stubs estruturados em `js/controllers/` e `js/services/`.
- **v1.2 (30/11/2026):** Atualização do modelo arquitetural e estrutural para refletir a camada de apresentação com Bootstrap 5, componentes reutilizáveis em `components/`, views em `js/views/`, scripts de página em `js/pages/`, estilos em `assets/css/` e regras compostas em `js/utils/regrasMatricula.js`.
