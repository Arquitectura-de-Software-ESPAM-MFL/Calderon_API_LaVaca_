import type { MetaMoneda } from '../../entities/metas.entity.js';

export class CreateMetaDto {
  creadorId!: string;
  nombre!: string;
  descripcion?: string;
  imagenes?: string[];
  montoMeta!: number;
  moneda!: MetaMoneda;
  fechaLimite!: string;
  estado?: 'BORRADOR' | 'ABIERTA';
}