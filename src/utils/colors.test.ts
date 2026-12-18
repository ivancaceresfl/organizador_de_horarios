import { describe, expect, it } from 'vitest'
import { estiloMateria, indiceColorLibre } from './colors'

describe('indiceColorLibre', () => {
  it('devuelve 1 cuando no hay colores usados', () => {
    expect(indiceColorLibre([])).toBe(1)
  })

  it('devuelve el menor índice libre', () => {
    expect(indiceColorLibre([1, 2, 4])).toBe(3)
  })

  it('devuelve un índice válido cuando todos están ocupados', () => {
    const indice = indiceColorLibre([1, 2, 3, 4, 5, 6, 7, 8])

    expect(indice).toBeGreaterThanOrEqual(1)
    expect(indice).toBeLessThanOrEqual(8)
  })
})

describe('estiloMateria', () => {
  it('devuelve las variables CSS del primer y último color', () => {
    expect(estiloMateria(1)).toEqual({
      fondo: 'var(--materia-1)',
      texto: 'var(--materia-1-texto)',
    })
    expect(estiloMateria(8)).toEqual({
      fondo: 'var(--materia-8)',
      texto: 'var(--materia-8-texto)',
    })
  })

  it('ajusta circularmente los índices fuera del rango', () => {
    expect(estiloMateria(9)).toEqual(estiloMateria(1))
    expect(estiloMateria(0)).toEqual(estiloMateria(8))
  })

  it('devuelve variables CSS sin valores hexadecimales', () => {
    for (const valor of Object.values(estiloMateria(4))) {
      expect(valor).not.toContain('#')
    }
  })
})
