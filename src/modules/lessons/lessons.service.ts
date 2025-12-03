import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LessonsService {
  constructor(private prisma: PrismaService) {}

  async create(data: any) {
    return this.prisma.lesson.create({
      data,
      include: {
        instructor: {
          include: {
            user: true,
          },
        },
        student: true,
        category: true,
      },
    });
  }

  async findAll(userId: string, role: string) {
    const where = role === 'INSTRUCTOR' 
      ? { instructorId: userId }
      : { studentId: userId };

    return this.prisma.lesson.findMany({
      where,
      orderBy: { scheduledDate: 'desc' },
      include: {
        instructor: {
          include: {
            user: true,
          },
        },
        student: true,
        category: true,
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.lesson.findUnique({
      where: { id },
      include: {
        instructor: {
          include: {
            user: true,
          },
        },
        student: true,
        category: true,
        payment: true,
        review: true,
      },
    });
  }

  async update(id: string, data: any) {
    return this.prisma.lesson.update({
      where: { id },
      data,
    });
  }
}
