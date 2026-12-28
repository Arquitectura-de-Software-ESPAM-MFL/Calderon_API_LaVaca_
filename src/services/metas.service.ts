import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MetasRepository } from '../repositories/metas.repository.js';
import type { CreateMetaDto } from '../dtos/metas/create-meta.dto.js';
import type { UpdateMetaDto } from '../dtos/metas/update-meta.dto.js';
import type { Meta, MetaEstado } from '../entities/metas.entity.js';

const MONEDAS_VALIDAS = new Set(['USD', 'EUR', 'MXN']);

@Injectable()
export class MetasService {
  constructor(private readonly metasRepository: MetasRepository) {}

  create(dto: CreateMetaDto): Meta {
    this.validarMontoYMoneda(dto.montoMeta, dto.moneda);
    if (!dto.nombre?.trim()) {
      throw new BadRequestException('El nombre de la vaca/meta es obligatorio');
    }
    return this.metasRepository.create({
      ...dto,
      nombre: dto.nombre.trim(),
    });
  }

  findAll(creadorId?: string, estado?: MetaEstado): Meta[] {
    return this.metasRepository.findAll({ creadorId, estado });
  }

  findOne(id: string): Meta {
    const meta = this.metasRepository.findById(id);
    if (!meta) {
      throw new NotFoundException(`Meta/vaca con id ${id} no encontrada`);
    }
    return meta;
  }

  getProgress(id: string, montoRecaudado = 0) {
    const meta = this.findOne(id);
    const recaudado = Math.max(0, montoRecaudado);
    const porcentaje =
      meta.montoMeta > 0 ? Math.min(100, (recaudado / meta.montoMeta) * 100) : 0;
    const faltante = Math.max(0, meta.montoMeta - recaudado);

    return {
      metaId: meta.id,
      estado: meta.estado,
      moneda: meta.moneda,
      montoMeta: meta.montoMeta,
      montoRecaudado: recaudado,
      faltante,
      porcentaje: Number(porcentaje.toFixed(2)),
      metaAlcanzada: recaudado >= meta.montoMeta,
    };
  }

  update(id: string, dto: UpdateMetaDto): Meta {
    const current = this.findOne(id);
    if (current.estado === 'CERRADA') {
      throw new BadRequestException('No se puede editar una vaca/meta cerrada');
    }
    if (dto.montoMeta !== undefined || dto.moneda !== undefined) {
      this.validarMontoYMoneda(
        dto.montoMeta ?? current.montoMeta,
        dto.moneda ?? current.moneda,
      );
    }
    const updated = this.metasRepository.update(id, dto);
    if (!updated) {
      throw new NotFoundException(`Meta/vaca con id ${id} no encontrada`);
    }
    return updated;
  }

  cerrar(id: string): Meta {
    this.findOne(id);
    const updated = this.metasRepository.update(id, { estado: 'CERRADA' });
    if (!updated) {
      throw new NotFoundException(`Meta/vaca con id ${id} no encontrada`);
    }
    return updated;
  }

  private validarMontoYMoneda(monto: number, moneda: string) {
    if (typeof monto !== 'number' || Number.isNaN(monto) || monto <= 0) {
      throw new BadRequestException('El monto meta debe ser mayor a 0');
    }
    if (!MONEDAS_VALIDAS.has(moneda)) {
      throw new BadRequestException('Moneda inválida (use USD, EUR o MXN)');
    }
  }
}