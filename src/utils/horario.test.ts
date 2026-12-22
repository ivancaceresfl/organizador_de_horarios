import { describe, expect, it } from 'vitest'
import type { Materia, Sesion } from '../types'
import { actualizarColores, construirHorario } from './horario'

function crearMateria(
  id: string,
  nombre: string,
  sesiones: Sesion[],
): Materia {
  return {
    id,
    nombre,
    anio: 1,
    grupos: [
      {
        id: `${id}-g1`,
        numero: 1,
        docente: `Docente ${id}`,
        sesiones,
      },
    ],
  }
}

describe('construirHorario', () => {
  it('devuelve un horario vacío cuando no hay selección', () => {
    expect(construirHorario([], {}, {})).toEqual({
      bloques: [],
      rangoMin: null,
      rangoMax: null,
      gruposEnChoque: [],
    })
  })

  it('genera un bloque por sesión con título, detalle y color', () => {
    const materia = crearMateria('prueba', 'Materia de prueba', [
      { dia: 'miercoles', inicio: '08:45', fin: '10:15' },
      { dia: 'viernes', inicio: '19:15', fin: '20:45' },
    ])

    expect(
      construirHorario([materia], { prueba: 'prueba-g1' }, { prueba: 6 }),
    ).toEqual({
      bloques: [
        {
          id: 'prueba-g1-0',
          titulo: 'Materia de prueba',
          detalle: 'Grupo 1 · Docente prueba',
          dia: 'miercoles',
          inicioMin: 525,
          finMin: 615,
          colorIndice: 6,
          enChoque: false,
        },
        {
          id: 'prueba-g1-1',
          titulo: 'Materia de prueba',
          detalle: 'Grupo 1 · Docente prueba',
          dia: 'viernes',
          inicioMin: 1155,
          finMin: 1245,
          colorIndice: 6,
          enChoque: false,
        },
      ],
      rangoMin: 525,
      rangoMax: 1245,
      gruposEnChoque: [],
    })
  })

  it('copia el aula al bloque sin incluirla en el detalle', () => {
    const materia = crearMateria('aula', 'Materia con aula', [
      { dia: 'lunes', inicio: '08:00', fin: '09:00', aula: 'Aula 12' },
    ])

    const resultado = construirHorario([materia], { aula: 'aula-g1' }, {})

    expect(resultado.bloques[0].aula).toBe('Aula 12')
    expect(resultado.bloques[0].detalle).not.toContain('Aula 12')
  })

  it('deja aula undefined en el bloque cuando la sesión no tiene aula', () => {
    const materia = crearMateria('sin-aula', 'Materia sin aula', [
      { dia: 'lunes', inicio: '08:00', fin: '09:00' },
    ])

    const resultado = construirHorario([materia], { 'sin-aula': 'sin-aula-g1' }, {})

    expect(resultado.bloques[0].aula).toBeUndefined()
  })

  it('marca en choque dos grupos locales que se traslapan', () => {
    const materiaA = crearMateria('traslapado-a', 'Materia A', [
      { dia: 'lunes', inicio: '08:00', fin: '09:00' },
    ])
    const materiaB = crearMateria('traslapado-b', 'Materia B', [
      { dia: 'lunes', inicio: '08:30', fin: '09:30' },
    ])
    const resultado = construirHorario(
      [materiaA, materiaB],
      {
        'traslapado-a': 'traslapado-a-g1',
        'traslapado-b': 'traslapado-b-g1',
      },
      {},
    )

    expect(resultado.gruposEnChoque).toEqual(
      expect.arrayContaining(['traslapado-a-g1', 'traslapado-b-g1']),
    )
    expect(resultado.gruposEnChoque).toHaveLength(2)
    expect(resultado.bloques).toHaveLength(2)
    expect(resultado.bloques.every((bloque) => bloque.enChoque)).toBe(true)
  })

  it('no marca grupos locales si uno termina y otro empieza a las 08:30', () => {
    const materiaA = crearMateria('borde-a', 'Materia A', [
      { dia: 'lunes', inicio: '08:00', fin: '08:30' },
    ])
    const materiaB = crearMateria('borde-b', 'Materia B', [
      { dia: 'lunes', inicio: '08:30', fin: '09:30' },
    ])
    const resultado = construirHorario(
      [materiaA, materiaB],
      { 'borde-a': 'borde-a-g1', 'borde-b': 'borde-b-g1' },
      {},
    )

    expect(resultado.gruposEnChoque).toEqual([])
    expect(resultado.bloques.every((bloque) => !bloque.enChoque)).toBe(true)
  })

  it('calcula el rango con los extremos de todas las sesiones elegidas', () => {
    const materia = crearMateria('rango', 'Rango', [
      { dia: 'lunes', inicio: '09:15', fin: '10:45' },
      { dia: 'sabado', inicio: '07:30', fin: '12:15' },
    ])
    const resultado = construirHorario([materia], { rango: 'rango-g1' }, {})

    expect(resultado.rangoMin).toBe(450)
    expect(resultado.rangoMax).toBe(735)
  })

  it('ignora el id de grupo seleccionado si no existe en los datos', () => {
    const materia = crearMateria('materia', 'Materia', [
      { dia: 'lunes', inicio: '08:00', fin: '09:00' },
    ])

    expect(() =>
      construirHorario([materia], { materia: 'grupo-inexistente' }, {}),
    ).not.toThrow()
    expect(
      construirHorario([materia], { materia: 'grupo-inexistente' }, {}),
    ).toEqual({
      bloques: [],
      rangoMin: null,
      rangoMax: null,
      gruposEnChoque: [],
    })
  })

  it('mantiene el orden de materias y sesiones recibidas', () => {
    const materiaPrimera = crearMateria('primera', 'Primera', [
      { dia: 'viernes', inicio: '19:00', fin: '20:00' },
      { dia: 'lunes', inicio: '08:00', fin: '09:00' },
    ])
    const materiaSegunda = crearMateria('segunda', 'Segunda', [
      { dia: 'martes', inicio: '07:00', fin: '08:00' },
    ])
    const resultado = construirHorario(
      [materiaPrimera, materiaSegunda],
      { primera: 'primera-g1', segunda: 'segunda-g1' },
      {},
    )

    expect(resultado.bloques.map((bloque) => bloque.id)).toEqual([
      'primera-g1-0',
      'primera-g1-1',
      'segunda-g1-0',
    ])
  })
})

