# 🏗️ Arquitetura do Sistema Auto-Rota

## Visão Geral

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)                  │
│                  http://localhost:5173                      │
│  - Landing Page                                             │
│  - Busca de Instrutores                                     │
│  - Dashboard do Instrutor                                   │
│  - Agendamento de Aulas                                     │
└────────────────────┬────────────────────────────────────────┘
                     │ REST API (HTTPS)
                     │ WebSocket (Chat)
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   BACKEND (NestJS + TypeScript)             │
│                  http://localhost:3000/api/v1               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  API Gateway + Rate Limiting + CORS                  │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Auth Module (JWT + Passport)                        │   │
│  │  - Registration, Login, Refresh Token                │   │
│  └──────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Core Modules                                        │   │
│  │  ├─ Users (Perfis, Endereços)                        │   │
│  │  ├─ Instructors (Credenciais, Disponibilidade)       │   │
│  │  ├─ Lessons (Agendamento, Status)                    │   │
│  │  ├─ Payments (PIX, Cartão, Split)                    │   │
│  │  ├─ Reviews (Avaliações, Ratings)                    │   │
│  │  ├─ Categories (CNH A, B, C, D, E, AB, ACC)          │   │
│  │  ├─ Messages (Chat em Tempo Real)                    │   │
│  │  ├─ Notifications (Push, Email, SMS)                 │   │
│  │  └─ Renach (Integração Detran)                       │   │
│  └──────────────────────────────────────────────────────┘   │
└────────────────────┬────────────────────────────────────────┘
                     │ Prisma ORM
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   DATABASE (PostgreSQL 16)                  │
│                  postgresql://localhost:5432/autorota       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  14 Tabelas Principais:                              │   │
│  │  • users                    • payments               │   │
│  │  • instructors              • reviews                │   │
│  │  • instructor_credentials   • renach_records         │   │
│  │  • instructor_categories    • notifications          │   │
│  │  • instructor_availability  • messages               │   │
│  │  • categories               • favorites              │   │
│  │  • lessons                  • admin_logs             │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      CACHE (Redis 7)                        │
│                  redis://localhost:6379                     │
│  - Sessões de usuário                                       │
│  - Cache de queries frequentes                              │
│  - Bull Queue (jobs assíncronos)                            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                   EXTERNAL SERVICES                         │
│  - Stripe/Mercado Pago (Payments)                           │
│  - AWS S3 (File Storage)                                    │
│  - SendGrid (Email)                                         │
│  - Twilio (SMS)                                             │
│  - Firebase (Push Notifications)                            │
│  - Renach API (Detran Integration)                          │
│  - Google Maps API (Geolocation)                            │
└─────────────────────────────────────────────────────────────┘
```

---

## 📊 Fluxo de Dados

### 1. Registro de Usuário

```
Frontend                Backend                  Database
   │                       │                         │
   │──── POST /auth/register ──→│                    │
   │      { email, password }   │                    │
   │                            │                    │
   │                            │── Hash Password ───│
   │                            │                    │
   │                            │── CREATE user ────→│
   │                            │                    │
   │                            │←─── User data ─────│
   │                            │                    │
   │                            │── Generate JWT ────│
   │                            │                    │
   │←── { accessToken, user } ──│                    │
   │                            │                    │
```

### 2. Busca de Instrutores

```
Frontend                Backend                  Database
   │                       │                         │
   │── GET /instructors?   │                         │
   │    category=B&city=SP │                         │
   │                       │                         │
   │                       │── Query with filters ──→│
   │                       │                         │
   │                       │←─ Instructors list ─────│
   │                       │                         │
   │←── [instructor1,      │                         │
   │     instructor2, ...] │                         │
   │                       │                         │
```

### 3. Agendamento de Aula

```
Frontend          Backend              Database         Notifications
   │                 │                     │                  │
   │── POST /lessons │                     │                  │
   │   { instructorId,│                    │                  │
   │     date, time } │                    │                  │
   │                 │                     │                  │
   │                 │── Check availability→│                 │
   │                 │←─── OK ─────────────│                 │
   │                 │                     │                  │
   │                 │── CREATE lesson ────→│                 │
   │                 │                     │                  │
   │                 │← Lesson created ────│                  │
   │                 │                     │                  │
   │                 │── Send notification ────────────────→ │
   │                 │   to instructor     │                 │
   │                 │                     │                  │
   │←── Lesson data ─│                     │                  │
   │                 │                     │                  │
