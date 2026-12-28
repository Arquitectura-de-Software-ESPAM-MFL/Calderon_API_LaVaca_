import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateMetaDto } from '../dtos/metas/create-meta.dto.js';
import { UpdateMetaDto } from '../dtos/metas/update-meta.dto.js';
import type { MetaEstado } from '../entities/metas.entity.js';
import { MetasService } from '../services/metas.service.js';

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
    return this.metasService.findAll({ creadorId, estado });
  }

  @Get(':id')
  findById(@Param('id') id: string) {
    return this.metasService.findById(id);
  }

  @Get(':id/progreso')
  getProgress(
    @Param('id') id: string,
    @Query('totalAportado') totalAportado?: string,
  ) {
    const monto = totalAportado ? Number(totalAportado) : 0;
    return this.metasService.getProgress(id, monto);
  }

  @Get(':id/compartir')
  getShareInfo(@Param('id') id: string) {
    return this.metasService.getShareInfo(id);
  }

  @Post(':id/participantes')
  inviteParticipant(
    @Param('id') id: string,
    @Body('usuarioId') usuarioId: string,
  ) {
    return this.metasService.inviteParticipant(id, usuarioId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMetaDto) {
    return this.metasService.update(id, dto);
  }

  @Post(':id/cerrar')
  close(@Param('id') id: string, @Body('usuarioId') usuarioId: string) {
    return this.metasService.close(id, usuarioId);
  }
}