describe('actualizarColores', () => {
  it('conserva los colores de las materias que siguen elegidas', () => {
    expect(
      actualizarColores(
        { materiaA: 4, materiaB: 7 },
        { materiaB: 'materiaB-g1' },
      ),
    ).toEqual({ materiaB: 7 })
  })

  it('reutiliza el color liberado por una materia deseleccionada', () => {
    expect(
      actualizarColores(
        { materiaA: 1, materiaB: 2 },
        { materiaB: 'materiaB-g1', materiaC: 'materiaC-g1' },
      ),
    ).toEqual({ materiaB: 2, materiaC: 1 })
  })

  it('no repite colores para ocho materias elegidas', () => {
    const seleccion = Object.fromEntries(
      Array.from({ length: 8 }, (_, indice) => [
        `materia${indice + 1}`,
        `grupo${indice + 1}`,
      ]),
    )
    const colores = actualizarColores({}, seleccion)
    const indices = Object.values(colores)

    expect(indices).toHaveLength(8)
    expect(new Set(indices).size).toBe(8)
  })

  it('no muta colores ni selección', () => {
    const colores = { materiaA: 3, materiaB: 5 }
    const seleccion = {
      materiaB: 'materiaB-g1',
      materiaC: 'materiaC-g1',
    }
    const coloresAntes = { ...colores }
    const seleccionAntes = { ...seleccion }

    actualizarColores(colores, seleccion)

    expect(colores).toEqual(coloresAntes)
    expect(seleccion).toEqual(seleccionAntes)
  })
})
