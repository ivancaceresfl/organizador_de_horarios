import type { Materia } from '../types'

export function numerosDeGrupo(materias: Materia[]): number[] {
  return Array.from(
    new Set(materias.flatMap((materia) => materia.grupos.map((grupo) => grupo.numero))),
  ).sort((a, b) => a - b)
}

export function filtrarPorNumeroDeGrupo(
  materias: Materia[],
  numero: number | null,
): Materia[] {
  if (numero === null) {
    return materias
  }

  return materias.flatMap((materia) => {
    const grupos = materia.grupos.filter((grupo) => grupo.numero === numero)
    return grupos.length > 0 ? [{ ...materia, grupos }] : []
  })
}
