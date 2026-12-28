import { beforeEach, describe, expect, it } from 'vitest';
import { ReportsService } from './reports.service.js';
import { MetasRepository } from '../../repositories/metas.repository.js';
import { AportesRepository } from '../../repositories/aportes.repository.js';
import { UsersRepository } from '../../repositories/users.repository.js';

describe('ReportsService', () => {
  let reportsService: ReportsService;
  let metasRepository: MetasRepository;
  let aportesRepository: AportesRepository;
  let usersRepository: UsersRepository;

  beforeEach(() => {
    metasRepository = new MetasRepository();
    aportesRepository = new AportesRepository();
    usersRepository = new UsersRepository();

    reportsService = new ReportsService(
      metasRepository,
      aportesRepository,
      usersRepository,
    );
  });

  it('debe generar el reporte de metas agrupadas por mes', () => {
    metasRepository.create({
      id: '1',
      creadorId: '1',
      nombre: 'Viaje',
      imagenes: [],
      montoMeta: 500,
      moneda: 'USD',
      fechaLimite: '2027-03-01',
      participantes: [],
      estado: 'ABIERTA',
      createdAt: '2026-12-10T10:00:00.000Z',
      updatedAt: '2026-12-10T10:00:00.000Z',
    });

    metasRepository.create({
      id: '2',
      creadorId: '1',
      nombre: 'Computadora',
      imagenes: [],
      montoMeta: 800,
      moneda: 'USD',
      fechaLimite: '2027-04-01',
      participantes: [],
      estado: 'ABIERTA',
      createdAt: '2026-12-15T10:00:00.000Z',
      updatedAt: '2026-12-15T10:00:00.000Z',
    });

    const resultado = reportsService.getMonthlyGoalsReport();

    expect(resultado[0]).toEqual({
      periodo: '2026-12',
      cantidadMetas: 2,
      montosPorMoneda: {
        USD: 1300,
      },
    });
  });

  it('debe identificar al usuario con más aportes aprobados', () => {
    const usuario = usersRepository.create({
      name: 'Ana',
      lastName: 'Ruiz',
      identificationNumber: '1234567890',
      email: 'ana@example.com',
      password: 'password123',
    });

    aportesRepository.save({
      id: '1',
      metaId: 'meta-1',
      usuarioId: String(usuario.id),
      monto: 100,
      metodo: 'TRANSFERENCIA',
      estado: 'APROBADO',
      createdAt: '2026-12-10T10:00:00.000Z',
      updatedAt: '2026-12-10T10:00:00.000Z',
    });

    aportesRepository.save({
      id: '2',
      metaId: 'meta-1',
      usuarioId: String(usuario.id),
      monto: 50,
      metodo: 'EFECTIVO',
      estado: 'APROBADO',
      createdAt: '2026-12-11T10:00:00.000Z',
      updatedAt: '2026-12-11T10:00:00.000Z',
    });

    aportesRepository.save({
      id: '3',
      metaId: 'meta-1',
      usuarioId: String(usuario.id),
      monto: 25,
      metodo: 'TARJETA',
      estado: 'RECHAZADO',
      createdAt: '2026-12-12T10:00:00.000Z',
      updatedAt: '2026-12-12T10:00:00.000Z',
    });

    const resultado = reportsService.getTopContributorReport();

    expect(resultado).toEqual({
      usuario: {
        id: usuario.id,
        nombre: 'Ana',
        apellido: 'Ruiz',
      },
      cantidadAportesAprobados: 2,
    });
  });

  it('debe devolver un resultado vacío cuando no existen aportes aprobados', () => {
    const resultado = reportsService.getTopContributorReport();

    expect(resultado).toEqual({
      usuario: null,
      cantidadAportesAprobados: 0,
    });
  });
});