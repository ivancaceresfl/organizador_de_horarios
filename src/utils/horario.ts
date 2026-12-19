import type { Dia, Materia, Sesion } from '../types'
import { encontrarChoques } from './conflicts'
import { indiceColorLibre } from './colors'
import { horaAMinutos, rangoHorario } from './time'

export interface BloqueHorario {
  id: string
  titulo: string
  detalle: string
  aula?: string
  dia: Dia
  inicioMin: number
  finMin: number
  colorIndice: number
  enChoque: boolean
}

export interface ResultadoHorario {
  bloques: BloqueHorario[]
  rangoMin: number | null
  rangoMax: number | null
  gruposEnChoque: string[]
}

export function construirHorario(
  materias: Materia[],
  seleccion: Record<string, string>,
  colores: Record<string, number>,
): ResultadoHorario {
  const gruposElegidos: Array<{
    materia: Materia
    grupo: Materia['grupos'][number]
  }> = []

  for (const materia of materias) {
    const grupoId = seleccion[materia.id]
    const grupo = materia.grupos.find((item) => item.id === grupoId)

    if (grupo) {
      gruposElegidos.push({ materia, grupo })
    }
  }

  const paresEnChoque = encontrarChoques(
    gruposElegidos.map(({ grupo }) => grupo),
  )
  const idsDeGruposEnChoque = new Set(paresEnChoque.flat())
  const gruposEnChoque = Array.from(idsDeGruposEnChoque)
  const sesionesElegidas: Sesion[] = []
  const bloques: BloqueHorario[] = []

  for (const { materia, grupo } of gruposElegidos) {
    for (const [indiceSesion, sesion] of grupo.sesiones.entries()) {
      sesionesElegidas.push(sesion)
      bloques.push({
        id: `${grupo.id}-${indiceSesion}`,
        titulo: materia.nombre,
        detalle: `Grupo ${grupo.numero} · ${grupo.docente}`,
        ...(sesion.aula !== undefined ? { aula: sesion.aula } : {}),
        dia: sesion.dia,
        inicioMin: horaAMinutos(sesion.inicio),
        finMin: horaAMinutos(sesion.fin),
        colorIndice: colores[materia.id] ?? 1,
        enChoque: idsDeGruposEnChoque.has(grupo.id),
      })
    }
  }

  const rango = rangoHorario(sesionesElegidas)

  return {
    bloques,
    rangoMin: rango?.min ?? null,
    rangoMax: rango?.max ?? null,
    gruposEnChoque,
  }
}

export function actualizarColores(
  colores: Record<string, number>,
  seleccion: Record<string, string>,
): Record<string, number> {
  const resultado: Record<string, number> = {}

  for (const materiaId of Object.keys(seleccion)) {
    if (colores[materiaId] !== undefined) {
      resultado[materiaId] = colores[materiaId]
    }
  }

  for (const materiaId of Object.keys(seleccion)) {
    if (resultado[materiaId] === undefined) {
      resultado[materiaId] = indiceColorLibre(Object.values(resultado))
    }
  }

  return resultado
}
