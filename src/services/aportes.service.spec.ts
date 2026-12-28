import { beforeEach, describe, expect, it } from 'vitest';
import { AportesRepository } from '../repositories/aportes.repository.js';
import { MetasRepository } from '../repositories/metas.repository.js';
import { NotificationsRepository } from '../repositories/notifications.repository.js';
import { AportesService } from './aportes.service.js';
import { MetasService } from './metas.service.js';
import { NotificationsService } from './notifications.service.js';

describe('AportesService', () => {
  let service: AportesService;
  let notifications: NotificationsService;
  let metaId: string;

  beforeEach(() => {
    notifications = new NotificationsService(new NotificationsRepository());
    const metas = new MetasService(new MetasRepository(), notifications);
    service = new AportesService(
      new AportesRepository(),
      metas,
      notifications,
    );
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

  it('avisa de cada aporte y una sola vez de la meta alcanzada', () => {
    service.approve(aportar('2', 40).id, '1');
    service.approve(aportar('2', 60).id, '1');
    service.approve(aportar('2', 10).id, '1');

    const tipos = notifications.listByUsuario('2').map((n) => n.tipo);
    expect(tipos.filter((t) => t === 'APORTE')).toHaveLength(3);
    expect(tipos.filter((t) => t === 'META_ALCANZADA')).toHaveLength(1);
  });
});