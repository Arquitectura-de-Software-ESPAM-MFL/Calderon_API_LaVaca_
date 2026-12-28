import { BadRequestException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { MetasRepository } from '../repositories/metas.repository.js';
import { NotificationsRepository } from '../repositories/notifications.repository.js';
import { MetasService } from './metas.service.js';
import { NotificationsService } from './notifications.service.js';

describe('MetasService', () => {
  let service: MetasService;
  let notifications: NotificationsService;

  beforeEach(() => {
    notifications = new NotificationsService(new NotificationsRepository());
    service = new MetasService(new MetasRepository(), notifications);
  });

  it('debe crear una meta con valores por defecto y calcular progreso', () => {
    const meta = service.create({
      creadorId: 'user-1',
      nombre: 'Viaje a la playa',
      montoMeta: 500,
      moneda: 'COP',
      fechaLimite: '2026-12-31',
      imagenes: ['https://ejemplo.com/playa.jpg'],
    });

    expect(meta.id).toBeDefined();
    expect(meta.estado).toBe('ABIERTA');
    expect(meta.imagenes).toHaveLength(1);
    expect(meta.participantes).toEqual([]);

    const progreso = service.getProgress(meta.id, 250);
    expect(progreso.porcentaje).toBe(50);
    expect(progreso.restante).toBe(250);
    expect(progreso.metaAlcanzada).toBe(false);
  });

  it('debe rechazar montos inválidos', () => {
    expect(() =>
      service.create({
        creadorId: 'user-1',
        nombre: 'Meta inválida',
        montoMeta: 0,
        moneda: 'USD',
        fechaLimite: '2026-12-31',
      }),
    ).toThrow(BadRequestException);
  });

  it('debe permitir crear en BORRADOR, invitar participantes y generar info para compartir', () => {
    const meta = service.create({
      creadorId: 'user-1',
      nombre: 'Cumpleaños',
      montoMeta: 200,
      moneda: 'USD',
      fechaLimite: '2026-11-30',
      estado: 'BORRADOR',
    });

    expect(meta.estado).toBe('BORRADOR');

    const conInvitado = service.inviteParticipant(meta.id, 'user-2');
    expect(conInvitado.participantes).toContain('user-2');

    // No debe duplicar si se vuelve a invitar
    const sinDuplicado = service.inviteParticipant(meta.id, 'user-2');
    expect(sinDuplicado.participantes).toHaveLength(1);
    expect(notifications.listByUsuario('user-2')).toHaveLength(1);

    const share = service.getShareInfo(meta.id);
    expect(share.enlaceCompartir).toContain(meta.id);
  });

  it('debe permitir cerrar solo al creador y bloquear la meta CERRADA', () => {
    const meta = service.create({
      creadorId: 'user-1',
      nombre: 'Regalo',
      montoMeta: 100,
      moneda: 'EUR',
      fechaLimite: '2026-10-15',
    });

    expect(() => service.close(meta.id, 'user-2')).toThrow(
      'Solo quien creó la vaca puede cerrarla',
    );
    expect(service.close(meta.id, 'user-1').estado).toBe('CERRADA');

    expect(() => service.update(meta.id, { nombre: 'Otro' })).toThrow(
      BadRequestException,
    );
    expect(() => service.inviteParticipant(meta.id, 'user-3')).toThrow(
      BadRequestException,
    );
  });
});