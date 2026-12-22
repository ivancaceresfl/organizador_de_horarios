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

  it('no repite el número de grupo dentro de cada materia', () => {
    for (const materia of horarios.materias) {
      const gruposPorNumero = new Map<number, string[]>()
      for (const grupo of materia.grupos) {
        const grupos = gruposPorNumero.get(grupo.numero) ?? []
        grupos.push(grupo.id)
        gruposPorNumero.set(grupo.numero, grupos)
      }

      const duplicados = Array.from(gruposPorNumero.entries())
        .filter(([, grupos]) => grupos.length > 1)
        .map(([numero, grupos]) => `número ${numero}: ${grupos.join(', ')}`)

      expect(
        duplicados,
        `Materia "${materia.nombre}" (${materia.id}) tiene grupos duplicados: ${duplicados.join('; ')}`,
      ).toEqual([])
    }
  })

  it('mantiene cada año de materia entre 1 y 4', () => {
    for (const materia of horarios.materias) {
      expect(materia.anio).toBeGreaterThanOrEqual(1)
      expect(materia.anio).toBeLessThanOrEqual(4)
    }

    // TODO: restaurar la exigencia de al menos una materia por año cuando estén cargados los 4 años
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
