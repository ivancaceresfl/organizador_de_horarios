export const TOTAL_COLORES = 8

export function indiceColorLibre(usados: number[]): number {
  const cantidades = Array<number>(TOTAL_COLORES + 1).fill(0)
  const primeraPosicion = Array<number>(TOTAL_COLORES + 1).fill(
    Number.POSITIVE_INFINITY,
  )

  usados.forEach((indice, posicion) => {
    if (Number.isInteger(indice) && indice >= 1 && indice <= TOTAL_COLORES) {
      cantidades[indice] += 1
      primeraPosicion[indice] = Math.min(
        primeraPosicion[indice],
        posicion,
      )
    }
  })

  for (let indice = 1; indice <= TOTAL_COLORES; indice += 1) {
    if (cantidades[indice] === 0) {
      return indice
    }
  }

  let menosUsado = 1

  for (let indice = 2; indice <= TOTAL_COLORES; indice += 1) {
    if (
      cantidades[indice] < cantidades[menosUsado] ||
      (cantidades[indice] === cantidades[menosUsado] &&
        primeraPosicion[indice] < primeraPosicion[menosUsado])
    ) {
      menosUsado = indice
    }
  }

  return menosUsado
}

export function estiloMateria(indice: number): {
  fondo: string
  texto: string
} {
  if (!Number.isFinite(indice)) {
    throw new RangeError('El índice de materia debe ser un número finito.')
  }

  const entero = Math.trunc(indice)
  const indiceNormalizado =
    (((entero - 1) % TOTAL_COLORES) + TOTAL_COLORES) % TOTAL_COLORES + 1

  return {
    fondo: `var(--materia-${indiceNormalizado})`,
    texto: `var(--materia-${indiceNormalizado}-texto)`,
  }
}
