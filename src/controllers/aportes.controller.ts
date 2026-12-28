import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { CreateAporteDto } from '../dtos/aportes/create-aporte.dto.js';
import { ReviewAporteDto } from '../dtos/aportes/review-aporte.dto.js';
import { AportesService } from '../services/aportes.service.js';

@Controller('aportes')
export class AportesController {
  constructor(private readonly aportesService: AportesService) {}

  @Post()
  create(@Body() dto: CreateAporteDto) {
    return this.aportesService.create(dto);
  }

  @Patch(':id/aprobar')
  approve(@Param('id') id: string, @Body() dto: ReviewAporteDto) {
    return this.aportesService.approve(id, String(dto.usuarioId));
  }

  @Patch(':id/rechazar')
  reject(@Param('id') id: string, @Body() dto: ReviewAporteDto) {
    return this.aportesService.reject(id, String(dto.usuarioId));
  }

  @Get('meta/:metaId')
  findByMeta(@Param('metaId') metaId: string) {
    return this.aportesService.findByMeta(metaId);
  }

  @Get('meta/:metaId/resumen')
  getSummary(@Param('metaId') metaId: string) {
    return this.aportesService.getSummary(metaId);
  }
}