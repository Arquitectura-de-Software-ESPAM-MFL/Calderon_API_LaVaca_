import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { MetasService } from '../services/metas.service.js';
import { CreateMetaDto } from '../dtos/metas/create-meta.dto.js';
import { UpdateMetaDto } from '../dtos/metas/update-meta.dto.js';
import type { MetaEstado } from '../entities/metas.entity.js';

@Controller('metas')
export class MetasController {
  constructor(private readonly metasService: MetasService) {}

  @Post()
  create(@Body() dto: CreateMetaDto) {
    return this.metasService.create(dto);
  }

  @Get()
  findAll(
    @Query('creadorId') creadorId?: string,
    @Query('estado') estado?: MetaEstado,
  ) {
    return this.metasService.findAll(creadorId, estado);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.metasService.findOne(id);
  }

  @Get(':id/progreso')
  getProgress(@Param('id') id: string, @Query('recaudado') recaudado?: string) {
    const monto = recaudado ? Number(recaudado) : 0;
    return this.metasService.getProgress(id, Number.isNaN(monto) ? 0 : monto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMetaDto) {
    return this.metasService.update(id, dto);
  }

  @Post(':id/cerrar')
  cerrar(@Param('id') id: string) {
    return this.metasService.cerrar(id);
  }
}