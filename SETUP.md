# 🚀 Guia de Setup - Auto-Rota API

## Instalação Inicial

### 1. Instalar Dependências

```bash
npm install
```

### 2. Configurar Variáveis de Ambiente

```bash
cp .env.example .env
```

Edite o `.env` com suas credenciais (já tem valores padrão para desenvolvimento).

### 3. Iniciar Banco de Dados com Docker

**Opção A: Docker Compose (Mais Fácil)**

```bash
# Iniciar PostgreSQL + Redis
docker-compose up -d postgres redis

# Verificar se está rodando
docker-compose ps
```

**Opção B: Instalar PostgreSQL localmente**

Se preferir instalar PostgreSQL e Redis na sua máquina, siga as instruções oficiais e ajuste a `DATABASE_URL` no `.env`.

### 4. Configurar Prisma

```bash
# Gerar Prisma Client
npm run prisma:generate

# Rodar migrations (criar tabelas)
npm run prisma:migrate

# Popular banco com dados iniciais (categorias CNH)
npm run prisma:seed
```

### 5. Iniciar a Aplicação

```bash
# Modo desenvolvimento (hot-reload)
npm run start:dev
```

A API estará disponível em:
- **API**: http://localhost:3000/api/v1
- **Swagger**: http://localhost:3000/docs
- **Health**: http://localhost:3000/api/v1/health

### 6. (Opcional) Prisma Studio

Interface visual para visualizar e editar dados do banco:

```bash
npm run prisma:studio
```

Abre em: http://localhost:5555

---

## 🧪 Testar a API

### 1. Health Check

```bash
curl http://localhost:3000/api/v1/health
```

### 2. Registrar Usuário

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@example.com",
    "password": "Senha@123",
    "fullName": "João da Silva",
    "phone": "+5511999999999",
    "cpf": "12345678900",
    "dateOfBirth": "1990-01-15",
    "role": "STUDENT"
  }'
```

### 3. Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "teste@example.com",
    "password": "Senha@123"
  }'
```

Copie o `accessToken` da resposta.

### 4. Buscar Perfil (com autenticação)

```bash
curl http://localhost:3000/api/v1/auth/me \
  -H "Authorization: Bearer SEU_TOKEN_AQUI"
```

### 5. Listar Categorias CNH

```bash
curl http://localhost:3000/api/v1/categories
```

### 6. Listar Instrutores

```bash
curl http://localhost:3000/api/v1/instructors
```

---

## 🐛 Troubleshooting

### Problema: "Cannot connect to database"

**Solução:**
```bash
# Verificar se PostgreSQL está rodando
docker-compose ps

# Ver logs
docker-compose logs postgres

# Reiniciar
docker-compose restart postgres
```

### Problema: "Prisma Client not generated"

**Solução:**
```bash
npm run prisma:generate
```

### Problema: "Port 3000 already in use"

**Solução:**
Altere a variável `PORT` no `.env` para outra porta (ex: 3001).

### Problema: Migrations falham

**Solução:**
```bash
# Reset do banco (⚠️ apaga todos os dados)
npm run prisma:migrate reset

# Aplicar migrations novamente
npm run prisma:migrate
```

---

## 📊 Próximos Passos

1. **Explore a documentação Swagger**: http://localhost:3000/docs
2. **Use Prisma Studio** para visualizar dados: `npm run prisma:studio`
3. **Conecte o frontend**: Aponte o `VITE_API_URL` para `http://localhost:3000/api/v1`
4. **Implemente features adicionais**: Pagamentos, Reviews, Chat, etc.

---

## 🎯 Comandos Úteis

```bash
# Ver logs em tempo real
docker-compose logs -f

# Parar tudo
docker-compose down

# Resetar banco de dados
npm run prisma:migrate reset

# Formatar código
npm run format

# Lint
npm run lint

# Build para produção
npm run build

# Testes
npm run test
```

---

**Está tudo pronto! 🎉**

Caso precise de ajuda, consulte o [README.md](./README.md) completo.
