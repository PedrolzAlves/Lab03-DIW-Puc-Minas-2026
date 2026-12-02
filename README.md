# 🎓 Sistema de Matrículas 👨‍💻

### 🌐 Acesse o sistema: **[matriculaslab03.vercel.app](https://matriculaslab03.vercel.app/)**

> [!NOTE]
> Sistema web para informatizar as matrículas de uma universidade: a **secretaria** monta o currículo do semestre, os **alunos** se matriculam em até 4 disciplinas obrigatórias + 2 optativas durante o período de matrículas e os **professores** consultam os alunos de cada disciplina.

<table>
  <tr>
    <td width="800px">
      <div align="justify">
        Projeto do <b>Laboratório 03</b> da disciplina <b>Desenvolvimento de Interfaces Web (DIW)</b> do curso de <b>Engenharia de Software da PUC Minas</b>. O sistema foi construído com <i>HTML5, CSS3 e JavaScript</i>, interface em <i>Bootstrap 5</i> e <i>Supabase</i> (PostgreSQL + Supabase Auth) como banco de dados e autenticação, acessado pela biblioteca <i>supabase-js</i>. A proposta foi manter a solução <b>o mais simples possível</b>, atendendo a todos os requisitos descritos pelo Product Owner.
      </div>
    </td>
    <td>
      <div>
        <img src="https://joaopauloaramuni.github.io/image/cc-puc.jpg" alt="Logo do Projeto" width="120px"/>
      </div>
    </td>
  </tr>
</table>

---

## 🚧 Status do Projeto

