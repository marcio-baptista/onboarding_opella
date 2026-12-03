# OPELLA | Portal Corporativo

Aplicação web full stack para consulta e gerenciamento de informações corporativas, com autenticação de usuários e controle de acesso por permissões.

A versão atual utiliza um catálogo de produtos como modelo de dados. A adequação para leitura de configurações de rastreadores e sua segmentação faz parte dos requisitos de evolução do projeto.

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| Frontend | React, Vite, React Router, JavaScript e CSS |
| Backend | Node.js, Express e API REST |
| Banco de dados | SQLite e Prisma ORM |
| Autenticação | JWT e bcrypt (hash de senhas) |
| Documentação | OpenAPI / Swagger UI (integração proposta) |
| Versionamento | Git, GitHub e Conventional Commits |

## Funcionalidades

- Cadastro de usuários pela API, com restrição de domínio de e-mail e verificação de duplicidade.
- Login e logout, com sessão baseada em JWT.
- Rotas protegidas e controle de permissões por papel (RBAC).
- Consulta de produtos, com nome, descrição, preço e estoque.
- Cadastro, atualização e exclusão lógica de produtos pela API.
- Edição e exclusão de produtos pela interface administrativa.
- Listagem, atualização e exclusão de usuários pela API administrativa.

A página de registro no frontend e a proteção de senhas com bcrypt foram trabalhadas posteriormente à versão do ZIP analisado. Confira se essas alterações estão presentes na sua cópia antes de executar os testes de autenticação. A listagem de itens excluídos e a restauração ainda precisam de revisão.

## Permissões

| Operação | USER | ADMIN |
| --- | --- | --- |
| Consultar produtos ativos | Sim | Sim |
| Cadastrar produtos | Não | Sim |
| Editar e excluir produtos | Não | Sim |
| Acessar a API de gerenciamento de usuários | Não | Sim |
| Listar excluídos e restaurar produtos (em revisão) | Não | Sim |

Os usuários novos recebem o papel `USER` por padrão. A autorização das operações administrativas é aplicada no backend, e não apenas na interface.

## Estrutura do projeto

```text
onboarding_opella/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── src/
│   │   ├── controllers/
│   │   ├── database/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   └── App.jsx
│   └── package.json
└── README.md
```

### Arquitetura

```text
React → HTTP/JSON → Express (Routes)
                       ↓
                 Middlewares JWT/RBAC
                       ↓
                   Controllers
                       ↓
                  Services / Prisma
                       ↓
                     SQLite
```

As rotas definem os endpoints; os middlewares verificam autenticação e permissões; os controllers recebem as requisições e retornam as respostas; os services concentram as regras de negócio; o Prisma realiza o acesso ao banco. Na versão atual, algumas operações de usuários ainda acessam o Prisma diretamente no controller.

## Como executar localmente

### Pré-requisitos

- Node.js 22.13 ou superior da linha 22, ou Node.js 24 LTS.
- npm e Git.
- Ferramentas de compilação nativa, caso a instalação de bcrypt ou better-sqlite3 solicite.

> O projeto usa versões distintas do Prisma Client/CLI e do adaptador SQLite. Se ocorrer um erro de compatibilidade, revise as versões dessas dependências em conjunto, preservando o schema e as migrations. Os passos abaixo não foram validados por execução na versão analisada.

### 1. Backend

A partir da raiz do repositório:

```bash
cd backend
npm ci
```

Crie ou configure o arquivo `backend/.env`:

```dotenv
DATABASE_URL="file:./dev.db"
JWT_SECRET="substitua-por-uma-chave-aleatoria-segura"
ALLOWED_EMAIL_DOMAIN="empresa.com"
FRONTEND_URL="http://localhost:5173"
PORT=3000
```

Substitua `empresa.com` pelo domínio corporativo autorizado. Gere uma chave secreta própria, por exemplo:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Copie o resultado para `JWT_SECRET`. Não publique a chave no GitHub.

Prepare o banco de dados e inicie o servidor:

```bash
npx prisma migrate dev
npx prisma generate
npm run dev
```

API: <http://localhost:3000/api>

O arquivo SQLite utilizado pelo código atual é `backend/prisma/dev.db`. Mantenha o `DATABASE_URL` consistente com esse caminho; o adaptador do Prisma ainda utiliza um caminho fixo no código.

### 2. Frontend

Em outro terminal, a partir da raiz do repositório:

```bash
cd frontend
npm ci
```

Crie ou configure `frontend/.env`:

```dotenv
VITE_API_URL=http://localhost:3000
```

Inicie a aplicação:

```bash
npm run dev
```

Interface web: <http://localhost:5173>

Para gerar a versão de produção do frontend, execute `npm run build` na pasta `frontend`.

## Banco de dados

