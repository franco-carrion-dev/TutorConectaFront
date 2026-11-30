import { describe, expect, it } from 'vitest';
import { Recomendadorservice, Criterios } from './recomendadorservice';
import { Datos } from './datosservice';
import { TutorDTO } from '../models/TutorDTO';

function tutor(id: number, extra: Partial<TutorDTO> = {}): TutorDTO {
  return Object.assign(new TutorDTO(), { idTutor: id, idUsuario: id, verificado: true, tarifaPorHora: 30, idMaterias: [1] }, extra)
}
const base: Criterios = { idMateria: 1, dia: null, hora: null, presupuesto: null, idEstudiante: null }

describe('Recomendadorservice', () => {
  const svc = new Recomendadorservice()

  it('solo recomienda tutores verificados', () => {
    const d = new Datos()
    d.tutores = [tutor(1), tutor(2, { verificado: false })]
    const r = svc.recomendar(d, base)
    expect(r.map(x => x.tutor.idTutor)).toEqual([1])
  })

  it('excluye a los tutores que no dictan la materia pedida', () => {
    const d = new Datos()
    d.tutores = [tutor(1, { idMaterias: [1] }), tutor(2, { idMaterias: [2] })]
    const r = svc.recomendar(d, base)
    expect(r.map(x => x.tutor.idTutor)).toEqual([1])
  })

  it('devuelve puntajes entre 0 y 100 ordenados de mayor a menor', () => {
    const d = new Datos()
    d.tutores = [tutor(1), tutor(2, { tarifaPorHora: 90 })]
    const r = svc.recomendar(d, { ...base, presupuesto: 40 })
    for (const x of r) { expect(x.puntaje).toBeGreaterThanOrEqual(0); expect(x.puntaje).toBeLessThanOrEqual(100) }
    expect(r[0].puntaje).toBeGreaterThanOrEqual(r[r.length - 1].puntaje)
  })

  it('respeta el límite de resultados', () => {
    const d = new Datos()
    d.tutores = [1, 2, 3, 4].map(i => tutor(i))
    expect(svc.recomendar(d, base, 2).length).toBe(2)
  })

  it('cada recomendación incluye al menos una razón legible', () => {
    const d = new Datos()
    d.tutores = [tutor(1)]
    expect(svc.recomendar(d, base)[0].razones.length).toBeGreaterThan(0)
  })
})
