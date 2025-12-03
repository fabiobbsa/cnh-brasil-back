# 🚀 Guia Rápido de Comandos - Auto-Rota API

## Setup Inicial

```bash
# 1. Instalar dependências
npm install

# 2. Configurar ambiente
cp .env.example .env

# 3. Iniciar banco de dados
docker-compose up -d postgres redis

# 4. Setup Prisma
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed

# 5. Iniciar aplicação
npm run start:dev
```

---

## Desenvolvimento

### Iniciar

```bash
# Desenvolvimento (hot-reload)
npm run start:dev

# Debug mode
npm run start:debug

# Production mode
npm run build && npm run start:prod
```

### Docker

```bash
# Iniciar tudo (PostgreSQL + Redis + API)
docker-compose up -d

# Ver logs
docker-compose logs -f
docker-compose logs -f api

# Reiniciar serviço
docker-compose restart api

# Parar tudo
docker-compose down

# Limpar volumes (⚠️ apaga dados)
docker-compose down -v
```

### Prisma

```bash
# Gerar Prisma Client
npm run prisma:generate

# Criar migration
npx prisma migrate dev --name migration_name

# Aplicar migrations
npm run prisma:migrate

# Reset banco (⚠️ apaga tudo)
npm run prisma:migrate reset

# Abrir Prisma Studio (GUI)
npm run prisma:studio

# Seed (popular dados iniciais)
npm run prisma:seed

# Ver status das migrations
npx prisma migrate status

# Deploy migrations (produção)
npx prisma migrate deploy
```

---

## Testes

```bash
# Unit tests
npm run test

# Watch mode
npm run test:watch

# E2E tests
npm run test:e2e

# Coverage
npm run test:cov

# Specific test file
npm run test auth.service.spec.ts
```

---

## Code Quality

```bash
# Lint
npm run lint

# Lint + Fix
npm run lint -- --fix

# Format code
npm run format

# Check types
npx tsc --noEmit
```

---

## Database

```bash
# Connect to PostgreSQL
docker exec -it autorota-postgres psql -U postgres -d autorota

# Backup database
docker exec autorota-postgres pg_dump -U postgres autorota > backup.sql

# Restore database
docker exec -i autorota-postgres psql -U postgres autorota < backup.sql

# Redis CLI
docker exec -it autorota-redis redis-cli
```

---

## Debugging

### Ver Logs

```bash
# API logs
docker-compose logs -f api

# PostgreSQL logs
docker-compose logs -f postgres

# Redis logs
docker-compose logs -f redis
```

### VS Code Debug

1. Adicione ao `.vscode/launch.json`:

```json
{
  "type": "node",
  "request": "attach",
  "name": "Attach to NestJS",
  "port": 9229,
  "restart": true,
  "stopOnEntry": false,
  "sourceMaps": true
}
```

2. Execute: `npm run start:debug`
3. Pressione F5 no VS Code

---

## Produção

### Build

```bash
# Build
npm run build

# Test production build
npm run start:prod
```

### Deploy Railway

```bash
# Install CLI
npm install -g @railway/cli

# Login
railway login

# Init project
railway init

# Deploy
railway up

# Open in browser
railway open
```

### Deploy Render

```yaml
# render.yaml
services:
  - type: web
    name: autorota-api
    env: node
    buildCommand: npm install && npx prisma generate && npm run build
    startCommand: npm run start:prod
```

---

## URLs Úteis (Desenvolvimento)

| Serviço | URL |
|---------|-----|
| API | http://localhost:3000/api/v1 |
| Swagger Docs | http://localhost:3000/docs |
| Health Check | http://localhost:3000/api/v1/health |
| Prisma Studio | http://localhost:5555 |
| PostgreSQL | postgresql://postgres:postgres@localhost:5432/autorota |
| Redis | redis://localhost:6379 |

---

## Exemplos de Requisições

### Health Check

```bash
curl http://localhost:3000/api/v1/health
```

### Register

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!",
    "fullName": "João Silva",
    "phone": "+5511999999999",
    "cpf": "12345678900",
    "dateOfBirth": "1990-01-15",
    "role": "STUDENT"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Password123!"
  }'
```

### Get Profile (com token)

```bash
curl http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### List Instructors

```bash
curl "http://localhost:3000/api/v1/instructors?category=B&city=São Paulo"
```

### List Categories

```bash
curl http://localhost:3000/api/v1/categories
```

---

## Troubleshooting

### Port 3000 já em uso

```bash
# Encontrar processo
lsof -i :3000

# Matar processo
kill -9 PID
```

### Prisma Client não encontrado

```bash
npm run prisma:generate
```

### Migrations falhando

```bash
# Ver status
npx prisma migrate status

# Reset (⚠️ apaga dados)
npm run prisma:migrate reset
```

### Container não inicia

```bash
# Ver logs
docker-compose logs postgres

# Remover e recriar
docker-compose down -v
docker-compose up -d
```

---

## Atalhos do VS Code

| Atalho | Ação |
|--------|------|
| `Ctrl+Shift+P` | Command Palette |
| `Ctrl+P` | Quick File Open |
| `F5` | Start Debugging |
| `Ctrl+Shift+F` | Search in Files |
| `Ctrl+\`` | Toggle Terminal |

---

## Package.json Scripts

```json
{
  "build": "nest build",
  "start": "nest start",
  "start:dev": "nest start --watch",
  "start:debug": "nest start --debug --watch",
  "start:prod": "node dist/main",
  "lint": "eslint \"{src,test}/**/*.ts\" --fix",
  "test": "jest",
  "test:watch": "jest --watch",
  "test:cov": "jest --coverage",
  "test:e2e": "jest --config ./test/jest-e2e.json",
  "prisma:generate": "prisma generate",
  "prisma:migrate": "prisma migrate dev",
  "prisma:studio": "prisma studio",
  "prisma:seed": "ts-node prisma/seed.ts",
  "docker:up": "docker-compose up -d",
  "docker:down": "docker-compose down"
}
```

---

**Consulte os arquivos para mais detalhes:**
- 📖 [README.md](./README.md) - Documentação completa
- 🏗️ [ARCHITECTURE.md](./ARCHITECTURE.md) - Arquitetura do sistema
- 🚀 [SETUP.md](./SETUP.md) - Guia de setup detalhado
- 🏆 [BEST-PRACTICES.md](./BEST-PRACTICES.md) - Melhores práticas
