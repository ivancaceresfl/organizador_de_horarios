import { describe, expect, it } from 'vitest'
import type { Grupo, Sesion } from '../types'
import {
  encontrarChoques,
  gruposEnChoque,
  sesionesEnChoque,
} from './conflicts'

const crearSesion = (
  dia: Sesion['dia'],
  inicio: string,
  fin: string,
): Sesion => ({ dia, inicio, fin })

const crearGrupo = (id: string, sesiones: Sesion[]): Grupo => ({
  id,
  numero: 1,
  docente: 'Docente de prueba',
  sesiones,
})

const contienePar = (
  pares: Array<[string, string]>,
  idA: string,
  idB: string,
): boolean =>
  pares.some(
    ([primero, segundo]) =>
      (primero === idA && segundo === idB) ||
      (primero === idB && segundo === idA),
  )

describe('sesionesEnChoque', () => {
  it('detecta un traslape parcial', () => {
    expect(
      sesionesEnChoque(
        crearSesion('lunes', '08:00', '09:30'),
        crearSesion('lunes', '09:00', '10:30'),
      ),
    ).toBe(true)
  })

  it('detecta una sesión contenida en otra', () => {
    expect(
      sesionesEnChoque(
        crearSesion('lunes', '08:00', '11:00'),
        crearSesion('lunes', '09:00', '10:00'),
      ),
    ).toBe(true)
  })

  it('detecta sesiones idénticas', () => {
    const sesion = crearSesion('martes', '08:00', '09:30')

    expect(sesionesEnChoque(sesion, { ...sesion })).toBe(true)
  })

  it.each([
    [
      crearSesion('miercoles', '07:00', '08:30'),
      crearSesion('miercoles', '08:30', '10:00'),
    ],
    [
      crearSesion('miercoles', '08:30', '10:00'),
      crearSesion('miercoles', '07:00', '08:30'),
    ],
  ])('no detecta choque en el borde exacto', (a, b) => {
    expect(sesionesEnChoque(a, b)).toBe(false)
  })

  it('no detecta sesiones con las mismas horas en días distintos', () => {
    expect(
      sesionesEnChoque(
        crearSesion('lunes', '08:00', '10:00'),
        crearSesion('martes', '08:00', '10:00'),
      ),
    ).toBe(false)
  })

  it('detecta traslapes con minutos no redondos', () => {
    expect(
      sesionesEnChoque(
        crearSesion('jueves', '08:45', '10:15'),
        crearSesion('jueves', '10:00', '11:30'),
      ),
    ).toBe(true)
  })
})

describe('gruposEnChoque', () => {
  it('detecta choque si una pareja de sesiones se traslapa', () => {
    const grupoA = crearGrupo('grupo-a', [
      crearSesion('lunes', '08:00', '09:00'),
      crearSesion('martes', '11:00', '12:00'),
    ])
    const grupoB = crearGrupo('grupo-b', [
      crearSesion('lunes', '08:30', '09:30'),
      crearSesion('miercoles', '11:00', '12:00'),
    ])

    expect(gruposEnChoque(grupoA, grupoB)).toBe(true)
  })

  it('devuelve false si alguno de los grupos no tiene sesiones', () => {
    const grupoVacio = crearGrupo('grupo-vacio', [])
    const grupoConSesion = crearGrupo('grupo-con-sesion', [
      crearSesion('lunes', '08:00', '09:00'),
    ])

    expect(gruposEnChoque(grupoVacio, grupoConSesion)).toBe(false)
    expect(gruposEnChoque(grupoConSesion, grupoVacio)).toBe(false)
  })

  it('no considera choque un grupo contra otro objeto con el mismo id', () => {
    const grupo = crearGrupo('mismo-id', [
      crearSesion('lunes', '08:00', '09:30'),
    ])
    const copia = crearGrupo('mismo-id', [
      crearSesion('lunes', '08:30', '10:00'),
    ])

    expect(gruposEnChoque(grupo, copia)).toBe(false)
  })
})

describe('encontrarChoques', () => {
  it('devuelve una lista vacía con cero o un grupo', () => {
    const grupo = crearGrupo('grupo-a', [
      crearSesion('lunes', '08:00', '09:00'),
    ])

    expect(encontrarChoques([])).toEqual([])
    expect(encontrarChoques([grupo])).toEqual([])
  })

  it('devuelve un único par cuando solo dos de tres grupos chocan', () => {
    const grupoA = crearGrupo('grupo-a', [
      crearSesion('lunes', '08:00', '09:30'),
    ])
    const grupoB = crearGrupo('grupo-b', [
      crearSesion('lunes', '09:00', '10:00'),
    ])
    const grupoC = crearGrupo('grupo-c', [
      crearSesion('martes', '08:00', '09:30'),
    ])

    expect(encontrarChoques([grupoA, grupoB, grupoC])).toEqual([
      ['grupo-a', 'grupo-b'],
    ])
  })

  it('deduplica un grupo repetido y no lo compara consigo mismo', () => {
    const grupo = crearGrupo('grupo-repetido', [
      crearSesion('lunes', '08:00', '09:30'),
    ])

    expect(encontrarChoques([grupo, grupo])).toEqual([])
  })

  it('no devuelve el mismo par también invertido', () => {
    const grupoA = crearGrupo('grupo-a', [
      crearSesion('lunes', '08:00', '09:30'),
    ])
    const grupoB = crearGrupo('grupo-b', [
      crearSesion('lunes', '09:00', '10:00'),
    ])

    expect(encontrarChoques([grupoA, grupoB, grupoA, grupoB])).toEqual([
      ['grupo-a', 'grupo-b'],
    ])
  })

  it('detecta traslapes locales y no marca el borde exacto', () => {
    const grupoTraslapadoA = crearGrupo('traslapado-a', [
      crearSesion('lunes', '08:00', '09:00'),
    ])
    const grupoTraslapadoB = crearGrupo('traslapado-b', [
      crearSesion('lunes', '08:30', '09:30'),
    ])
    const grupoBordeA = crearGrupo('borde-a', [
      crearSesion('martes', '08:00', '08:30'),
    ])
    const grupoBordeB = crearGrupo('borde-b', [
      crearSesion('martes', '08:30', '09:00'),
    ])
    const choques = encontrarChoques([
      grupoTraslapadoA,
      grupoTraslapadoB,
      grupoBordeA,
      grupoBordeB,
    ])

    expect(contienePar(choques, 'traslapado-a', 'traslapado-b')).toBe(true)
    expect(contienePar(choques, 'borde-a', 'borde-b')).toBe(false)
  })
})
