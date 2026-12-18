import { describe, expect, it } from 'vitest'
import type { Sesion } from '../types'
import {
  esHoraValida,
  horaAMinutos,
  minutosAHora,
  rangoHorario,
} from './time'

describe('esHoraValida', () => {
  it.each(['00:00', '08:45', '23:59'])('acepta %s', (hora) => {
    expect(esHoraValida(hora)).toBe(true)
  })

  it.each(['24:00', '8:5', '12:60', '', 'ab:cd', '08:45:00'])(
    'rechaza %s',
    (hora) => {
      expect(esHoraValida(hora)).toBe(false)
    },
  )
})

describe('horaAMinutos', () => {
  it.each([
    ['00:00', 0],
    ['08:45', 525],
    ['19:15', 1155],
    ['23:59', 1439],
  ])('convierte %s a %i minutos', (hora, minutos) => {
    expect(horaAMinutos(hora)).toBe(minutos)
  })

  it('lanza un Error claro para un formato inválido', () => {
    expect(() => horaAMinutos('8:5')).toThrowError(
      'Hora inválida: "8:5". Se esperaba el formato HH:MM entre 00:00 y 23:59.',
    )
  })
})

describe('minutosAHora', () => {
  it.each([
    [0, '00:00'],
    [8, '00:08'],
    [525, '08:45'],
    [1155, '19:15'],
  ])('formatea %i como %s', (minutos, hora) => {
    expect(minutosAHora(minutos)).toBe(hora)
  })

  it.each([0, 8, 525, 1155, 1439])(
    'convierte %i minutos de ida y vuelta',
    (minutos) => {
      expect(horaAMinutos(minutosAHora(minutos))).toBe(minutos)
    },
  )

  it.each([-1, 1440, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    'lanza un Error para el valor fuera de rango o no entero %s',
    (minutos) => {
      expect(() => minutosAHora(minutos)).toThrowError(/Minutos inválidos/)
    },
  )
})

describe('rangoHorario', () => {
  const crearSesion = (
    dia: Sesion['dia'],
    inicio: string,
    fin: string,
  ): Sesion => ({ dia, inicio, fin })

  it('devuelve null si no hay sesiones', () => {
    expect(rangoHorario([])).toBeNull()
  })

  it('calcula el rango de una sesión', () => {
    expect(rangoHorario([crearSesion('lunes', '08:45', '10:15')])).toEqual({
      min: 525,
      max: 615,
    })
  })

  it('combina sesiones de días distintos', () => {
    expect(
      rangoHorario([
        crearSesion('lunes', '08:45', '10:15'),
        crearSesion('sabado', '14:00', '15:30'),
      ]),
    ).toEqual({ min: 525, max: 930 })
  })

  it('incluye franjas con minutos variados como 08:45 y 19:15', () => {
    expect(
      rangoHorario([
        crearSesion('martes', '08:45', '10:15'),
        crearSesion('viernes', '19:15', '20:45'),
      ]),
    ).toEqual({ min: 525, max: 1245 })
  })
})
