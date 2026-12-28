import type { MetaEstado, MetaMoneda } from '../../entities/metas.entity.js';

export class UpdateMetaDto {
  nombre?: string;
  descripcion?: string;
  imagenes?: string[];
  montoMeta?: number;
  moneda?: MetaMoneda;
  fechaLimite?: string;
  estado?: MetaEstado;
}