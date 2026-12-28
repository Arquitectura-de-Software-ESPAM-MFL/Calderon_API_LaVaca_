import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Meta } from '../entities/metas.entity.js';
import type { CreateMetaDto } from '../dtos/metas/create-meta.dto.js';
import type { UpdateMetaDto } from '../dtos/metas/update-meta.dto.js';

@Injectable()
export class MetasRepository {
  private readonly metas = new Map<string, Meta>();

  create(dto: CreateMetaDto): Meta {
    const now = new Date().toISOString();
    const meta: Meta = {
      id: randomUUID(),
      creadorId: dto.creadorId,
      nombre: dto.nombre,
      descripcion: dto.descripcion,
      montoMeta: dto.montoMeta,
      moneda: dto.moneda,
      fechaLimite: dto.fechaLimite,
      estado: 'ABIERTA',
      createdAt: now,
      updatedAt: now,
    };
    this.metas.set(meta.id, meta);
    return meta;
  }

  findAll(filters?: { creadorId?: string; estado?: Meta['estado'] }): Meta[] {
    let list = Array.from(this.metas.values());
    if (filters?.creadorId) {
      list = list.filter((m) => m.creadorId === filters.creadorId);
    }
    if (filters?.estado) {
      list = list.filter((m) => m.estado === filters.estado);
    }
    return list;
  }

  findById(id: string): Meta | undefined {
    return this.metas.get(id);
  }

  update(id: string, dto: UpdateMetaDto): Meta | undefined {
    const current = this.metas.get(id);
    if (!current) return undefined;

    const updated: Meta = {
      ...current,
      ...dto,
      updatedAt: new Date().toISOString(),
    };
    this.metas.set(id, updated);
    return updated;
  }
}