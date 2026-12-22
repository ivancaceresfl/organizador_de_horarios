import { describe, expect, it } from 'vitest'
import type { Grupo, Materia } from '../types'
import { filtrarPorNumeroDeGrupo, numerosDeGrupo } from './grupos'

function crearGrupo(id: string, numero: number): Grupo {
  return {
    id,
    numero,
    docente: `Docente ${id}`,
    sesiones: [],
  }
}

function crearMateria(id: string, numeros: number[]): Materia {
  return {
    id,
    nombre: `Materia ${id}`,
    anio: 1,
    grupos: numeros.map((numero, indice) =>
      crearGrupo(`${id}-g${indice + 1}`, numero),
    ),
  }
}

describe('numerosDeGrupo', () => {
  it('devuelve una lista vacía si no hay materias', () => {
    expect(numerosDeGrupo([])).toEqual([])
  })

  it('devuelve números distintos en orden ascendente aunque se repitan', () => {
    const materias = [
      crearMateria('a', [3, 1]),
      crearMateria('b', [2, 1]),
      crearMateria('c', [3, 2]),
    ]

    expect(numerosDeGrupo(materias)).toEqual([1, 2, 3])
  })

  it('ordena grupos recibidos en el orden 3, 1, 2', () => {
    expect(numerosDeGrupo([crearMateria('desordenada', [3, 1, 2])])).toEqual([
      1, 2, 3,
    ])
  })
})

describe('filtrarPorNumeroDeGrupo', () => {
  it('devuelve las mismas materias cuando numero es null', () => {
    const materias = [crearMateria('a', [1, 2]), crearMateria('b', [3])]

    expect(filtrarPorNumeroDeGrupo(materias, null)).toBe(materias)
  })

  it('conserva solo los grupos del número pedido en cada materia', () => {
    const materias = [
      crearMateria('a', [1, 2, 2]),
      crearMateria('b', [2, 3]),
      crearMateria('c', [3]),
    ]

    expect(filtrarPorNumeroDeGrupo(materias, 2)).toEqual([
      { ...materias[0], grupos: [materias[0].grupos[1], materias[0].grupos[2]] },
      { ...materias[1], grupos: [materias[1].grupos[0]] },
    ])
  })

  it('descarta materias que no tienen un grupo del número pedido', () => {
    const materias = [crearMateria('a', [1]), crearMateria('b', [2])]

    expect(filtrarPorNumeroDeGrupo(materias, 2).map(({ id }) => id)).toEqual([
      'b',
    ])
  })

  it('devuelve una lista vacía si ninguna materia tiene el número pedido', () => {
    const materias = [crearMateria('a', [1]), crearMateria('b', [3])]

    expect(filtrarPorNumeroDeGrupo(materias, 2)).toEqual([])
  })

  it('conserva el orden original de las materias restantes', () => {
    const materias = [
      crearMateria('primera', [2]),
      crearMateria('omitida', [1]),
      crearMateria('segunda', [2, 3]),
    ]

    expect(filtrarPorNumeroDeGrupo(materias, 2).map(({ id }) => id)).toEqual([
      'primera',
      'segunda',
    ])
  })

  it('no modifica los argumentos originales', () => {
    const materias = [
      crearMateria('a', [1, 2]),
      crearMateria('b', [2, 3]),
    ]
    const copiaOriginal = materias.map((materia) => ({
      ...materia,
      grupos: materia.grupos.map((grupo) => ({
        ...grupo,
        sesiones: [...grupo.sesiones],
      })),
    }))

    filtrarPorNumeroDeGrupo(materias, 2)

    expect(materias).toEqual(copiaOriginal)
  })
})
