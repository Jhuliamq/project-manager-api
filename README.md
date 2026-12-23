# Project Manager API

API REST desenvolvida em **NestJS** com persistência em **MongoDB (Mongoose)** e execução containerizada via **Docker Compose** para gerenciamento de usuários e tarefas de um quadro Kanban.

> Escopo conforme o desafio: não inclui autenticação, comentários nem subtarefas.

## Tecnologias

- Node.js / TypeScript
- NestJS (`@nestjs/config`, `@nestjs/mongoose`, `@nestjs/mapped-types`)
- MongoDB + Mongoose
- Validação com DTOs (`class-validator` e `class-transformer`)
- Docker e Docker Compose

## Pré-requisitos

- Docker Desktop instalado e em execução

## Estrutura do projeto

```text
src/
├── common/
│   └── pipes/
│       └── parse-object-id.pipe.ts
├── users/
│   ├── dto/
│   │   ├── create-user.dto.ts
│   │   └── update-user.dto.ts
│   ├── schemas/
│   │   └── user.schema.ts
│   ├── users.controller.ts
│   ├── users.module.ts
│   └── users.service.ts
├── tasks/
│   ├── dto/
│   │   ├── add-participants.dto.ts
│   │   ├── create-task.dto.ts
│   │   ├── update-task-progress.dto.ts
│   │   ├── update-task-status.dto.ts
│   │   └── update-task.dto.ts
│   ├── enums/
│   │   ├── task-priority.enum.ts
│   │   └── task-status.enum.ts
│   ├── schemas/
│   │   └── task.schema.ts
│   ├── tasks.controller.ts
│   ├── tasks.module.ts
│   └── tasks.service.ts
├── app.module.ts
└── main.ts
```

## Como executar com Docker Compose

1. Clone o repositório e entre na pasta do projeto:
   ```bash
   git clone [https://github.com/Jhuliamq/project-manager-api.git](https://github.com/Jhuliamq/project-manager-api.git)
   cd project-manager-api
   ```
2. (Opcional) Caso queira executar fora do Docker, copie `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
3. Suba a API e o MongoDB:
   ```bash
   docker compose up --build -d
   ```
4. Acompanhe os logs (opcional):
   ```bash
   docker compose logs -f api
   ```

A API ficará disponível em `http://localhost:3000`.

Para encerrar os containers:
```bash
docker compose down
```
*(Para encerrar e apagar também os dados do banco: `docker compose down -v`.)*

## Endpoints

### Usuários (`/users`)

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/users` | Cadastra um novo usuário (`name`, `email`, `photoUrl?`, `role?`) |
| `GET` | `/users` | Lista todos os usuários |
| `GET` | `/users/:id` | Consulta um usuário pelo ID |
| `PATCH` | `/users/:id` | Atualiza os dados de um usuário |

### Tarefas / Kanban (`/tasks`)

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `POST` | `/tasks` | Cria uma nova tarefa |
| `GET` | `/tasks` | Lista todas as tarefas |
| `GET` | `/tasks/:id` | Consulta uma tarefa específica |
| `PATCH` | `/tasks/:id` | Atualiza os dados da tarefa (`createdBy` não é alterável) |
| `DELETE` | `/tasks/:id` | Remove uma tarefa |
| `PATCH` | `/tasks/:id/status` | Altera a coluna (`To Do`, `In Progress`, `Done`) |
| `PATCH` | `/tasks/:id/progress` | Atualiza o progresso (`0` a `100`) |
| `POST` | `/tasks/:id/participants` | Associa um ou mais usuários à tarefa sem duplicar |

## Regras de negócio e validações

- Toda tarefa exige um usuário responsável pela criação (`createdBy`), validado no banco.
- `status` aceita apenas `To Do`, `In Progress` ou `Done`.
- `priority` aceita `Low`, `Mid` ou `High`.
- `progress` deve ser um número inteiro entre `0` e `100`.
- `endDate` não pode ser anterior a `startDate`.
- `createdAt` é preenchido automaticamente pelo MongoDB.
- IDs de rota e referências passam por validação de `ObjectId`.
- E-mails duplicados retornam `409 Conflict`.
- Campos extras não previstos nos DTOs são rejeitados com `400 Bad Request`.
- Criador e participantes são retornados populados (incluindo `photoUrl`, se houver).

## Exemplos de payloads

### Criar usuário (`POST /users`)
```json
{
  "name": "Ana Silva",
  "email": "ana.silva@example.com",
  "photoUrl": "[https://i.pravatar.cc/150?img=5](https://i.pravatar.cc/150?img=5)",
  "role": "Product Owner"
}
```

### Criar tarefa (`POST /tasks`)
```json
{
  "title": "Estruturar quadro Kanban",
  "description": "Criar modelagem de tarefas e usuários com NestJS e MongoDB.",
  "status": "To Do",
  "priority": "Mid",
  "progress": 0,
  "createdBy": "<USER_ID>",
  "participants": ["<USER_ID>"],
  "startDate": "2026-12-22T09:00:00.000Z",
  "endDate": "2026-12-29T18:00:00.000Z"
}
```

### Atualizar status (`PATCH /tasks/:id/status`)
```json
{
  "status": "In Progress"
}
```

### Atualizar progresso (`PATCH /tasks/:id/progress`)
```json
{
  "progress": 60
}
```

### Associar participantes (`POST /tasks/:id/participants`)
```json
{
  "participantIds": ["<USER_ID>"]
}
```