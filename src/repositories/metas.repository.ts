import { Injectable } from '@nestjs/common';
import type { Meta } from '../entities/metas.entity.js';

@Injectable()
export class MetasRepository {
  private readonly metas = new Map<string, Meta>();

  create(meta: Meta): Meta {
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

  update(id: string, meta: Meta): Meta {
    this.metas.set(id, meta);
    return meta;
  }
}