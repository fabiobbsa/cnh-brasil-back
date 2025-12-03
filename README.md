# Auto-Rota API 🚗

Backend API em **Node.js + TypeScript + NestJS** para a plataforma Auto-Rota - conectando alunos e instrutores de trânsito autônomos.

## 🏗️ Arquitetura

### Stack Tecnológica

- **Framework**: NestJS 10.x (Enterprise-grade Node.js framework)
- **Linguagem**: TypeScript 5.3
- **Database**: PostgreSQL 16 + Prisma ORM
- **Cache**: Redis 7
- **Autenticação**: JWT + Passport
- **Documentação**: Swagger/OpenAPI
- **Validação**: Class-validator + Class-transformer
- **Testing**: Jest

### Estrutura do Projeto

```
src/
├── modules/              # Módulos da aplicação
│   ├── auth/            # Autenticação e autorização
│   ├── users/           # Gerenciamento de usuários
│   ├── instructors/     # Perfis de instrutores
│   ├── lessons/         # Agendamento de aulas
│   ├── payments/        # Processamento de pagamentos
│   ├── reviews/         # Sistema de avaliações
│   ├── categories/      # Categorias CNH
│   ├── notifications/   # Notificações push/email/SMS
│   ├── messages/        # Chat em tempo real
│   └── renach/          # Integração Detran/Renach
├── prisma/              # Prisma service (global)
├── common/              # Guards, decorators, filters
├── config/              # Configurações
├── main.ts              # Entry point
└── app.module.ts        # Root module
```

## 🚀 Quick Start

### Pré-requisitos

- Node.js 20+ LTS
- Docker & Docker Compose
- PostgreSQL 16 (ou use Docker)
- Redis 7 (ou use Docker)

### 1. Instalação

```bash
# Clone o repositório
git clone https://github.com/fabiobbsa/cnh-brasil-back.git
cd cnh-brasil-back

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais
```

### 2. Configurar Banco de Dados

#### Opção A: Usar Docker (Recomendado)

```bash
# Iniciar PostgreSQL + Redis + API
docker-compose up -d

# Ver logs
docker-compose logs -f api
```

#### Opção B: PostgreSQL local

```bash
# Edite DATABASE_URL no .env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/autorota?schema=public"

# Gerar Prisma Client
npm run prisma:generate

# Rodar migrations
npm run prisma:migrate

# Seed inicial (categorias CNH)
npm run prisma:seed
```

### 3. Rodar a Aplicação

```bash
# Development (com hot-reload)
npm run start:dev

# Production build
npm run build
npm run start:prod

# Debug mode
npm run start:debug
```

### 4. Acessar a API

- **API**: http://localhost:3000/api/v1
- **Swagger Docs**: http://localhost:3000/docs
- **Prisma Studio**: http://localhost:5555 (ou `npm run prisma:studio`)
- **Health Check**: http://localhost:3000/api/v1/health

## 📚 Endpoints Principais

### Autenticação

```bash
POST /api/v1/auth/register       # Registrar usuário
POST /api/v1/auth/login          # Login
POST /api/v1/auth/refresh        # Refresh token
GET  /api/v1/auth/me             # Perfil atual
```

### Usuários

```bash
GET    /api/v1/users/profile     # Obter perfil
PATCH  /api/v1/users/profile     # Atualizar perfil
GET    /api/v1/users/:id         # Buscar usuário por ID
```

### Instrutores

```bash
GET    /api/v1/instructors                    # Listar instrutores
GET    /api/v1/instructors?category=B&city=SP # Filtrar por categoria e cidade
GET    /api/v1/instructors/:id                # Detalhes do instrutor
POST   /api/v1/instructors                    # Criar perfil instrutor
PATCH  /api/v1/instructors/:id                # Atualizar perfil
```

### Aulas

```bash
POST   /api/v1/lessons           # Agendar aula
GET    /api/v1/lessons           # Listar minhas aulas
GET    /api/v1/lessons/:id       # Detalhes da aula
PATCH  /api/v1/lessons/:id       # Atualizar aula (confirmar, cancelar, etc)
```

### Categorias CNH

```bash
GET    /api/v1/categories        # Listar categorias (A, B, AB, C, D, E, ACC)
GET    /api/v1/categories/:id    # Detalhes da categoria
```

## 🔐 Autenticação

### JWT Authentication

Todas as rotas protegidas requerem token Bearer no header:

```bash
Authorization: Bearer <seu_token_aqui>
```

### Exemplo de Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "Str0ngP@ssw0rd!"
  }'
```

Resposta:
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "fullName": "João Silva",
    "role": "STUDENT"
  }
}
```

## 🗄️ Banco de Dados

### Schema Prisma

O projeto usa Prisma ORM com 14 tabelas principais:

