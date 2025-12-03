import { Controller, Get, Post, Body, Patch, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LessonsService } from './lessons.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('lessons')
@Controller('lessons')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Post()
  @ApiOperation({ summary: 'Schedule a new lesson' })
  async create(@Body() createData: any, @Request() req: any) {
    return this.lessonsService.create({
      ...createData,
      studentId: req.user.id,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get user lessons' })
  async findAll(@Request() req: any) {
    return this.lessonsService.findAll(req.user.id, req.user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get lesson details' })
  async findOne(@Param('id') id: string) {
    return this.lessonsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update lesson' })
  async update(@Param('id') id: string, @Body() updateData: any) {
    return this.lessonsService.update(id, updateData);
  }
}