![Versão](https://img.shields.io/badge/Versão-v1.0.0-blue?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-007ec6?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-007ec6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-007ec6?style=for-the-badge&logo=javascript&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-007ec6?style=for-the-badge&logo=bootstrap&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-007ec6?style=for-the-badge&logo=supabase&logoColor=white)

---

## 📚 Índice
- [Links Úteis](#-links-úteis)
- [Sobre o Projeto](#-sobre-o-projeto)
- [Histórias de Usuário](#-histórias-de-usuário)
- [Diagrama de Casos de Uso](#-diagrama-de-casos-de-uso)
- [Diagrama de Classes](#-diagrama-de-classes)
- [Funcionalidades Principais](#-funcionalidades-principais)
- [Tecnologias Utilizadas](#-tecnologias-utilizadas)
- [Arquitetura](#-arquitetura)
- [Modelo de Dados](#-modelo-de-dados)
- [Instalação e Execução](#-instalação-e-execução)
- [Estrutura de Pastas](#-estrutura-de-pastas)
- [Demonstração](#-demonstração)
- [Testes](#-testes)
- [Documentações utilizadas](#-documentações-utilizadas)
- [Autores](#-autores)
- [Agradecimentos](#-agradecimentos)
- [Licença](#-licença)

---

## 🔗 Links Úteis
* 🌐 **Demo Online:** [https://matriculaslab03.vercel.app/](https://matriculaslab03.vercel.app/)
  > 💻 Aplicação hospedada na Vercel. Usuários de teste (senha `123456`): `secretaria@teste.com`, `professor@teste.com`, `aluno1@teste.com` … `aluno5@teste.com`.

---

## 📝 Sobre o Projeto

Uma universidade pretende informatizar seu sistema de matrículas. A **secretaria** gera o currículo de cada semestre e mantém as informações de **cursos, disciplinas, professores e alunos**. Cada **curso** tem nome, número de créditos e é constituído por várias **disciplinas**.

**Regras de negócio atendidas:**

| # | Regra | Onde está no código |
| :-: | :--- | :--- |
| RN01 | O aluno pode se matricular em **4 disciplinas obrigatórias** (1ª opção) e **2 optativas** (alternativas). | `Aluno.matricular()` + `Matricula.MAX_OBRIGATORIAS / MAX_OPTATIVAS` |
| RN02 | Matrícula e cancelamento só podem ser feitos **durante o período de matrículas**. | `PeriodoMatricula.estaAberto()` |
| RN03 | Uma disciplina tem no máximo **60 alunos**; ao atingir o limite, as inscrições são encerradas. | `Disciplina.MAX_ALUNOS`, `Disciplina.contarInscritos()` |
| RN04 | Ao fim do período, disciplina com **pelo menos 3 alunos** fica **ativa**; caso contrário é **cancelada**. | `Secretaria.encerrarPeriodo()` + `Disciplina.MIN_ALUNOS` |
| RN05 | Após a matrícula, o **sistema de cobranças é notificado** para cobrar o aluno pelas disciplinas do semestre. | `SistemaCobranca.notificar()` |
| RN06 | Professores consultam os **alunos matriculados** em cada disciplina. | `Professor.listarAlunos()` |
| RN07 | Todos os usuários têm **senha** validada no login. | `Usuario.login()` (Supabase Auth) |

---

## 📖 Histórias de Usuário

### 👤 Todos os usuários
- **US01 – Login:** Como **usuário** (aluno, professor ou secretaria), quero **entrar no sistema com e-mail e senha**, para **acessar as funções do meu perfil**.
  - *Critérios de aceitação:* senha inválida mostra erro; após o login, cada usuário é levado à sua página; existe botão "Sair".

### 🎓 Aluno
- **US02 – Matricular-se:** Como **aluno**, quero **me matricular em disciplinas do semestre como obrigatória ou optativa**, para **montar minha grade**.
  - *Critérios de aceitação:* no máximo 4 obrigatórias e 2 optativas; só durante o período aberto; não é possível se matricular em disciplina lotada (60 alunos) ou duas vezes na mesma.
- **US03 – Cancelar matrícula:** Como **aluno**, quero **cancelar uma matrícula feita anteriormente**, para **ajustar minha grade**.
  - *Critérios de aceitação:* só durante o período aberto; a vaga é liberada.
- **US04 – Ver cobrança:** Como **aluno**, quero **ver o valor que será cobrado no semestre**, para **saber quanto vou pagar**.
  - *Critérios de aceitação:* a cobrança é atualizada a cada matrícula/cancelamento.

### 👨‍🏫 Professor
- **US05 – Consultar alunos:** Como **professor**, quero **ver os alunos matriculados em cada disciplina que leciono**, para **acompanhar minhas turmas**.

### 🏢 Secretaria
- **US06 – Manter cursos:** Como **secretaria**, quero **cadastrar e excluir cursos (nome e créditos)**, para **organizar a universidade**.
- **US07 – Gerar currículo:** Como **secretaria**, quero **cadastrar e excluir disciplinas de um semestre, ligando-as a um curso e a um professor**, para **gerar o currículo do semestre**.
- **US08 – Manter alunos e professores:** Como **secretaria**, quero **cadastrar (com senha) e excluir alunos e professores**, para **que possam acessar o sistema**.
- **US09 – Abrir período:** Como **secretaria**, quero **abrir um período de matrículas com data de início e fim**, para **controlar quando os alunos podem se matricular**.
- **US10 – Encerrar período:** Como **secretaria**, quero **encerrar o período de matrículas**, para que **disciplinas com 3 ou mais alunos fiquem ativas e as demais sejam canceladas**.
- **US11 – Acompanhar cobranças:** Como **secretaria**, quero **ver as notificações enviadas ao sistema de cobranças**, para **conferir o que será cobrado de cada aluno**.

---

## 🧩 Diagrama de Casos de Uso

> Versão UML (PlantUML): [`docs/diagramas/caso-de-uso.puml`](docs/diagramas/caso-de-uso.puml)

```mermaid
flowchart LR
    A((Aluno))
    P((Professor))
    S((Secretaria))
    C((Sistema de<br/>Cobranças))

    subgraph SM[Sistema de Matrículas]
        UC01([UC01 - Fazer login])
        UC02([UC02 - Matricular-se em disciplina])
        UC03([UC03 - Cancelar matrícula])
        UC04([UC04 - Consultar alunos matriculados])
        UC05([UC05 - Manter cursos])
        UC06([UC06 - Manter disciplinas / currículo])
        UC07([UC07 - Manter alunos e professores])
        UC08([UC08 - Abrir período de matrículas])
        UC09([UC09 - Encerrar período])
        UC10([UC10 - Notificar cobrança])
    end

    A --- UC01
    A --- UC02
    A --- UC03
    P --- UC01
    P --- UC04
    S --- UC01
    S --- UC05
    S --- UC06
    S --- UC07
    S --- UC08
    S --- UC09
    UC02 -. "«include»" .-> UC10
    UC03 -. "«include»" .-> UC10
    UC10 --- C
```

---

## 🧬 Diagrama de Classes

As classes abaixo estão implementadas em [`js/models.js`](js/models.js) com os mesmos nomes, atributos e métodos.

```mermaid
classDiagram
    class Usuario {
        +id: uuid
        +nome: string
        +email: string
        +tipo: string
        +login(email, senha)$ Usuario
        +logout()$
        +usuarioLogado()$ Usuario
        +exigir(tipo)$ Usuario
    }

    class Aluno {
        +curso_id: int
        +listarMatriculas(semestre) List~Matricula~
        +matricular(disciplina, tipo, periodo)
        +cancelarMatricula(matriculaId, periodo)
    }

    class Professor {
        +listarDisciplinas() List~Disciplina~
        +listarAlunos(disciplinaId) List~Aluno~
    }

    class Secretaria {
        +cadastrarUsuario(nome, email, senha, tipo, cursoId)
        +listarUsuarios() List~Usuario~
        +removerUsuario(id)
        +criarCurso(nome, creditos)
        +removerCurso(id)
        +criarDisciplina(nome, semestre, cursoId, professorId)
        +removerDisciplina(id)
        +abrirPeriodo(semestre, dataInicio, dataFim)
        +encerrarPeriodo(periodo)
        +listarCobrancas() List
    }

    class Curso {
        +id: int
        +nome: string
        +creditos: int
        +listar()$ List~Curso~
    }

    class Disciplina {
        +MIN_ALUNOS$ = 3
        +MAX_ALUNOS$ = 60
        +id: int
        +nome: string
        +semestre: string
        +curso_id: int
        +professor_id: uuid
        +status: aberta|ativa|cancelada
        +inscritos: int
        +listar(semestre)$ List~Disciplina~
        +contarInscritos() int
        +estaLotada() bool
    }

    class Matricula {
        +MAX_OBRIGATORIAS$ = 4
        +MAX_OPTATIVAS$ = 2
        +id: int
        +aluno_id: uuid
        +disciplina_id: int
        +tipo: obrigatoria|optativa
    }

    class PeriodoMatricula {
        +id: int
        +semestre: string
        +data_inicio: date
        +data_fim: date
        +encerrado: bool
        +atual()$ PeriodoMatricula
        +estaAberto() bool
    }

    class SistemaCobranca {
        +VALOR_POR_DISCIPLINA$ = 500
        +notificar(aluno, semestre)$
        +consultar(aluno, semestre)$
    }

    Usuario <|-- Aluno
    Usuario <|-- Professor
    Usuario <|-- Secretaria
    Curso "1" o-- "*" Disciplina : possui
    Curso "1" -- "*" Aluno : pertence
    Professor "1" -- "*" Disciplina : leciona
    Aluno "1" -- "0..6" Matricula : faz
    Disciplina "1" -- "0..60" Matricula : recebe
    PeriodoMatricula ..> Disciplina : ativa/cancela
    Aluno ..> SistemaCobranca : notifica
```

---

## ✨ Funcionalidades Principais

- 🔐 **Autenticação:** login com e-mail e senha via Supabase Auth; cada perfil é redirecionado para sua página.
- 📝 **Matrícula do aluno:** matrícula como obrigatória (até 4) ou optativa (até 2), cancelamento e visualização das vagas (x/60).
- 📅 **Período de matrículas:** abertura com datas de início/fim e encerramento que ativa (≥ 3 alunos) ou cancela disciplinas.
- ⚙️ **CRUD da secretaria:** cursos, disciplinas (currículo do semestre), alunos e professores.
- 👨‍🏫 **Consulta do professor:** lista de alunos matriculados em cada disciplina.
- 💰 **Notificação de cobrança:** a cada matrícula/cancelamento o "sistema de cobranças" recebe o total do semestre do aluno.

---

## 🛠 Tecnologias Utilizadas

### 💻 Front-end
* **Linguagens:** HTML5, CSS3 e JavaScript (ES6+, sem framework e sem build)
* **Estilização:** Bootstrap 5.3 (via CDN)

### 🖥️ Back-end (BaaS)
* **Banco de Dados:** Supabase (PostgreSQL)
* **Autenticação:** Supabase Auth (e-mail e senha)
* **Acesso aos dados:** biblioteca `supabase-js` v2 (via CDN)

---

## 🏗 Arquitetura

Aplicação **front-end estática** (sem servidor próprio) que conversa direto com o **Supabase**. O código foi dividido em 3 camadas simples:

1. **Páginas (View):** `index.html`, `aluno.html`, `professor.html`, `secretaria.html` — interface Bootstrap.
2. **Scripts das páginas (Controle):** `login.js`, `aluno.js`, `professor.js`, `secretaria.js` — tratam eventos da tela e montam as tabelas.
3. **Modelo (Domínio):** `models.js` — classes do diagrama de classes, com as **regras de negócio** e o acesso ao banco.
4. **Configuração:** `config.js` — cria o cliente Supabase (`db`) e funções utilitárias.

```mermaid
flowchart LR
    subgraph Navegador
        V[Páginas HTML<br/>+ Bootstrap] --> C[Scripts das páginas<br/>login.js / aluno.js /<br/>professor.js / secretaria.js]
        C --> M[models.js<br/>Usuario, Aluno, Professor, Secretaria,<br/>Curso, Disciplina, Matricula,<br/>PeriodoMatricula, SistemaCobranca]
        M --> K[config.js<br/>cliente supabase-js]
    end
    K -- HTTPS --> AUTH[(Supabase Auth)]
    K -- HTTPS --> DB[(Supabase PostgreSQL)]
```

**Decisões e trade-offs (simplificações do protótipo):**
- As regras de negócio ficam no JavaScript (classes de `models.js`), deixando o banco simples.
- O RLS do Supabase está ativo, mas libera todas as tabelas para **qualquer usuário logado** (suficiente para o protótipo; em produção cada perfil teria políticas próprias).
- O **sistema de cobranças** é simulado pela tabela `cobrancas`, atualizada a cada matrícula/cancelamento.
- O perfil do usuário (`perfis`) é criado automaticamente por um *trigger* quando a conta é criada no Supabase Auth.

---

## 🗄 Modelo de Dados

Script completo: [`database.sql`](database.sql)

```mermaid
erDiagram
    CURSOS ||--o{ DISCIPLINAS : possui
    CURSOS |o--o{ PERFIS : "aluno pertence"
    PERFIS |o--o{ DISCIPLINAS : leciona
    PERFIS ||--o{ MATRICULAS : faz
    DISCIPLINAS ||--o{ MATRICULAS : recebe
    PERFIS ||--o{ COBRANCAS : "é cobrado"

    CURSOS {
        bigint id PK
        text nome
        int creditos
    }
    PERFIS {
        uuid id PK "= auth.users.id"
        text nome
        text email
        text tipo "aluno | professor | secretaria"
        bigint curso_id FK
    }
    DISCIPLINAS {
        bigint id PK
        text nome
        text semestre
        bigint curso_id FK
        uuid professor_id FK
        text status "aberta | ativa | cancelada"
    }
    PERIODOS_MATRICULA {
        bigint id PK
        text semestre
        date data_inicio
        date data_fim
        boolean encerrado
    }
    MATRICULAS {
        bigint id PK
        uuid aluno_id FK
        bigint disciplina_id FK
        text tipo "obrigatoria | optativa"
        timestamptz criado_em
    }
    COBRANCAS {
        bigint id PK
        uuid aluno_id FK
        text semestre
        int qtd_disciplinas
        numeric valor
        timestamptz notificado_em
    }
```

---

## 🔧 Instalação e Execução

### Pré-requisitos
* Conta gratuita no [Supabase](https://supabase.com/)
* Navegador moderno
* (Recomendado) VS Code com a extensão **Live Server**

### 1. Criar o banco no Supabase
1. Crie um novo projeto no Supabase.
2. Vá em **SQL Editor → New query**, cole o conteúdo de [`database.sql`](database.sql) e clique em **Run**.
3. Vá em **Authentication → Sign In / Providers → Email** e **desative "Confirm email"** (assim os usuários cadastrados pela secretaria já podem entrar).

### 2. Criar a primeira secretaria
1. **Authentication → Users → Add user → Create new user** (marque *Auto Confirm User*).
2. No **SQL Editor**, rode (trocando o e-mail):
```sql
update perfis set tipo = 'secretaria', nome = 'Secretaria' where email = 'secretaria@email.com';
```

### 3. Configurar o front-end
Em **Project Settings → API**, copie a *Project URL* e a *anon public key* e cole em [`js/config.js`](js/config.js):

| Variável | Descrição | Exemplo |
| :--- | :--- | :--- |
| `SUPABASE_URL` | URL do projeto Supabase | `https://abcd1234.supabase.co` |
| `SUPABASE_KEY` | Chave pública (anon) | `eyJhbGciOi...` |

> A chave *anon* é pública por natureza (fica no navegador). **Nunca** use a chave `service_role` no front-end.

### 4. Executar
Abra a pasta no VS Code e clique em **Go Live** (Live Server) com o `index.html` — ou simplesmente abra o `index.html` no navegador.

### 5. Roteiro de teste
1. Entre como **secretaria** → cadastre professores e alunos (aba *Alunos e Professores*) e vincule professores às disciplinas (aba *Disciplinas*).
2. Entre como **aluno** → matricule-se em disciplinas (obrigatória/optativa) e veja a cobrança.
3. Entre como **professor** → veja os alunos de cada disciplina.
4. Volte como **secretaria** → **Encerrar período** e veja as disciplinas ficarem *ativas* (≥ 3 alunos) ou *canceladas*.

---

## 🚀 Deploy

Por ser um site estático, basta publicar a pasta do projeto no **GitHub Pages**, **Vercel** ou **Netlify** (sem build). O Supabase continua sendo o back-end.

---

## 📂 Estrutura de Pastas

```
.
├── index.html               # 🔐 Tela de login
├── aluno.html               # 🎓 Matrícula / cancelamento / cobrança
├── professor.html           # 👨‍🏫 Alunos matriculados por disciplina
├── secretaria.html          # 🏢 Cursos, disciplinas, usuários, período e cobranças
├── database.sql             # 💾 Tabelas, trigger, RLS e dados de exemplo (Supabase)
├── README.md                # 📘 Documentação (histórias de usuário e diagramas)
├── css/
│   └── style.css            # 🎨 Ajustes visuais sobre o Bootstrap
├── js/
│   ├── config.js            # 🔧 Cliente Supabase e utilitários
│   ├── models.js            # 🧬 Classes do diagrama de classes (regras de negócio)
│   ├── login.js             # 🔐 Script da tela de login
│   ├── aluno.js             # 🎓 Script da página do aluno
│   ├── professor.js         # 👨‍🏫 Script da página do professor
│   └── secretaria.js        # 🏢 Script da página da secretaria
└── docs/
    ├── diagramas/
    │   └── caso-de-uso.puml # 🧩 Diagrama de casos de uso (PlantUML)
    └── prints/              # 🖼️ Capturas de tela usadas no README
```

---

## 🎥 Demonstração

> Clique em uma imagem para vê-la em tamanho real. Usuários de teste: `secretaria@teste.com`, `professor@teste.com`, `aluno1@teste.com` … `aluno5@teste.com`.

| Login | Aluno |
| :---: | :---: |
| <img src="docs/prints/01-login.png" alt="Tela de login" width="400"> | <img src="docs/prints/02-aluno.png" alt="Página do aluno" width="400"> |
| Tela de login com e-mail e senha (Supabase Auth). | Matrículas do aluno (4/4 obrigatórias, 1/2 optativas), cobrança do semestre e bloqueio ao tentar a 5ª obrigatória. |

| Professor | Secretaria – Período |
| :---: | :---: |
| <img src="docs/prints/03-professor.png" alt="Página do professor" width="400"> | <img src="docs/prints/04-secretaria-periodo.png" alt="Período de matrículas" width="400"> |
| Alunos matriculados em cada disciplina do professor. | Período de matrículas aberto, com opção de encerrar. |

| Secretaria – Alunos e Professores | Secretaria – Cursos |
| :---: | :---: |
| <img src="docs/prints/05-secretaria-usuarios.png" alt="Cadastro de usuários" width="400"> | <img src="docs/prints/06-secretaria-cursos.png" alt="Cadastro de cursos" width="400"> |
| Cadastro de alunos e professores com senha. | Cadastro de cursos (nome e créditos). |

| Secretaria – Cobranças | Secretaria – Disciplinas (período aberto) |
| :---: | :---: |
| <img src="docs/prints/07-secretaria-cobrancas.png" alt="Cobranças" width="400"> | <img src="docs/prints/08-secretaria-disciplinas-abertas.png" alt="Disciplinas abertas" width="400"> |
| Notificações enviadas ao sistema de cobranças. | Currículo do semestre com inscritos (x/60). |

| Secretaria – Disciplinas (após encerrar o período) |
| :---: |
| <img src="docs/prints/09-secretaria-disciplinas-encerradas.png" alt="Disciplinas após encerramento" width="600"> |
| Disciplinas com 3 ou mais alunos ficam **ativas**; as demais são **canceladas**. |

---

## 🧪 Testes

Testes manuais seguindo o [roteiro de teste](#5-roteiro-de-teste). Casos importantes:
- Tentar a 5ª obrigatória ou a 3ª optativa → mensagem de limite.
- Tentar matricular com o período fechado/encerrado → bloqueado.
- Encerrar o período com disciplinas com menos de 3 alunos → status *cancelada*.

---

## 🔗 Documentações utilizadas

* 📖 [Bootstrap 5 – Documentação](https://getbootstrap.com/docs/5.3/)
* 📖 [Supabase – Documentação](https://supabase.com/docs)
* 📖 [Supabase – Biblioteca JavaScript (supabase-js)](https://supabase.com/docs/reference/javascript)
* 📖 [Supabase Auth – Autenticação](https://supabase.com/docs/guides/auth)
* 📖 [Mermaid – Diagramas no GitHub](https://mermaid.js.org/)
* 📖 [PlantUML – Casos de uso](https://plantuml.com/use-case-diagram)

---

## 👥 Autores

| _Pedro Luiz dos Santos Alves_ | [GitHub](https://github.com/PedrolzAlves) |

---

## 🙏 Agradecimentos

* [**Engenharia de Software PUC Minas**](https://www.instagram.com/engsoftwarepucminas/) - Pelo apoio institucional e estrutura acadêmica.
* [**Prof. Dr. João Paulo Aramuni**](https://github.com/joaopauloaramuni) - Pela orientação na disciplina de Desenvolvimento de Interfaces Web.

---

## 📄 Licença

Este projeto é distribuído sob a **Licença MIT**.
