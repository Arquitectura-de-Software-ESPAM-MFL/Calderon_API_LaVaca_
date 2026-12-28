import { Injectable } from '@nestjs/common';
import type { Aporte } from '../entities/aportes.entity.js';

@Injectable()
export class AportesRepository {
  private readonly aportes = new Map<string, Aporte>();

  save(aporte: Aporte): Aporte {
    this.aportes.set(aporte.id, aporte);
    return aporte;
  }
  findAll(): Aporte[] {
    return Array.from(this.aportes.values());
  }
  findById(id: string): Aporte | undefined {
    return this.aportes.get(id);
  }
  findByMeta(metaId: string): Aporte[] {
    return Array.from(this.aportes.values()).filter((a) => a.metaId === metaId);
  }
}