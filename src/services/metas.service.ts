import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { CreateMetaDto } from '../dtos/metas/create-meta.dto.js';
import type { UpdateMetaDto } from '../dtos/metas/update-meta.dto.js';
import type { Meta, MetaEstado, MetaMoneda } from '../entities/metas.entity.js';
import { MetasRepository } from '../repositories/metas.repository.js';
import { NotificationsService } from './notifications.service.js';

const MONEDAS_VALIDAS: MetaMoneda[] = ['USD', 'EUR', 'MXN', 'COP'];

@Injectable()
export class MetasService {
  constructor(
    private readonly metasRepository: MetasRepository,
    private readonly notificationsService: NotificationsService,
  ) {}

  create(dto: CreateMetaDto): Meta {
    if (!dto.nombre?.trim()) {
      throw new BadRequestException('El nombre de la meta es obligatorio');
    }
    if (!Number.isFinite(dto.montoMeta) || dto.montoMeta <= 0) {
      throw new BadRequestException('El montoMeta debe ser mayor a 0');
    }
    if (!MONEDAS_VALIDAS.includes(dto.moneda)) {
      throw new BadRequestException(
        `Moneda inválida. Permitidas: ${MONEDAS_VALIDAS.join(', ')}`,
      );
    }
    if (!dto.creadorId?.trim()) {
      throw new BadRequestException('El creadorId es obligatorio');
    }
    if (dto.estado && !['BORRADOR', 'ABIERTA'].includes(dto.estado)) {
      throw new BadRequestException(
        'Una meta solo puede crearse en BORRADOR o ABIERTA',
      );
    }

    const now = new Date().toISOString();
    const meta: Meta = {
      id: randomUUID(),
      creadorId: dto.creadorId,
      nombre: dto.nombre.trim(),
      descripcion: dto.descripcion?.trim(),
      imagenes: dto.imagenes ?? [],
      montoMeta: dto.montoMeta,
      moneda: dto.moneda,
      fechaLimite: dto.fechaLimite,
      participantes: [],
      estado: dto.estado ?? 'ABIERTA',
      createdAt: now,
      updatedAt: now,
    };

    return this.metasRepository.create(meta);
  }

  findAll(filters?: { creadorId?: string; estado?: MetaEstado }): Meta[] {
    return this.metasRepository.findAll(filters);
  }

  findById(id: string): Meta {
    const meta = this.metasRepository.findById(id);
    if (!meta) {
      throw new NotFoundException(`Meta con id ${id} no encontrada`);
    }
    return meta;
  }

  update(id: string, dto: UpdateMetaDto): Meta {
    const meta = this.findById(id);

    if (meta.estado === 'CERRADA' || meta.estado === 'CANCELADA') {
      throw new BadRequestException(
        `No se puede modificar una meta en estado ${meta.estado}`,
      );
    }
    if (dto.estado === 'CERRADA') {
      throw new BadRequestException(
        'Para cerrar la vaca usa la opción de cerrar',
      );
    }
    if (
      dto.montoMeta !== undefined &&
      (!Number.isFinite(dto.montoMeta) || dto.montoMeta <= 0)
    ) {
      throw new BadRequestException('El montoMeta debe ser mayor a 0');
    }
    if (dto.nombre !== undefined && !dto.nombre.trim()) {
      throw new BadRequestException('El nombre no puede estar vacío');
    }
    if (dto.moneda !== undefined && !MONEDAS_VALIDAS.includes(dto.moneda)) {
      throw new BadRequestException(
        `Moneda inválida. Permitidas: ${MONEDAS_VALIDAS.join(', ')}`,
      );
    }

    const updated: Meta = {
      ...meta,
      ...(dto.nombre !== undefined ? { nombre: dto.nombre.trim() } : {}),
      ...(dto.descripcion !== undefined
        ? { descripcion: dto.descripcion.trim() }
        : {}),
      ...(dto.imagenes !== undefined ? { imagenes: dto.imagenes } : {}),
      ...(dto.montoMeta !== undefined ? { montoMeta: dto.montoMeta } : {}),
      ...(dto.moneda !== undefined ? { moneda: dto.moneda } : {}),
      ...(dto.fechaLimite !== undefined
        ? { fechaLimite: dto.fechaLimite }
        : {}),
      ...(dto.estado !== undefined ? { estado: dto.estado } : {}),
      updatedAt: new Date().toISOString(),
    };

    return this.metasRepository.update(id, updated);
  }

  close(id: string, usuarioId: string): Meta {
    const meta = this.findById(id);

    if (meta.creadorId !== usuarioId) {
      throw new ForbiddenException('Solo quien creó la vaca puede cerrarla');
    }
    if (meta.estado === 'CERRADA' || meta.estado === 'CANCELADA') {
      throw new BadRequestException(`La meta ya está ${meta.estado}`);
    }

    return this.metasRepository.update(id, {
      ...meta,
      estado: 'CERRADA',
      updatedAt: new Date().toISOString(),
    });
  }

  inviteParticipant(id: string, usuarioId: string): Meta {
    if (!usuarioId?.trim()) {
      throw new BadRequestException('El usuarioId es obligatorio');
    }

    const meta = this.findById(id);
    if (meta.estado === 'CERRADA' || meta.estado === 'CANCELADA') {
      throw new BadRequestException(
        `No se pueden invitar participantes a una meta en estado ${meta.estado}`,
      );
    }

    if (meta.participantes.includes(usuarioId)) {
      return meta;
    }

    const updated = this.metasRepository.update(id, {
      ...meta,
      participantes: [...meta.participantes, usuarioId],
      updatedAt: new Date().toISOString(),
    });

    this.notificationsService.send({
      destinatarioId: usuarioId,
      tipo: 'INVITACION',
      mensaje: `Te invitaron a la vaca "${meta.nombre}"`,
    });

    return updated;
  }

  getShareInfo(id: string) {
    const meta = this.findById(id);
    return {
      metaId: meta.id,
      nombre: meta.nombre,
      montoMeta: meta.montoMeta,
      moneda: meta.moneda,
      estado: meta.estado,
      enlaceCompartir: `https://lavaca.app/metas/${meta.id}`,
      mensaje: `¡Únete a la vaca "${meta.nombre}"! Meta: ${meta.montoMeta} ${meta.moneda}.`,
    };
  }

  getProgress(id: string, totalAportado = 0) {
    const meta = this.findById(id);
    const porcentaje =
      meta.montoMeta > 0
        ? Math.min(
            100,
            Number(((totalAportado / meta.montoMeta) * 100).toFixed(2)),
          )
        : 0;
    const restante = Math.max(0, meta.montoMeta - totalAportado);

    return {
      metaId: meta.id,
      montoMeta: meta.montoMeta,
      totalAportado,
      restante,
      porcentaje,
      moneda: meta.moneda,
      metaAlcanzada: totalAportado >= meta.montoMeta,
    };
  }
}