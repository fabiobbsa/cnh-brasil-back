import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });

  const configService = app.get(ConfigService);

  // Security
  app.use(helmet());
  app.use(compression());

  // CORS
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:8080',
    configService.get('FRONTEND_URL'),
  ].filter(Boolean);
  
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  // Global prefix
  const apiPrefix = configService.get('API_PREFIX') || 'api/v1';
  app.setGlobalPrefix(apiPrefix);

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Auto-Rota API')
    .setDescription('Backend API para plataforma Auto-Rota - Conectando alunos e instrutores de trânsito')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Autenticação e autorização')
    .addTag('users', 'Gerenciamento de usuários')
    .addTag('instructors', 'Gerenciamento de instrutores')
    .addTag('lessons', 'Agendamento e gerenciamento de aulas')
    .addTag('payments', 'Processamento de pagamentos')
    .addTag('reviews', 'Avaliações e feedbacks')
    .addTag('categories', 'Categorias de CNH')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  const port = configService.get('PORT') || 3000;
  await app.listen(port);

  console.log(`
    🚀 Auto-Rota API is running!
    
    📍 API URL: http://localhost:${port}/${apiPrefix}
    📚 Swagger Docs: http://localhost:${port}/docs
    🗄️  Prisma Studio: http://localhost:5555
    
    Environment: ${configService.get('NODE_ENV')}
  `);
}

bootstrap();