```

---

## 🗂️ Estrutura de Pastas Completa

### Backend
```
cnh-brasil-back/
├── prisma/
│   ├── schema.prisma          # Schema do banco de dados
│   ├── seed.ts                # Dados iniciais (categorias)
│   └── migrations/            # Histórico de migrations
├── src/
│   ├── modules/
│   │   ├── auth/              # Autenticação
│   │   │   ├── auth.module.ts
│   │   │   ├── auth.service.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── dto/           # Data Transfer Objects
│   │   │   ├── guards/        # JWT, Local, Roles Guards
│   │   │   └── strategies/    # JWT, Local Strategies
│   │   ├── users/
│   │   ├── instructors/
│   │   ├── lessons/
│   │   ├── payments/
│   │   ├── reviews/
│   │   ├── categories/
│   │   ├── notifications/
│   │   ├── messages/
│   │   └── renach/
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   ├── common/                # Shared resources
│   │   ├── decorators/
│   │   ├── filters/
│   │   ├── interceptors/
│   │   └── pipes/
│   ├── config/                # Configuration
│   ├── app.module.ts
│   ├── main.ts
│   └── health.controller.ts
├── test/                      # E2E tests
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
├── .env
└── README.md
```

### Frontend
```
cnh-brasil/
├── src/
│   ├── components/
│   │   ├── home/              # Landing page components
│   │   ├── instructors/       # Instructor components
│   │   ├── layout/            # Header, Footer
│   │   └── ui/                # shadcn/ui components
│   ├── pages/
│   │   ├── Index.tsx          # Landing page
│   │   ├── Instructors.tsx    # Browse instructors
│   │   ├── InstructorDashboard.tsx
│   │   └── NotFound.tsx
│   ├── hooks/                 # Custom React hooks
│   ├── lib/                   # Utilities
│   ├── App.tsx
│   └── main.tsx
├── public/
├── package.json
├── vite.config.ts
└── tailwind.config.ts
```

---

## 🔐 Segurança

### Implementado
✅ **Autenticação JWT** com refresh tokens  
✅ **Password hashing** com bcrypt (salt rounds: 10)  
✅ **CORS** configurado para frontend  
✅ **Helmet** (Security headers)  
✅ **Rate Limiting** (10 requests/min)  
✅ **Validação de inputs** com class-validator  
✅ **Role-based access control** (RBAC)  

### A Implementar
⏳ **2FA** (Two-Factor Authentication)  
⏳ **OAuth2** (Google, Facebook login)  
⏳ **API Keys** para integrações  
⏳ **Webhook signatures** para pagamentos  

---

## 📈 Performance

### Backend
- **Response Time**: < 100ms (queries simples)
- **Throughput**: 1000+ requests/segundo (testar)
- **Cache**: Redis para queries frequentes
- **Database**: Índices otimizados em todas as queries

### Frontend
- **First Contentful Paint**: < 1.8s
- **Time to Interactive**: < 3.8s
- **Build size**: ~200KB (gzipped)
- **Lazy loading**: Componentes e rotas

---

## 🚀 Deploy

### Backend (Railway/Render)
```bash
# Ambiente de Produção
NODE_ENV=production
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
JWT_SECRET=<strong-secret>
```

### Frontend (Vercel)
```bash
# Build automatizado no push para main
VITE_API_URL=https://api.autorota.com/api/v1
```

---

## 📝 Próximos Passos

### Curto Prazo (1-2 semanas)
- [ ] Implementar sistema de pagamentos
- [ ] Upload de documentos (CNH, credenciais)
- [ ] Sistema de avaliações completo
- [ ] Notificações por email

### Médio Prazo (1 mês)
- [ ] Chat em tempo real (WebSockets)
- [ ] Integração Renach real
- [ ] Dashboard de analytics
- [ ] Testes E2E completos

### Longo Prazo (2-3 meses)
- [ ] App mobile (React Native)
- [ ] Sistema de geolocalização avançado
- [ ] Machine Learning para recomendações
- [ ] Internacionalização (i18n)

---

**Desenvolvido por Fabio Barbosa - 2025**