- `users` - Usuários (alunos, instrutores, admins)
- `instructors` - Perfil de instrutores
- `instructor_credentials` - Credenciais Detran/CNH
- `categories` - Categorias CNH (A, B, C, D, E, AB, ACC)
- `instructor_categories` - Relação N:M
- `instructor_availability` - Agenda de disponibilidade
- `lessons` - Aulas agendadas
- `payments` - Pagamentos (PIX, cartão)
- `reviews` - Avaliações de instrutores
- `renach_records` - Integração Renach
- `notifications` - Notificações
- `messages` - Chat entre usuários
- `favorites` - Instrutores favoritos
- `admin_logs` - Logs de auditoria

### Migrations

```bash
# Criar nova migration
npx prisma migrate dev --name migration_name

# Aplicar migrations em produção
npx prisma migrate deploy

# Reset database (desenvolvimento)
npx prisma migrate reset

# Abrir Prisma Studio (GUI)
npm run prisma:studio
```

## 🧪 Testes

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov

# Watch mode
npm run test:watch
```

## 📦 Scripts Disponíveis

```bash
npm run build              # Build para produção
npm run start              # Iniciar aplicação
npm run start:dev          # Desenvolvimento com hot-reload
npm run start:prod         # Produção
npm run lint               # Linter (ESLint)
npm run format             # Formatar código (Prettier)
npm run prisma:generate    # Gerar Prisma Client
npm run prisma:migrate     # Rodar migrations
npm run prisma:studio      # Abrir Prisma Studio
npm run prisma:seed        # Seed do banco
npm run docker:up          # Docker Compose up
npm run docker:down        # Docker Compose down
```

## 🐳 Docker

### Desenvolvimento

```bash
# Iniciar todos os serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Reiniciar apenas a API
docker-compose restart api

# Parar tudo
docker-compose down
```

### Produção

```bash
# Build da imagem
docker build -t autorota-api:latest .

# Rodar container
docker run -d \
  -p 3000:3000 \
  -e DATABASE_URL="postgresql://..." \
  --name autorota-api \
  autorota-api:latest
```

## 🔒 Variáveis de Ambiente

Veja `.env.example` para todas as variáveis disponíveis:

```env
# Essenciais
NODE_ENV=development
PORT=3000
DATABASE_URL="postgresql://..."
JWT_SECRET="your-secret-here"

# Integrações (opcional)
STRIPE_SECRET_KEY=
SENDGRID_API_KEY=
TWILIO_AUTH_TOKEN=
RENACH_API_KEY=
```

## 🚢 Deploy

### Opções de Deploy

1. **Railway** (Recomendado - PaaS)
2. **Render** (Free tier disponível)
3. **AWS EC2 + RDS**
4. **Google Cloud Run**
5. **Heroku**
6. **DigitalOcean App Platform**

### Deploy no Railway

```bash
# Instalar Railway CLI
npm install -g @railway/cli

# Login
railway login

# Criar projeto
railway init

# Deploy
railway up
```

## 📝 Convenções de Código

- **Padrão**: ESLint + Prettier (configurado)
- **Commits**: Conventional Commits
- **Branches**: feature/, bugfix/, hotfix/
- **Code Style**: Airbnb TypeScript

### Exemplo de Commit

```bash
git commit -m "feat(auth): add JWT refresh token endpoint"
git commit -m "fix(lessons): resolve scheduling conflict bug"
git commit -m "docs(readme): update deployment instructions"
```

## 🛣️ Roadmap

### ✅ Fase 1 - MVP (Completo)
- [x] Estrutura NestJS
- [x] Prisma ORM + PostgreSQL
- [x] Autenticação JWT
- [x] CRUD Usuários
- [x] CRUD Instrutores
- [x] CRUD Aulas
- [x] Sistema de Categorias

### 🔨 Fase 2 - Core Features (Em Progresso)
- [ ] Sistema de Pagamentos (Stripe/Mercado Pago)
- [ ] Sistema de Avaliações
- [ ] Upload de arquivos (S3)
- [ ] Notificações (Email/SMS/Push)
- [ ] Chat em tempo real (WebSockets)

### 🚀 Fase 3 - Integrações
- [ ] Integração Renach (Detran)
- [ ] Geolocalização (Google Maps)
- [ ] Busca avançada por proximidade
- [ ] Sistema de agendamento inteligente

### 📈 Fase 4 - Avançado
- [ ] Dashboard de analytics
- [ ] Sistema de relatórios
- [ ] Cache com Redis
- [ ] Fila de jobs (Bull)
- [ ] Rate limiting avançado
- [ ] Monitoramento (Sentry, New Relic)

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'feat: add MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📄 Licença

**Copyright © 2025 Fabio Barbosa. Todos os direitos reservados.**

Este é um software proprietário. Uso comercial, redistribuição ou cópia são proibidos sem autorização expressa.

---

## 📞 Contato

**Desenvolvedor**: Fabio Barbosa  
**Email**: fabiobbsa@outlook.com  
**Frontend**: [cnh-brasil](https://github.com/fabiobbsa/cnh-brasil)

---

**Desenvolvido com ❤️ usando NestJS + TypeScript**