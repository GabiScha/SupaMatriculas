# SupaMatriculas

> Sistema universitário de matrículas para organizar inscrições em disciplinas obrigatórias e optativas, controle de vagas e janelas de matrícula, consulta de turmas por professores e notificação semestral ao sistema de cobranças.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        O <b>SupaMatriculas</b> é uma aplicação web desenvolvida para o Laboratório 03 da disciplina de <b>Desenvolvimento de Interfaces Web (DIW)</b>, no curso de <b>Ciência da Computação da PUC Minas</b> (2º período, turno da manhã, Prof. João Paulo Carneiro Aramuni). O projeto estrutura o fluxo de matrículas universitárias com <b>HTML5, CSS3, JavaScript ES6+ e Bootstrap 5</b> no front-end, aliado ao <b>Supabase (PostgreSQL e Supabase Auth via supabase-js)</b> para autenticação e persistência de dados. A arquitetura segue o padrão <b>MVC + Services</b> com uma camada de <b>UI Components</b> reutilizáveis, entry points por página em <code>js/pages/</code> e documentação/modelagem versionada no repositório.
      </div>
    </td>
    <td>
      <div>
        <img src="https://joaopauloaramuni.github.io/image/cc-puc.jpg" alt="Logo do SupaMatriculas" width="120px"/>
      </div>
    </td>
  </tr>
</table>

---