O schema Prisma define as entidades `User` (dados cadastrais e role) e `Product` (dados do catálogo e exclusão lógica pelo campo `deletedAt`).

Para consultar os registros, execute na pasta `backend`:

```bash
npx prisma studio
```

Acesse <http://localhost:5555>.

### Primeiro administrador

Cadastre um usuário com um e-mail do domínio permitido, utilizando a página de registro caso ela já esteja integrada, ou o endpoint `POST /api/auth/register`. Em ambiente local, abra o Prisma Studio, localize esse usuário e altere sua role para `ADMIN`. Faça logout e login para receber um novo token com a permissão atualizada.

Não permita que usuários escolham a role ADMIN durante um cadastro público.

### Reset do banco (somente desenvolvimento)

```bash
npx prisma migrate reset
```

**Atenção:** esse comando elimina os dados existentes e reaplica as migrations. Faça backup se precisar preservar os registros.

## API REST

URL base: `http://localhost:3000/api`

| Método | Endpoint | Acesso |
| --- | --- | --- |
| GET | `/api` | Público |
| POST | `/api/auth/register` | Público (domínio permitido) |
| POST | `/api/auth/login` | Público |
| GET | `/api/users` | ADMIN |
| PUT | `/api/users/:id` | ADMIN |
| DELETE | `/api/users/:id` | ADMIN |
| GET | `/api/products` | Autenticado |
| GET | `/api/products/:id` | Autenticado |
| POST | `/api/products` | ADMIN |
| PUT | `/api/products/:id` | ADMIN |
| DELETE | `/api/products/:id` | ADMIN |
| GET | `/api/products/deleted` | ADMIN (em revisão) |
| PATCH | `/api/products/:id/restore` | ADMIN (em revisão) |

### Cadastro e login

Exemplo de corpo JSON para `POST /api/auth/register` (dados fictícios):

```json
{
  "name": "Usuário Teste",
  "email": "teste@empresa.com",
  "password": "SenhaDeTeste123!"
}
```

Use o domínio configurado no backend. Em seguida, envie o e-mail e a senha para `POST /api/auth/login`. O login retorna o token JWT e os dados do usuário. Utilize esse token nas requisições protegidas:

```http
Authorization: Bearer <token>
```

Códigos HTTP principais: `200` sucesso, `201` criação, `400` dados inválidos, `401` não autenticado ou credenciais inválidas, `403` acesso negado, `404` recurso não encontrado, `409` conflito e `500` erro interno.

## Documentação Swagger

Após integrar o `swagger-ui-express` ao Express e configurar a especificação OpenAPI em `backend/src/docs/swagger.js`, a documentação estará disponível em:

- Interface: <http://localhost:3000/api/docs>
- Especificação JSON: <http://localhost:3000/api/docs.json> (se a rota for adicionada).

Para testar operações protegidas, execute o login pelo Swagger, copie o token JWT, clique em **Authorize** e informe o token sem o prefixo `Bearer`. A interface adiciona o prefixo automaticamente.

A integração Swagger foi proposta posteriormente ao ZIP analisado; confirme a presença dos arquivos e da dependência antes de acessar essas URLs.

## Segurança e validação

- Utilizar `bcrypt.hash()` no cadastro e `bcrypt.compare()` no login, armazenando o hash na coluna `password`.
- Normalizar o e-mail no cadastro e no login.
- Validar a assinatura e a expiração do JWT e recuperar o identificador do usuário por `decoded.sub`.
- Proteger operações administrativas com o middleware `authorize('ADMIN')`.
- Não expor senhas, hashes ou chaves secretas nas respostas ou nos logs.
- Validar a permissão atual de usuários removidos, bloqueados ou rebaixados, evitando a reutilização de tokens antigos.
- Validar a propriedade do e-mail corporativo ou aprovar cadastros antes de conceder acesso, se necessário.

## Próximas etapas

- [ ] Confirmar as correções locais de bcrypt, cadastro e JWT.
- [ ] Adequar o domínio ao enunciado de configurações de rastreadores e segmentar as informações conforme o banco.
- [ ] Integrar e testar a documentação Swagger.
- [ ] Criar Dockerfiles e Docker Compose, com volume persistente para SQLite e migrations na inicialização.
- [ ] Criar a interface de gerenciamento de usuários e proteger o último administrador.
- [ ] Finalizar cadastro de produtos pela interface, listagem de excluídos e restauração.
- [ ] Melhorar mensagens de sucesso, erro e carregamento.
- [ ] Adicionar testes de integração de autenticação, autorização e operações do catálogo.
- [ ] Revisar o repositório GitHub e publicar as alterações com commits convencionais.

A execução por `docker compose up --build` será documentada após a implementação e validação da infraestrutura. Na versão analisada, ainda não existem Dockerfiles nem arquivo Compose.

Projeto atualmente em desenvolvimento.
