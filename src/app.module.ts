import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { ScheduleModule } from '@nestjs/schedule';

// Core Modules
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { InstructorsModule } from './modules/instructors/instructors.module';
import { LessonsModule } from './modules/lessons/lessons.module';
import { PaymentsModule } from './modules/payments/payments.module';
import { ReviewsModule } from './modules/reviews/reviews.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { MessagesModule } from './modules/messages/messages.module';
import { RenachModule } from './modules/renach/renach.module';

// Shared
import { HealthController } from './health.controller';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    // Rate Limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 60 seconds
        limit: 10, // 10 requests per minute
      },
    ]),

    // Task Scheduling
    ScheduleModule.forRoot(),

    // Core Modules
    PrismaModule,
    AuthModule,
    UsersModule,
    InstructorsModule,
    LessonsModule,
    PaymentsModule,
    ReviewsModule,
    CategoriesModule,
    NotificationsModule,
    MessagesModule,
    RenachModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