## 🚧 Status do Projeto

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Bootstrap 5](https://img.shields.io/badge/Bootstrap_5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_Auth-3ECF8E?style=for-the-badge&logo=supabase&logoColor=black)
[![Versão](https://img.shields.io/badge/Vers%C3%A3o-v1.0.0--lab03-blue?style=for-the-badge)](#)
[![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-007ec6?style=for-the-badge)](#licença)

---

## 📚 Índice

- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Histórias de Usuário](#-histórias-de-usuário)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura e Modelagem UML](#-arquitetura-e-modelagem-uml)
- [Modelagem Inicial vs. Protótipo Entregue](#-modelagem-inicial-vs-protótipo-entregue)
- [Instalação e Execução](#-instalação-e-execução)
- [Deploy](#-deploy)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Contribuição](#-contribuição)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis

- 🌐 **Demo Online:** [Acesse a Aplicação Web na Vercel](https://supamatriculas.vercel.app/)
  > 💻 **Descrição:** Aplicação web estática publicada na Vercel, conectada ao Supabase.
- 📐 **Modelagem UML e Banco de Dados:** [Acessar Diagramas de Casos de Uso, Arquitetura, Classes e DER](./docs/modelagem.md)
  > 📚 **Descrição:** Contém os diagramas em Mermaid e o histórico de versões/correções da modelagem do projeto.
- 📄 **Enunciado do Laboratório 03:** [Acessar PDF da Atividade](./docs/laboratorio-03-sistema-de-matriculas.pdf)
  > 📌 **Descrição:** Especificação oficial do Laboratório 03 (DIW — PUC Minas).
- 📓 **Diário de Desenvolvimento:** [Acessar DEVLOG.md](./DEVLOG.md)
  > 📝 **Descrição:** Registro cronológico das decisões arquiteturais, testes e etapas do laboratório.

---

## 📝 Sobre o Projeto

Universidades precisam coordenar a oferta de cursos, disciplinas, vagas e janelas de matrícula sem conflitos de regras ou falta de visibilidade para alunos, professores e secretaria. O **SupaMatriculas** foi desenvolvido para informatizar esse processo no contexto do Laboratório 03 de DIW.

O sistema entrega visões organizadas por perfil — **Aluno**, **Professor** e **Secretaria** — aplicando limites de seleção por disciplina (até 4 obrigatórias como 1ª opção e 2 alternativas/optativas), bloqueio de matrícula duplicada na mesma disciplina ativa, controle de lotação (máximo de 60 inscritos), validação de período de matrícula e cancelamento, avaliação de quórum mínimo (3 alunos) ao término do período, consulta de alunos inscritos pelo professor e notificação ao sistema de cobranças após a inscrição semestral.

---

## 📖 Histórias de Usuário

- **HU01 (Autenticação):** _Como_ usuário do sistema (Aluno, Professor ou Secretaria), _quero_ realizar login com minha senha _para_ acessar as funcionalidades correspondentes ao meu perfil (sem autocadastro público).
- **HU02 (Currículo e Cursos):** _Como_ Secretaria, _quero_ gerenciar cursos (nome e créditos) e disciplinas de cada semestre _para_ compor o currículo disponível.
- **HU03 (Período de Matrículas):** _Como_ Secretaria, _quero_ definir e controlar os períodos de matrícula _para_ permitir inscrições e cancelamentos apenas nas janelas previstas.
- **HU04 (Matrícula em Obrigatórias e Optativas): _Como_ Aluno, _quero_ me matricular em até 4 disciplinas como 1ª opção (obrigatórias) e até 2 alternativas (optativas) durante o período de matrículas _para_ montar minha grade do semestre.
- **HU05 (Cancelamento de Matrícula):** _Como_ Aluno, _quero_ cancelar matrículas feitas anteriormente enquanto o período estiver aberto _para_ alterar minhas escolhas e permitir reabertura de vaga quando aplicável.
- **HU06 (Capacidade e Quórum Mínimo):** _Como_ sistema/universidade, _quero_ encerrar as inscrições de uma disciplina ao atingir 60 alunos e consolidar ao fim do período mantendo ativas as disciplinas com pelo menos 3 alunos inscritos e cancelando as demais _para_ garantir a viabilidade das turmas.
- **HU07 (Notificação de Cobranças):** _Como_ sistema de matrículas, _quero_ notificar o sistema de cobranças quando um aluno se inscreve para um semestre _para_ viabilizar a cobrança das disciplinas daquele semestre.
- **HU08 (Consulta de Alunos por Disciplina):** _Como_ Professor, _quero_ consultar os alunos matriculados em cada disciplina _para_ acompanhar minhas turmas.

---

## ✨ Funcionalidades Principais

- 🔐 **Autenticação por Perfil:** Login com e-mail e senha via Supabase Auth e direcionamento conforme papel (`aluno`, `professor`, `secretaria`)
- 🎓 **Gestão de Currículo e Cursos:** Cadastro de cursos (nome e créditos) e disciplinas semestrais pela Secretaria
- 🗓️ **Controle de Período de Matrículas:** Criação, ativação e gestão de janelas para matricular ou cancelar matrículas
- 📝 **Matrícula e Cancelamento de Disciplinas:** Suporte a até 4 obrigatórias (1ª opção) e 2 optativas (alternativas), bloqueio de matrícula duplicada ativa, cancelamento dentro do período e reabertura de vaga quando há cancelamento em turma encerrada por lotação
- 👥 **Regras de Lotação e Quórum:** Encerramento de inscrições ao atingir 60 alunos e consolidação ao fim do período (mínimo de 3 alunos para permanecer ativa; caso contrário, cancelada)
- 💳 **Notificação ao Sistema de Cobranças:** Registro/notificação ao sistema de cobranças após a inscrição do aluno no semestre
- 📋 **Consulta de Turmas pelo Professor:** Listagem das disciplinas do professor e consulta dos alunos matriculados em cada disciplina

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

- **Estrutura e Estilo:** HTML5, CSS3 (`theme.css`, `components.css`, `login.css`) e Bootstrap 5
- **Linguagem:** JavaScript (ES6+ Modules)
- **Organização:** Arquitetura MVC + Services + camada de UI Components (`components/`) e entry points de página (`js/pages/`)

### 🖥️ Back-end / BaaS & Banco de Dados

- **Plataforma:** Supabase (`supabase-js`)
- **Banco de Dados:** PostgreSQL (tabelas `profiles`, `courses`, `subjects`, `enrollment_periods`, `enrollments`, `billing_notifications`, constraints e políticas RLS)
- **Autenticação:** Supabase Auth

### ⚙️ Ferramentas & Qualidade

- **Modelagem:** Diagramas em Mermaid versionados em [docs/modelagem.md](./docs/modelagem.md)
- **Testes Unitários:** Runner nativo do Node.js (`node --test`) em [tests/unit/](./tests/unit/)
- **Deploy:** Vercel (hospedagem estática)
- **Controle de Versão:** Git e GitHub (com [DEVLOG.md](./DEVLOG.md))

---

## 🏗 Arquitetura e Modelagem UML

O projeto adota uma variação do padrão **MVC (Model-View-Controller)** combinada com **Services** (isolando `supabase-js` e integrações), **UI Components** reutilizáveis e **Entry Points de Página** (`js/pages/`):

- **Pages (`index.html`, `pages/*.html`):** Páginas HTML dedicadas ao login e aos painéis de Aluno, Professor e Secretaria.
- **Entry Points (`js/pages/*.page.js`, `pageShell.js`):** Inicialização de cada rota, instanciação de Services, Controllers e Views e ligação com os eventos da interface.
- **Components (`components/*.js`):** Blocos visuais reutilizáveis estilizados com Bootstrap 5 e CSS (`Navbar`, `StatusBadge`, `Feedback`, `ConfirmModal`, `DataTable`, `DisciplinaItem`, `GradeSlots`, `OccupancyMeter`, `PeriodoBanner`, `EmptyState`, `BrandMark`).
- **Views (`js/views/*.js`):** Renderização da interface no DOM e captura de eventos do usuário.
- **Controllers (`js/controllers/*.js`):** Coordenação dos fluxos entre Views, Models, Utils e Services.
- **Models & Utils (`js/models/*.js`, `js/utils/regrasMatricula.js`):** Entidades do domínio e regras de negócio/validação.
- **Services (`js/services/*.js`):** Comunicação com Supabase Auth, PostgreSQL e notificação ao sistema de cobranças.

👉 **Diagramas completos e histórico de versões:** veja [docs/modelagem.md](./docs/modelagem.md) (inclui Diagrama de Caso de Uso, Modelo Arquitetural, Diagrama de Classes e Modelagem de Dados `erDiagram`).

---

## 🔄 Modelagem Inicial vs. Protótipo Entregue

- **Camada de apresentação e inicialização:** A modelagem inicial previa o fluxo centrado em `Pages -> Views -> Components` e `Controllers`; durante a implementação visual, foram adicionados scripts dedicados em `js/pages/` (`login.page.js`, `aluno.page.js`, `professor.page.js`, `secretaria.page.js` e `pageShell.js`) e folhas de estilo em `assets/css/` (`theme.css`, `components.css`, `login.css`) para organizar o ciclo de vida de cada tela.
- **Regras compostas e ciclo de vagas:** Parte das validações de limite, período vigente, prevenção de matrícula duplicada ativa e reabertura de vaga após cancelamento no período foi consolidada em `js/utils/regrasMatricula.js` e `js/controllers/studentController.js`, além da implementação completa de `PeriodoMatricula.estaAberto()` e da correção de nomenclatura de `Disciplina.js`.
- **Evolução documentada:** As versões dos diagramas e decisões estão registradas em [docs/modelagem.md](./docs/modelagem.md) e no [DEVLOG.md](./DEVLOG.md).

---

## 🔧 Instalação e Execução

### Pré-requisitos

- Navegador web moderno (Chrome, Edge, Firefox)
- Servidor local estático (ex.: extensão _Live Server_ no VS Code ou `npx serve .`) para carregar módulos ES6 (`type="module"`) sem erro de CORS
- Node.js (opcional, para executar os testes unitários com `node --test`)
- Projeto configurado no **Supabase** (URL do projeto e chave pública `anon`)

### 🔑 Variáveis de Ambiente / Configuração do Supabase

No front-end estático com `supabase-js`, configure a URL e a chave pública (`anon key`) do seu projeto Supabase em `js/services/supabaseClient.js` (nunca coloque chave `service_role` no front-end):

| Parâmetro           | Descrição                                  | Exemplo                                   |
| :------------------ | :----------------------------------------- | :---------------------------------------- |
| `SUPABASE_URL`      | URL do projeto no painel do Supabase       | `https://bdkkbicnkpfcgjpqophh.supabase.co`         |
| `SUPABASE_ANON_KEY` | Chave pública (`anon`) do projeto Supabase | `sb_publishable_BSF2-rtLCmXDMUOUqYHB2g_F6mzspS5` |

### 📦 Como Executar Localmente

1. **Clone o repositório:**

   ```bash
   git clone https://github.com/GabiScha/SupaMatriculas.git
   cd SupaMatriculas
   ```

2. **Configure as credenciais do Supabase:**
   Preencha `SUPABASE_URL` e `SUPABASE_ANON_KEY` em `js/services/supabaseClient.js`.

3. **Prepare o banco de dados e os usuários no Supabase:**
   Crie as tabelas (`profiles`, `courses`, `subjects`, `enrollment_periods`, `enrollments`, `billing_notifications`) e políticas RLS no SQL Editor do Supabase, crie os usuários de teste no **Authentication > Users** e vincule seus UUIDs e papéis (`aluno`, `professor`, `secretaria`) em `public.profiles`.

4. **Sirva os arquivos estáticos localmente:**

   ```bash
   npx serve .
   # ou utilize o Live Server no VS Code abrindo index.html
   ```

---

## 🚀 Deploy

O projeto é um site estático (**HTML5 + CSS3 + Bootstrap 5 + JS ES6 Modules**) hospedado na **Vercel** (sem necessidade de *Build Command*):

1. Conecte o repositório na Vercel com publicação estática a partir da raiz do projeto.
2. Garanta que os caminhos relativos (`./` e `../`) funcionem a partir do domínio publicado.
3. Confira as configurações de URL/autenticação no painel do **Supabase** e valide os fluxos de login e perfis na URL de produção.

---

## 📂 Estrutura de Pastas

```text
.
├── index.html                  # Tela de login e entrada do sistema
├── pages/
│   ├── aluno.html              # Painel de matrícula e acompanhamento do aluno
│   ├── professor.html          # Painel de consulta de alunos por disciplina
│   └── secretaria.html         # Painel de cursos, disciplinas, períodos e consolidação
├── components/                 # Componentes visuais reutilizáveis (Bootstrap 5 + CSS)
├── assets/
│   └── css/                    # Estilos customizados (theme.css, components.css, login.css)
├── js/
│   ├── config/                 # Constantes e limites do domínio
│   ├── pages/                  # Entry points de inicialização por página
│   ├── services/               # supabaseClient, auth, currículo, matrícula e cobrança
│   ├── models/                 # Entidades de domínio (Curso, Disciplina, PeriodoMatricula etc.)
│   ├── views/                  # Renderização do DOM e captura de eventos
│   ├── controllers/            # Orquestração dos fluxos da aplicação
│   └── utils/                  # Funções auxiliares e regrasMatricula.js
├── docs/
│   ├── img/                    # Capturas de tela / imagens da documentação
│   └── modelagem.md            # Diagramas UML (Casos de Uso, Arquitetura, Classes, DER)
├── tests/
│   ├── casos-de-teste.md       # Roteiros de testes
│   └── unit/                   # Testes unitários das regras de domínio e limites
├── package.json                # Configuração de módulos ES6 do projeto
├── DEVLOG.md                   # Diário de desenvolvimento
└── README.md                   # Documentação principal do projeto
```

---

## 🖼️ Demonstração

### Telas do Sistema

#### Tela de Login

![Tela de Login](./docs/img/tela-login.png)

#### Painel da Secretaria

![Painel da Secretaria](./docs/img/painel-secretaria.png)

#### Painel do Aluno

![Painel do Aluno](./docs/img/painel-aluno.png)

#### Painel do Professor

![Painel do Professor](./docs/img/painel-professor.png)

---

## 🧪 Testes

- **Testes unitários (Node.js):** Execute na raiz do projeto com:

  ```bash
  node --test tests/unit/*.test.js
  ```

  Cobrem limites de matrícula (até 4 obrigatórias e 2 optativas, desconsiderando canceladas e bloqueando duplicidade ativa), capacidade máxima (60 alunos), quórum mínimo ao fim do período (3 alunos) e janela do período de matrículas.

- **Validação manual ponta a ponta:** Fluxos de autenticação por perfil, cadastro de curso/disciplina/período, matrícula, cancelamento, notificação de cobranças, consulta de alunos pelo professor e consolidação de turmas testados localmente e na aplicação publicada.

---

## 🔗 Documentações utilizadas

- 📖 **PDF do Laboratório 03:** [Enunciado Oficial da Atividade](./docs/laboratorio-03-sistema-de-matriculas.pdf)
- 📖 **Bootstrap 5:** [Documentação Oficial do Bootstrap 5](https://getbootstrap.com/docs/5.3/)
- 📖 **Supabase:** [Documentação do Supabase](https://supabase.com/docs)
- 📖 **Supabase JS:** [Referência da Biblioteca `supabase-js`](https://supabase.com/docs/reference/javascript/introduction)
- 📖 **Supabase Auth:** [Guia de Autenticação do Supabase](https://supabase.com/docs/guides/auth)
- 📖 **Mermaid:** [Documentação de Diagramas Mermaid](https://mermaid.js.org/)
- 📖 **Modelagem do Projeto:** [Diagramas UML em docs/modelagem.md](./docs/modelagem.md)

---

## 👥 Autores

- **Gabriela Schaper (GabiScha)** — Desenvolvimento e modelagem do projeto

---

## 🙏 Agradecimentos

- **[Prof. Dr. João Paulo Aramuni](https://github.com/joaopauloaramuni)** — Pelas orientações, template e direcionamentos do laboratório.

---

## 🤝 Contribuição

Contribuições são bem-vindas! Sinta-se à vontade para enviar sugestões, correções ou melhorias. Para isso:

1. Faça um fork deste repositório.
2. Crie uma branch com sua feature: `git checkout -b minha-feature`.
3. Faça as alterações desejadas e commit: `git commit -m 'Minha nova feature'`.
4. Envie para o repositório remoto: `git push origin minha-feature`.
5. Abra um Pull Request detalhando suas alterações.

---

## 📜 Licença

Este projeto está licenciado sob a licença MIT. Veja o arquivo [LICENSE](./LICENSE) para mais detalhes.
