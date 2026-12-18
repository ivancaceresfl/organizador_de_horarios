import { describe, expect, it } from 'vitest'
import { esHoraValida, horaAMinutos } from '../utils/time'
import { horarios } from './index'

const diasValidos = [
  'lunes',
  'martes',
  'miercoles',
  'jueves',
  'viernes',
  'sabado',
]

describe('horarios de ejemplo', () => {
  it('contiene ids de materias y grupos únicos', () => {
    const materiasIds = horarios.materias.map((materia) => materia.id)
    const gruposIds = horarios.materias.flatMap((materia) =>
      materia.grupos.map((grupo) => grupo.id),
    )
    const todosLosIds = [...materiasIds, ...gruposIds]

    expect(new Set(materiasIds).size).toBe(materiasIds.length)
    expect(new Set(gruposIds).size).toBe(gruposIds.length)
    expect(new Set(todosLosIds).size).toBe(todosLosIds.length)
  })

  it('usa años del 1 al 4 e incluye materias de cada año', () => {
    for (const materia of horarios.materias) {
      expect(materia.anio).toBeGreaterThanOrEqual(1)
      expect(materia.anio).toBeLessThanOrEqual(4)
    }

    for (const anio of [1, 2, 3, 4]) {
      expect(horarios.materias.some((materia) => materia.anio === anio)).toBe(
        true,
      )
    }
  })

  it('cada materia tiene grupos y cada grupo tiene sesiones', () => {
    for (const materia of horarios.materias) {
      expect(materia.grupos.length).toBeGreaterThan(0)

      for (const grupo of materia.grupos) {
        expect(grupo.sesiones.length).toBeGreaterThan(0)
      }
    }
  })

  it('cada sesión tiene día válido, horas válidas y fin posterior al inicio', () => {
    for (const materia of horarios.materias) {
      for (const grupo of materia.grupos) {
        for (const sesion of grupo.sesiones) {
          expect(diasValidos).toContain(sesion.dia)
          expect(esHoraValida(sesion.inicio)).toBe(true)
          expect(esHoraValida(sesion.fin)).toBe(true)
          expect(horaAMinutos(sesion.fin)).toBeGreaterThan(
            horaAMinutos(sesion.inicio),
          )
        }
      }
    }
  })
})
