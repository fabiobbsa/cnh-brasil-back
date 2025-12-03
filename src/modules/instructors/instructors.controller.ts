import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { InstructorsService } from './instructors.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('instructors')
@Controller('instructors')
export class InstructorsController {
  constructor(private readonly instructorsService: InstructorsService) {}

  @Get()
  @ApiOperation({ summary: 'List all available instructors' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'city', required: false })
  async findAll(
    @Query('page') page = '1',
    @Query('limit') limit = '20',
    @Query('category') category?: string,
    @Query('city') city?: string,
  ) {
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where: any = {};
    
    if (category) {
      where.categories = {
        some: {
          category: {
            code: category,
          },
        },
      };
    }

    if (city) {
      where.user = {
        addressCity: {
          contains: city,
          mode: 'insensitive',
        },
      };
    }

    return this.instructorsService.findAll({
      skip,
      take,
      where,
      orderBy: { averageRating: 'desc' },
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get instructor details' })
  async findOne(@Param('id') id: string) {
    return this.instructorsService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create instructor profile' })
  async create(@Body() createData: any) {
    // Implementation needed: Extract userId from JWT token
    return { message: 'Endpoint implementation pending' };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update instructor profile' })
  async update(@Param('id') id: string, @Body() updateData: any) {
    return this.instructorsService.update(id, updateData);
  }
}
