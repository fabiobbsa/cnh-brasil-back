# 🏆 Melhores Práticas e Padrões - Auto-Rota Backend

## 📐 Arquitetura e Design Patterns

### 1. **Arquitetura em Camadas (Layered Architecture)**

```
Controller → Service → Repository (Prisma) → Database
```

- **Controller**: Recebe requisições HTTP, valida dados, retorna respostas
- **Service**: Lógica de negócio, orquestração
- **Repository**: Acesso a dados (abstraído pelo Prisma)

**Exemplo:**
```typescript
// auth.controller.ts
@Post('login')
async login(@Body() loginDto: LoginDto) {
  return this.authService.login(loginDto); // Delega para Service
}

// auth.service.ts
async login(loginDto: LoginDto) {
  const user = await this.usersService.findByEmail(loginDto.email); // Service chama Service
  // ... lógica de negócio
}

// users.service.ts
async findByEmail(email: string) {
  return this.prisma.user.findUnique({ where: { email } }); // Service usa Prisma
}
```

---

### 2. **Dependency Injection (DI)**

NestJS usa DI para gerenciar dependências automaticamente:

```typescript
@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService, // Injetado automaticamente
    private jwtService: JwtService,     // Injetado automaticamente
  ) {}
}
```

**Benefícios:**
- ✅ Testabilidade (fácil mockar dependências)
- ✅ Baixo acoplamento
- ✅ Reutilização de código

---

### 3. **Data Transfer Objects (DTOs)**

Validação e tipagem forte de dados de entrada:

```typescript
export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)/, {
    message: 'Password must contain uppercase, lowercase and number',
  })
  password: string;
}
```

**Benefícios:**
- ✅ Validação automática
- ✅ Documentação Swagger automática
- ✅ Type safety

---

### 4. **Guards e Middlewares**

Autenticação e autorização de forma declarativa:

```typescript
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.INSTRUCTOR)
@Patch(':id')
async update(@Param('id') id: string, @Body() updateData: any) {
  return this.instructorsService.update(id, updateData);
}
```

**Guards implementados:**
- `JwtAuthGuard`: Valida token JWT
- `LocalAuthGuard`: Valida email/senha
- `RolesGuard`: Valida role do usuário
- `ThrottlerGuard`: Rate limiting

---

### 5. **Exception Filters**

Tratamento consistente de erros:

```typescript
throw new NotFoundException('User not found');
throw new UnauthorizedException('Invalid credentials');
throw new ConflictException('Email already exists');
```

---

### 6. **Prisma ORM Best Practices**

#### **Include vs Select**
```typescript
// ❌ Retorna tudo (pode ser muito)
const user = await prisma.user.findUnique({ where: { id } });

// ✅ Retorna apenas o necessário
const user = await prisma.user.findUnique({
  where: { id },
  select: {
    id: true,
    email: true,
    fullName: true,
  },
});
```

#### **Soft Delete**
```typescript
// Não deletar de verdade, marcar como deletado
async remove(id: string) {
  return this.prisma.user.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}
```

#### **Transactions**
```typescript
async createLesson(data: CreateLessonDto) {
  return this.prisma.$transaction(async (tx) => {
    // 1. Criar aula
    const lesson = await tx.lesson.create({ data });
    
    // 2. Atualizar estatísticas do instrutor
    await tx.instructor.update({
      where: { id: data.instructorId },
      data: { totalLessonsGiven: { increment: 1 } },
    });
    
    // 3. Criar notificação
    await tx.notification.create({
      data: { /* ... */ },
    });
    
    return lesson;
  });
}
```

---

## 🔒 Segurança

### 1. **Password Hashing**

```typescript
import * as bcrypt from 'bcrypt';

// Hash password
const salt = await bcrypt.genSalt(10);
const passwordHash = await bcrypt.hash(password, salt);

// Verify password
const isValid = await bcrypt.compare(password, user.passwordHash);
```

### 2. **JWT Tokens**

```typescript
// Access Token (curta duração - 15 min)
const accessToken = this.jwtService.sign(payload, {
  expiresIn: '15m',
});

// Refresh Token (longa duração - 7 dias)
const refreshToken = this.jwtService.sign(payload, {
  secret: process.env.JWT_REFRESH_SECRET,
  expiresIn: '7d',
});
```

### 3. **Input Validation**

```typescript
// Sempre validar CPF
@Matches(/^\d{11}$/, { message: 'CPF must have 11 digits' })
cpf: string;

// Validar email
@IsEmail()
email: string;

// Sanitizar strings
@IsString()
@Trim()
fullName: string;
```

### 4. **Rate Limiting**

```typescript
// Global
ThrottlerModule.forRoot([{
  ttl: 60000,  // 60 segundos
  limit: 10,   // 10 requests
}])

// Por endpoint
@UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: 3, ttl: 60000 } })
@Post('login')
async login() { }
```

