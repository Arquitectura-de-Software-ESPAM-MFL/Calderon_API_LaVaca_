import { describe, expect, it, beforeEach } from 'vitest';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { MetasService } from './metas.service.js';
import { MetasRepository } from '../repositories/metas.repository.js';

describe('MetasService', () => {
  let service: MetasService;

  beforeEach(() => {
    service = new MetasService(new MetasRepository());
  });

  it('crea una vaca/meta válida y calcula su progreso', () => {
    const meta = service.create({
      creadorId: 'user-1',
      nombre: 'Viaje a la playa',
      montoMeta: 500,
      moneda: 'USD',
      fechaLimite: '2027-06-01',
    });

    expect(meta.estado).toBe('ABIERTA');
    const progreso = service.getProgress(meta.id, 125);
    expect(progreso.porcentaje).toBe(25);
    expect(progreso.faltante).toBe(375);
  });

  it('rechaza montos menores o iguales a 0', () => {
    expect(() =>
      service.create({
        creadorId: 'user-1',
        nombre: 'Meta inválida',
        montoMeta: 0,
        moneda: 'USD',
        fechaLimite: '2027-06-01',
      }),
    ).toThrow(BadRequestException);
  });

  it('impide editar una vaca/meta después de cerrarla', () => {
    const meta = service.create({
      creadorId: 'user-1',
      nombre: 'Cena navideña',
      montoMeta: 200,
      moneda: 'USD',
      fechaLimite: '2027-12-20',
    });

    service.cerrar(meta.id);

    expect(() => service.update(meta.id, { nombre: 'Nuevo nombre' })).toThrow(
      BadRequestException,
    );
    expect(() => service.findOne('no-existe')).toThrow(NotFoundException);
  });
});