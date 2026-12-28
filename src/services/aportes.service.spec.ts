import { beforeEach, describe, expect, it } from 'vitest';
import { AportesRepository } from '../repositories/aportes.repository.js';
import { MetasRepository } from '../repositories/metas.repository.js';
import { AportesService } from './aportes.service.js';
import { MetasService } from './metas.service.js';

describe('AportesService', () => {
  let service: AportesService;
  let metaId: string;

  beforeEach(() => {
    const metas = new MetasService(new MetasRepository());
    service = new AportesService(new AportesRepository(), metas);
    metaId = metas.create({
      creadorId: '1',
      nombre: 'Paseo',
      montoMeta: 100,
      moneda: 'USD',
      fechaLimite: '2027-01-31',
    }).id;
    metas.inviteParticipant(metaId, '2');
  });

  const aportar = (usuarioId = '2', monto = 40) =>
    service.create({ metaId, usuarioId, monto, metodo: 'EFECTIVO' });

  it('suma solo los aportes aprobados', () => {
    const aporte = aportar();
    expect(aporte.estado).toBe('EN_REVISION');
    expect(service.getSummary(metaId).totalAportado).toBe(0);

    service.approve(aporte.id, '1');
    expect(service.getSummary(metaId).totalAportado).toBe(40);
    expect(service.getSummary(metaId).restante).toBe(60);
  });

  it('solo el creador puede revisar', () => {
    const aporte = aportar();
    expect(() => service.approve(aporte.id, '2')).toThrow('Solo el creador');
  });

  it('no suma los aportes rechazados', () => {
    const aporte = aportar();
    service.reject(aporte.id, '1');
    expect(service.getSummary(metaId).totalAportado).toBe(0);
  });

  it('rechaza a no participantes y montos inválidos', () => {
    expect(() => aportar('3')).toThrow('Solo los participantes');
    expect(() => aportar('2', 0)).toThrow('mayor a 0');
  });
});