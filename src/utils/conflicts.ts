import type { Grupo, Sesion } from '../types'
import { horaAMinutos } from './time'

export function sesionesEnChoque(a: Sesion, b: Sesion): boolean {
  if (a.dia !== b.dia) {
    return false
  }

  const inicioA = horaAMinutos(a.inicio)
  const finA = horaAMinutos(a.fin)
  const inicioB = horaAMinutos(b.inicio)
  const finB = horaAMinutos(b.fin)

  return inicioA < finB && inicioB < finA
}

export function gruposEnChoque(a: Grupo, b: Grupo): boolean {
  if (a.id === b.id) {
    return false
  }

  return a.sesiones.some((sesionA) =>
    b.sesiones.some((sesionB) => sesionesEnChoque(sesionA, sesionB)),
  )
}

export function encontrarChoques(grupos: Grupo[]): Array<[string, string]> {
  const gruposUnicos = new Map<string, Grupo>()

  for (const grupo of grupos) {
    if (!gruposUnicos.has(grupo.id)) {
      gruposUnicos.set(grupo.id, grupo)
    }
  }

  const lista = Array.from(gruposUnicos.values())
  const choques: Array<[string, string]> = []

  for (let i = 0; i < lista.length; i += 1) {
    for (let j = i + 1; j < lista.length; j += 1) {
      const grupoA = lista[i]
      const grupoB = lista[j]

      if (gruposEnChoque(grupoA, grupoB)) {
        choques.push([grupoA.id, grupoB.id])
      }
    }
  }

  return choques
}
