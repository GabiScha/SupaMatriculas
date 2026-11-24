# SupaMatriculas


> Sistema universitário de matrículas para organizar inscrições em disciplinas obrigatórias e optativas, controle de vagas e janelas de matrícula, consulta de turmas por professores e notificação semestral ao sistema de cobranças.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        O <b>SupaMatriculas</b> é uma aplicação web desenvolvida para o Laboratório 03 da disciplina de <b>Desenvolvimento de Interfaces Web (DIW)</b>, no curso de <b>Engenharia de Software da PUC Minas</b>[cite: 1, 2]. O projeto estrutura o fluxo de matrículas universitárias com <b>HTML5, CSS3, JavaScript ES6+ e Bootstrap 5</b> no front-end, aliado ao <b>Supabase (PostgreSQL e Supabase Auth via supabase-js)</b> para autenticação e persistência de dados[cite: 1]. A arquitetura segue o padrão <b>MVC + Services</b> com uma camada de <b>UI Components</b> reutilizáveis, múltiplas páginas HTML por perfil e documentação/modelagem versionada no repositório[cite: 2].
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
[![Versão](https://img.shields.io/badge/Vers%C3%A3o-v0.1.0--modelagem-blue?style=for-the-badge)](#)
[![Licença](https://img.shields.io/badge/Licen%C3%A7a-MIT-007ec6?style=for-the-badge)](#licença)

---

## 📚 Índice

- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Histórias de Usuário](#-histórias-de-usuário)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura e Modelagem UML](#-arquitetura-e-modelagem-uml)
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

- 🌐 **Demo Online:** [Acesse a Aplicação Web](link-da-demo-web) _(atualizar após o deploy)_
  > 💻 **Descrição:** Link para a aplicação web hospedada (ex.: GitHub Pages ou Vercel).
- 📐 **Modelagem UML e Banco de Dados:** [Acessar Diagramas de Casos de Uso, Arquitetura, Classes e DER](./docs/modelagem.md)
  > 📚 **Descrição:** Contém os diagramas em Mermaid e o histórico de versões/correções da modelagem do projeto.
- 📓 **Diário de Desenvolvimento:** [Acessar DEVLOG.md](./DEVLOG.md)
  > 📝 **Descrição:** Registro cronológico das decisões arquiteturais, testes e etapas do laboratório.

---

## 📝 Sobre o Projeto

Universidades precisam coordenar a oferta de cursos, disciplinas, vagas e janelas de matrícula sem conflitos de regras ou falta de visibilidade para alunos, professores e secretaria. O **SupaMatriculas** foi idealizado para informatizar esse processo no contexto acadêmico do Laboratório 03 de DIW.

O sistema entrega visões organizadas por perfil — **Aluno**, **Professor** e **Secretaria** — aplicando limites de seleção por disciplina, controle de lotação, validação de período de matrícula, encerramento de turmas sem quórum mínimo, consulta de alunos inscritos e integração de notificação para cobrança semestral.

---

## 📖 Histórias de Usuário

- **HU01 (Autenticação):** _Como_ usuário do sistema (Aluno, Professor ou Secretaria), _quero_ realizar login com minha senha _para_ acessar as funcionalidades correspondentes ao meu perfil
- **HU02 (Currículo e Cursos):** _Como_ Secretaria, _quero_ gerenciar cursos (nome e créditos) e disciplinas de cada semestre _para_ compor o currículo disponível
- **HU03 (Período de Matrículas):** _Como_ Secretaria, _quero_ definir e controlar os períodos de matrícula _para_ permitir inscrições e cancelamentos apenas nas janelas previstas
- **HU04 (Matrícula em Obrigatórias e Optativas):** _Como_ Aluno, _quero_ me matricular em até 4 disciplinas como 1ª opção (obrigatórias) e até 2 alternativas (optativas) durante o período de matrículas _para_ montar minha grade do semestre
- **HU05 (Cancelamento de Matrícula):** _Como_ Aluno, _quero_ cancelar matrículas feitas anteriormente enquanto o período estiver aberto _para_ alterar minhas escolhas
- **HU06 (Capacidade e Quórum Mínimo):** _Como_ sistema/universidade, _quero_ encerrar as inscrições de uma disciplina ao atingir 60 alunos e cancelar ao fim do período aquelas com menos de 3 alunos inscritos _para_ garantir a viabilidade das turmas
- **HU07 (Notificação de Cobranças):** _Como_ sistema de matrículas, _quero_ notificar o sistema de cobranças quando um aluno se inscreve para um semestre _para_ viabilizar a cobrança das disciplinas daquele semestre
- **HU08 (Consulta de Alunos por Disciplina):** _Como_ Professor, _quero_ consultar os alunos matriculados em cada disciplina _para_ acompanhar minhas turmas

---

## ✨ Funcionalidades Principais

- 🔐 **Autenticação por Perfil:** Login com validação de senha via Supabase Auth e direcionamento conforme papel (`aluno`, `professor`, `secretaria`)
- 🎓 **Gestão de Currículo e Cursos:** Cadastro e organização de cursos (com nome e créditos) e disciplinas semestrais pela Secretaria
- 🗓️ **Controle de Período de Matrículas:** Abertura/encerramento de janelas para matricular ou cancelar matrículas
- 📝 **Matrícula e Cancelamento de Disciplinas:** Suporte a até 4 obrigatórias (1ª opção) e 2 optativas (alternativas), com cancelamento permitido dentro do período
- 👥 **Regras de Lotação e Quórum:** Encerramento automático de inscrições ao atingir 60 alunos e avaliação de quórum mínimo de 3 alunos ao término do período
- 💳 **Notificação ao Sistema de Cobranças:** Disparo/registro de notificação ao sistema de cobranças após a inscrição do aluno no semestre
- 📋 **Consulta de Turmas pelo Professor:** Visualização da lista de alunos matriculados por disciplina

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end

- **Estrutura e Estilo:** HTML5, CSS3 e Bootstrap 5
- **Linguagem:** JavaScript (ES6+ Modules)
- **Organização:** Arquitetura MVC + Services + camada de UI Components reutilizáveis e múltiplas páginas HTML

### 🖥️ Back-end / BaaS & Banco de Dados

- **Plataforma:** Supabase (`supabase-js`)
- **Banco de Dados:** PostgreSQL (com constraints, RLS e funções/triggers conforme necessidade)
- **Autenticação:** Supabase Auth

### ⚙️ Ferramentas & Qualidade

- **Modelagem:** Diagramas em Mermaid versionados em [docs/modelagem.md](./docs/modelagem.md)
- **Controle de Versão:** Git e GitHub (com `DEVLOG.md` para registro diário)

---

## 🏗 Arquitetura e Modelagem UML

O projeto adota uma variação do padrão **MVC (Model-View-Controller)** combinada com **Services** (isolando `supabase-js` e integrações externas) e uma camada de **Components** (componentes visuais reutilizáveis estilizados com Bootstrap 5 e CSS):

- **Pages (`index.html`, `pages/*.html`):** Páginas HTML dedicadas aos fluxos de acesso e perfis.
- **Components (`components/*.js`):** Blocos visuais reutilizáveis e padronizados para composição da interface.
- **Views (`js/views/*.js`):** Renderização da interface no DOM e captura de eventos do usuário.
- **Controllers (`js/controllers/*.js`):** Coordenação entre Views, Models e Services.
- **Models (`js/models/*.js`):** Entidades do domínio e regras de negócio.
- **Services (`js/services/*.js`):** Comunicação com Supabase Auth, PostgreSQL e notificação ao sistema de cobranças.

👉 **Diagramas completos e histórico de versões:** veja [docs/modelagem.md](./docs/modelagem.md) (inclui Diagrama de Caso de Uso, Modelo Arquitetural, Diagrama de Classes e Modelagem de Dados `erDiagram`).

---

## 🔧 Instalação e Execução

### Pré-requisitos

- Navegador web moderno (Chrome, Edge, Firefox)
- Servidor local estático (ex.: extensão _Live Server_ no VS Code ou `npx serve`) para carregar módulos ES6 (`type="module"`) corretamente
- Projeto configurado no **Supabase** (URL do projeto e chave pública `anon`)

### 🔑 Variáveis de Ambiente / Configuração do Supabase

No front-end estático com `supabase-js`, configure a URL e a chave pública (`anon key`) do seu projeto Supabase no arquivo de configuração (evitando expor chaves secretas — nunca coloque `service_role` no client):

| Parâmetro           | Descrição                                  | Exemplo                                   |
| :------------------ | :----------------------------------------- | :---------------------------------------- |
| `SUPABASE_URL`      | URL do projeto no painel do Supabase       | `https://seu-projeto.supabase.co`         |
| `SUPABASE_ANON_KEY` | Chave pública (`anon`) do projeto Supabase | `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...` |

### 📦 Como Executar Localmente

1. **Clone o repositório:**

   ```bash
   git clone <URL_DO_SEU_REPOSITÓRIO>
   cd <pasta-do-projeto>
   ```

2. **Configure as credenciais do Supabase:**
   Atualize a configuração em `js/services/supabaseClient.js` (ou `js/config/constants.js`) com a `SUPABASE_URL` e `SUPABASE_ANON_KEY` do seu projeto no Supabase.

3. **Execute o banco de dados no Supabase:**
   Execute os scripts SQL das tabelas (`profiles`, `courses`, `subjects`, `enrollment_periods`, `enrollments`, `billing_notifications`) e políticas de acesso no SQL Editor do Supabase.

4. **Sirva os arquivos estáticos localmente:**
   ```bash
   npx serve .
   # ou utilize o Live Server no VS Code abrindo index.html
   ```

---

## 🚀 Deploy

A aplicação front-end estática (HTML5, CSS3, Bootstrap 5 e JS) pode ser publicada em plataformas como **GitHub Pages** ou **Vercel**:

1. Garanta que os caminhos relativos de páginas, estilos, componentes e módulos JS funcionem a partir da raiz do deploy.
2. Configure a URL de redirecionamento e autenticação permitida no painel do **Supabase Auth** para o domínio publicado.
3. Faça o push para a branch configurada no provedor de hospedagem.

---

## 📂 Estrutura de Pastas

```text
.
├── index.html                  # Tela de login e entrada do sistema
├── pages/
│   ├── aluno.html              # Matrícula e acompanhamento do aluno
│   ├── professor.html          # Consulta de alunos por disciplina
│   └── secretaria.html         # Gestão de cursos, disciplinas e períodos
├── components/                 # Componentes visuais reutilizáveis (Bootstrap 5 + CSS)
├── assets/
│   └── css/                    # Estilos customizados e de componentes
├── js/
│   ├── config/                 # Constantes e regras do domínio
│   ├── services/               # supabaseClient, auth, currículo, matrícula e cobrança
│   ├── models/                 # Entidades e validações de negócio
│   ├── views/                  # Manipulação do DOM e eventos por tela
│   ├── controllers/            # Orquestração dos fluxos da aplicação
│   └── utils/                  # Funções auxiliares e validadores
├── docs/
│   └── modelagem.md            # Diagramas UML (Casos de Uso, Arquitetura, Classes, DER)
├── tests/                      # Casos de teste e roteiros de validação
├── DEVLOG.md                   # Diário de desenvolvimento
└── README.md                   # Documentação principal do projeto
```

---

## 🧪 Testes

A definição dos casos de teste prioriza a validação das regras de negócio e dos fluxos antes da implementação completa:

- **Regras de domínio e limites:** até 4 disciplinas obrigatórias (1ª opção) e 2 optativas (alternativas), teto de 60 inscritos, mínimo de 3 alunos ao fim do período e bloqueio fora da janela de matrícula.
- **Fluxos integrados:** autenticação via Supabase Auth, cancelamento de matrícula, notificação ao sistema de cobranças e consulta de alunos pelo professor.

Os roteiros e casos de teste ficam documentados em [./tests/](./tests/).

---

## 🔗 Documentações utilizadas

- 📖 **Bootstrap 5:** [Documentação Oficial do Bootstrap 5](https://getbootstrap.com/docs/5.3/)
- 📖 **Supabase:** [Documentação do Supabase](https://supabase.com/docs)
- 📖 **Supabase JS:** [Referência da Biblioteca `supabase-js`](https://supabase.com/docs/reference/javascript/introduction)
- 📖 **Supabase Auth:** [Guia de Autenticação do Supabase](https://supabase.com/docs/guides/auth)
- 📖 **Mermaid:** [Documentação de Diagramas Mermaid](https://mermaid.js.org/)
- 📖 **Modelagem do Projeto:** [Diagramas UML em docs/modelagem.md](./docs/modelagem.md)

---

## 👥 Autores

GabiScha
## 🙏 Agradecimentos


- [**Prof. Dr. João Paulo Aramuni**](https://github.com/joaopauloaramuni) — Pelas orientações, template e direcionamentos do laboratório.

---

## 📄 Licença

Este projeto é distribuído sob a **[Licença MIT](https://github.com/joaopauloaramuni/laboratorio-de-desenvolvimento-de-software/blob/main/LICENSE)**.
