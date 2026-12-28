import { Injectable } from '@nestjs/common';
import { MetasRepository } from '../../repositories/metas.repository.js';
import { AportesRepository } from '../../repositories/aportes.repository.js';
import { UsersRepository } from '../../repositories/users.repository.js';

@Injectable()
export class ReportsService {
  constructor(
    private readonly metasRepository: MetasRepository,
    private readonly aportesRepository: AportesRepository,
    private readonly usersRepository: UsersRepository,
  ) {}

  getMonthlyGoalsReport() {
    const metas = this.metasRepository.findAll();

    const report = new Map<
      string,
      {
        cantidadMetas: number;
        montosPorMoneda: Record<string, number>;
      }
    >();

    for (const meta of metas) {
      const fecha = new Date(meta.createdAt);

      if (Number.isNaN(fecha.getTime())) {
        continue;
      }

      const periodo = fecha.toISOString().slice(0, 7);

      const actual = report.get(periodo) ?? {
        cantidadMetas: 0,
        montosPorMoneda: {},
      };

      actual.cantidadMetas++;

      actual.montosPorMoneda[meta.moneda] =
        (actual.montosPorMoneda[meta.moneda] ?? 0) + meta.montoMeta;

      report.set(periodo, actual);
    }

    return Array.from(report.entries())
      .sort(([periodoA], [periodoB]) => periodoA.localeCompare(periodoB))
      .map(([periodo, datos]) => ({
        periodo,
        ...datos,
      }));
  }

  getTopContributorReport() {
    const aportesAprobados = this.aportesRepository
      .findAll()
      .filter((aporte) => aporte.estado === 'APROBADO');

    const conteoPorUsuario = new Map<string, number>();

    for (const aporte of aportesAprobados) {
      const cantidad = conteoPorUsuario.get(aporte.usuarioId) ?? 0;
      conteoPorUsuario.set(aporte.usuarioId, cantidad + 1);
    }

    if (conteoPorUsuario.size === 0) {
      return {
        usuario: null,
        cantidadAportesAprobados: 0,
      };
    }

    const [usuarioId, cantidad] = Array.from(conteoPorUsuario.entries())
      .sort((a, b) => b[1] - a[1])[0];

    const usuario = this.usersRepository.findById(usuarioId);

    if (!usuario) {
      return {
        usuario: null,
        cantidadAportesAprobados: cantidad,
      };
    }

    return {
      usuario: {
        id: usuario.id,
        nombre: usuario.name,
        apellido: usuario.lastName,
      },
      cantidadAportesAprobados: cantidad,
    };
  }
}