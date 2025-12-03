import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class InstructorsService {
  constructor(private prisma: PrismaService) {}

  async findAll(params?: {
    skip?: number;
    take?: number;
    where?: Prisma.InstructorWhereInput;
    orderBy?: Prisma.InstructorOrderByWithRelationInput;
  }) {
    const { skip = 0, take = 20, where, orderBy } = params || {};
    
    return this.prisma.instructor.findMany({
      skip,
      take,
      where: {
        ...where,
        isAvailable: true,
        isAcceptingStudents: true,
        user: {
          isActive: true,
          isBlocked: false,
        },
      },
      orderBy,
      include: {
        user: {
          select: {
            fullName: true,
            avatarUrl: true,
            addressCity: true,
            addressState: true,
            latitude: true,
            longitude: true,
          },
        },
        categories: {
          include: {
            category: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.instructor.findUnique({
      where: { id },
      include: {
        user: true,
        categories: {
          include: {
            category: true,
          },
        },
        credentials: true,
      },
    });
  }

  async create(userId: string, data: Prisma.InstructorCreateInput) {
    return this.prisma.instructor.create({
      data: {
        ...data,
        user: {
          connect: { id: userId },
        },
      },
    });
  }

  async update(id: string, data: Prisma.InstructorUpdateInput) {
    return this.prisma.instructor.update({
      where: { id },
      data,
    });
  }
}
