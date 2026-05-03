# 🙏 Prayers App

Aplicação full-stack para registrar e acompanhar orações pessoais, construída com **Next.js 14 (App Router)**, **Prisma ORM**, **NextAuth**, **Tailwind CSS** e **shadcn/ui**.

---

## Stack

| Camada        | Tecnologia                          |
|---------------|-------------------------------------|
| Framework     | Next.js 14 — App Router             |
| Linguagem     | TypeScript 5                        |
| ORM           | Prisma 5 + PostgreSQL 16            |
| Autenticação  | NextAuth v4 (Credentials + bcrypt)  |
| UI            | Tailwind CSS + shadcn/ui (Radix)    |
| Validação     | Zod + React Hook Form               |
| Dev Container | VS Code Dev Containers + Docker     |

---

## Pré-requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [VS Code](https://code.visualstudio.com/) com a extensão [Dev Containers](https://marketplace.visualstudio.com/items?itemName=ms-vscode-remote.remote-containers)

---

## Setup — Passo a passo

### 1. Abrir no Dev Container

1. Clone o repositório e abra a pasta no VS Code.
2. Quando aparecer a notificação, clique em **"Reopen in Container"**.
   - Ou use o comando: `Dev Containers: Reopen in Container`
3. Aguarde o build da imagem Docker e a instalação das dependências (`npm install` + `prisma generate` rodam automaticamente).

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

O `.env` já vem pré-configurado para o ambiente do container. Em produção, altere `NEXTAUTH_SECRET` para um valor seguro:

```bash
openssl rand -base64 32
```

### 3. Criar o banco de dados

```bash
# Aplica as migrations e cria as tabelas
npm run db:migrate

# (Opcional) Inserir dados de exemplo
npm run db:seed
```

> Seed cria o usuário: `demo@prayers.app` / `password123`

### 4. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

Acesse **http://localhost:3000** no navegador.

---

## Scripts disponíveis

| Comando            | Descrição                                  |
|--------------------|--------------------------------------------|
| `npm run dev`      | Inicia Next.js em modo desenvolvimento     |
| `npm run build`    | Compila para produção                      |
| `npm run start`    | Serve o build de produção                  |
| `npm run lint`     | Executa ESLint                             |
| `npm run db:migrate` | Aplica migrations Prisma                 |
| `npm run db:push`  | Push do schema sem migration (dev rápido)  |
| `npm run db:seed`  | Insere dados de exemplo                    |
| `npm run db:studio`| Abre o Prisma Studio (browser DB GUI)      |

---

## Estrutura do projeto

```
prayers-app/
├── .devcontainer/
│   ├── devcontainer.json      # Config VS Code Dev Container
│   ├── Dockerfile             # Imagem Node 20 slim
│   └── docker-compose.yml     # Serviços: app + PostgreSQL 16
│
├── prisma/
│   ├── schema.prisma          # Modelos: User, PersonToPrayerTo,
│   │                          #   ReasonsToPray, Prayer
│   ├── migrations/            # Migrations SQL geradas
│   └── seed.ts                # Dados de exemplo
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts   # NextAuth handler
│   │   │   │   └── signup/route.ts          # Cadastro de usuário
│   │   │   ├── persons/
│   │   │   │   ├── route.ts                 # GET, POST persons
│   │   │   │   ├── [id]/route.ts            # DELETE person
│   │   │   │   └── reasons/route.ts         # POST reason
│   │   │   └── prayers/route.ts             # GET, POST prayers
│   │   │
│   │   ├── login/page.tsx                   # Página de login
│   │   ├── signup/page.tsx                  # Página de cadastro
│   │   ├── dashboard/
│   │   │   ├── layout.tsx                   # Layout protegido
│   │   │   └── page.tsx                     # Dashboard principal
│   │   ├── persons/
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx                     # CRUD de pessoas
│   │   └── prayers/
│   │       ├── layout.tsx
│   │       └── page.tsx                     # Registro de orações
│   │
│   ├── components/
│   │   ├── navbar.tsx                       # Navegação principal
│   │   ├── session-provider.tsx             # NextAuth SessionProvider
│   │   └── ui/                              # shadcn/ui components
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── dialog.tsx
│   │       ├── input.tsx
│   │       ├── label.tsx
│   │       ├── select.tsx
│   │       ├── textarea.tsx
│   │       └── badge.tsx
│   │
│   ├── lib/
│   │   ├── auth.ts            # NextAuth config + CredentialsProvider
│   │   ├── prisma.ts          # Singleton PrismaClient
│   │   ├── utils.ts           # cn() helper
│   │   └── validations.ts     # Schemas Zod
│   │
│   └── types/
│       └── next-auth.d.ts     # Augmentação de tipos da sessão
│
├── .env.example
├── next.config.mjs
├── tailwind.config.ts
└── tsconfig.json
```

---

## Modelo de dados

```
User
 └── PersonToPrayerTo  (1:N)
      └── ReasonsToPray (1:N)
      └── Prayer        (1:N)  ←── também ligado ao User
```

### User
Usuário autenticado. Senha armazenada com bcrypt (12 rounds).

### PersonToPrayerTo
Pessoa pela qual o usuário ora. Possui cor de avatar customizável.

### ReasonsToPray
Motivos de oração ligados a uma pessoa (ex: "Saúde", "Família"). Podem ser ativados/desativados.

### Prayer
Registro de uma oração realizada. Vinculada ao usuário, à pessoa e opcionalmente a um motivo.

---

## API REST

| Método | Rota                      | Descrição                        | Auth |
|--------|---------------------------|----------------------------------|------|
| POST   | `/api/auth/signup`        | Criar conta                      | ❌   |
| POST   | `/api/auth/signin`        | Login (NextAuth)                 | ❌   |
| GET    | `/api/persons`            | Listar pessoas com motivos       | ✅   |
| POST   | `/api/persons`            | Criar pessoa                     | ✅   |
| DELETE | `/api/persons/:id`        | Remover pessoa                   | ✅   |
| POST   | `/api/persons/reasons`    | Adicionar motivo a uma pessoa    | ✅   |
| GET    | `/api/prayers`            | Listar orações (últimas 100)     | ✅   |
| POST   | `/api/prayers`            | Registrar oração                 | ✅   |

---

## Extensões VS Code incluídas

| Extensão                    | Função                                    |
|-----------------------------|-------------------------------------------|
| `Prisma.prisma`             | Syntax highlight + format do schema       |
| `dbaeumer.vscode-eslint`    | Lint em tempo real                        |
| `esbenp.prettier-vscode`    | Formatação automática ao salvar           |
| `ms-vscode.vscode-typescript-next` | TypeScript nightly                |
| `mtxr.sqltools` + driver PG | Cliente SQL integrado no VS Code         |
| `bradlc.vscode-tailwindcss` | Autocomplete de classes Tailwind          |
| `christian-kohler.path-intellisense` | Autocomplete de imports          |
| `streetsidesoftware.code-spell-checker` | Corretor ortográfico          |

---

## Desenvolvimento local sem Docker

Se preferir rodar sem Dev Container:

```bash
# 1. Instale Node 20+ e PostgreSQL localmente
# 2. Crie o banco:
createdb prayers

# 3. Configure o .env com sua connection string local
DATABASE_URL="postgresql://seu_user:sua_senha@localhost:5432/prayers"

# 4. Instale dependências
npm install

# 5. Gere o Prisma client
npx prisma generate

# 6. Rode as migrations
npm run db:migrate

# 7. Inicie
npm run dev
```