---

## 🎯 Performance

### 1. **Database Indexing**

```prisma
model User {
  email String @unique  // Index automático
  cpf   String @unique  // Index automático
  
  @@index([latitude, longitude])  // Index composto
  @@index([role])
}
```

### 2. **Caching com Redis**

```typescript
// TODO: Implementar
@Cacheable('instructors', 300) // Cache por 5 minutos
async findAll() {
  return this.prisma.instructor.findMany();
}
```

### 3. **Pagination**

```typescript
async findAll(page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit;
  
  return this.prisma.instructor.findMany({
    skip,
    take: limit,
    orderBy: { averageRating: 'desc' },
  });
}
```

### 4. **Lazy Loading**

```typescript
// Não carregar tudo de uma vez
const instructor = await prisma.instructor.findUnique({
  where: { id },
  // Carregar apenas o necessário
  include: {
    user: true,
    categories: true,
    // NÃO incluir lessons (pode ser milhares)
  },
});
```

---

## 📝 Documentação

### 1. **Swagger/OpenAPI**

```typescript
@ApiTags('auth')
@ApiOperation({ summary: 'Register a new user' })
@ApiResponse({ status: 201, description: 'User successfully registered' })
@ApiResponse({ status: 409, description: 'Email already exists' })
@Post('register')
async register(@Body() registerDto: RegisterDto) {
  return this.authService.register(registerDto);
}
```

### 2. **Code Comments**

```typescript
/**
 * Validates user credentials and generates JWT tokens
 * @param loginDto - User credentials (email and password)
 * @returns Object with access token, refresh token and user data
 * @throws UnauthorizedException if credentials are invalid
 */
async login(loginDto: LoginDto) {
  // ...
}
```

### 3. **README.md Completo**

Sempre manter atualizado:
- Setup instructions
- API endpoints
- Environment variables
- Deployment guide

---

## 🧪 Testing

### 1. **Unit Tests**

```typescript
describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByEmail: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should validate user credentials', async () => {
    // Test implementation
  });
});
```

### 2. **E2E Tests**

```typescript
describe('Auth (e2e)', () => {
  it('/auth/register (POST)', () => {
    return request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: 'test@example.com',
        password: 'Password123!',
      })
      .expect(201);
  });
});
```

---

## 🚀 Deploy

### 1. **Environment Variables**

```bash
# Nunca commitar .env
# Sempre usar .env.example como template

# Produção: usar secrets manager
- Railway: Variables tab
- AWS: Systems Manager Parameter Store
- Heroku: Config Vars
```

### 2. **Migrations**

```bash
# Desenvolvimento
npm run prisma:migrate

# Produção (CI/CD)
npx prisma migrate deploy
```

### 3. **Health Checks**

```typescript
@Get('health')
check() {
  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  };
}
```

### 4. **Logging**

```typescript
private readonly logger = new Logger(AuthService.name);

this.logger.log('User registered successfully');
this.logger.warn('Failed login attempt');
this.logger.error('Database connection failed', error.stack);
```

---

## 📊 Monitoramento

### A Implementar

- **Sentry**: Error tracking
- **New Relic**: APM (Application Performance Monitoring)
- **LogRocket**: Session replay
- **Prometheus + Grafana**: Métricas customizadas

---

## 🎓 Convenções de Código

### 1. **Naming Conventions**

```typescript
// PascalCase para classes
class UserService {}

// camelCase para variáveis e funções
const userName = 'John';
async function getUserById() {}

// SCREAMING_SNAKE_CASE para constantes
const MAX_RETRY_ATTEMPTS = 3;

// kebab-case para arquivos
// user-service.ts
// auth.controller.ts
```

### 2. **File Structure**

```
module-name/
├── module-name.module.ts
├── module-name.service.ts
├── module-name.controller.ts
├── dto/
│   ├── create-module.dto.ts
│   └── update-module.dto.ts
├── entities/
│   └── module-name.entity.ts
└── module-name.service.spec.ts
```

### 3. **Git Commits**

```bash
feat: add payment processing
fix: resolve JWT expiration bug
docs: update API documentation
refactor: simplify user service
test: add unit tests for auth
chore: update dependencies
```

---

## 🔄 Code Review Checklist

- [ ] Código segue padrões do projeto
- [ ] Validação de inputs implementada
- [ ] Testes unitários adicionados
- [ ] Documentação Swagger atualizada
- [ ] Sem console.log() em produção
- [ ] Tratamento de erros adequado
- [ ] Performance otimizada (queries, cache)
- [ ] Segurança revisada (auth, CORS, etc)

---

**Estas práticas garantem código de qualidade, maintainável e escalável! 🚀**
