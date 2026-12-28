import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { CreateAporteDto } from '../dtos/aportes/create-aporte.dto.js';
import type {
  Aporte,
  AporteEstado,
  MetodoAporte,
} from '../entities/aportes.entity.js';
import { AportesRepository } from '../repositories/aportes.repository.js';
import { MetasService } from './metas.service.js';

const METODOS_VALIDOS: MetodoAporte[] = ['TRANSFERENCIA', 'EFECTIVO', 'TARJETA'];

@Injectable()
export class AportesService {
  constructor(
    private readonly aportesRepository: AportesRepository,
    private readonly metasService: MetasService,
  ) {}

  create(dto: CreateAporteDto): Aporte {
    const meta = this.metasService.findById(dto.metaId);
    const usuarioId = String(dto.usuarioId ?? '');

    if (meta.estado !== 'ABIERTA') {
      throw new BadRequestException('Solo se puede aportar a una meta ABIERTA');
    }
    if (meta.creadorId !== usuarioId && !meta.participantes.includes(usuarioId)) {
      throw new ForbiddenException('Solo los participantes pueden aportar');
    }
    if (!Number.isFinite(dto.monto) || dto.monto <= 0) {
      throw new BadRequestException('El monto debe ser mayor a 0');
    }
    if (!METODOS_VALIDOS.includes(dto.metodo)) {
      throw new BadRequestException('Método de aporte inválido');
    }

    const now = new Date().toISOString();
    return this.aportesRepository.save({
      id: randomUUID(),
      metaId: meta.id,
      usuarioId,
      monto: dto.monto,
      metodo: dto.metodo,
      estado: 'EN_REVISION',
      createdAt: now,
      updatedAt: now,
    });
  }

  approve(id: string, usuarioId: string): Aporte {
    return this.review(id, usuarioId, 'APROBADO');
  }

  reject(id: string, usuarioId: string): Aporte {
    return this.review(id, usuarioId, 'RECHAZADO');
  }

  findByMeta(metaId: string): Aporte[] {
    this.metasService.findById(metaId);
    return this.aportesRepository.findByMeta(metaId);
  }

  getSummary(metaId: string) {
    const total = this.findByMeta(metaId)
      .filter((a) => a.estado === 'APROBADO')
      .reduce((suma, a) => suma + a.monto, 0);
    return this.metasService.getProgress(metaId, total);
  }

  private review(id: string, usuarioId: string, estado: AporteEstado): Aporte {
    const aporte = this.aportesRepository.findById(id);
    if (!aporte) {
      throw new NotFoundException('Aporte no encontrado');
    }
    const meta = this.metasService.findById(aporte.metaId);
    if (meta.creadorId !== usuarioId) {
      throw new ForbiddenException('Solo el creador de la vaca puede revisar aportes');
    }
    if (aporte.estado !== 'EN_REVISION') {
      throw new BadRequestException(`El aporte ya está ${aporte.estado}`);
    }

    return this.aportesRepository.save({
      ...aporte,
      estado,
      updatedAt: new Date().toISOString(),
    });
  }
}