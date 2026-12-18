import { minutosAHora } from '../utils/time'
import type { Dia } from '../types'

export interface BloqueGrilla {
  id: string
  titulo: string
  detalle: string
  dia: Dia
  inicioMin: number
  finMin: number
  colorIndice: number
  enChoque: boolean
}

interface WeeklyGridProps {
  bloques: BloqueGrilla[]
  rangoMin: number | null
  rangoMax: number | null
}

const dias: Array<{ id: Dia; nombre: string }> = [
  { id: 'lunes', nombre: 'Lunes' },
  { id: 'martes', nombre: 'Martes' },
  { id: 'miercoles', nombre: 'Miércoles' },
  { id: 'jueves', nombre: 'Jueves' },
  { id: 'viernes', nombre: 'Viernes' },
  { id: 'sabado', nombre: 'Sábado' },
]

const pixelesPorMinuto = 2

interface BloquePosicionado {
  bloque: BloqueGrilla
  carril: number
}

function posicionarBloques(
  bloques: BloqueGrilla[],
  rangoInicio: number,
  rangoFin: number,
): Array<{
  bloque: BloqueGrilla
  estilo: {
    top: string
    height: string
    left: string
    width: string
    backgroundColor: string
    color: string
  }
}> {
  const ordenados = [...bloques].sort(
    (a, b) => a.inicioMin - b.inicioMin || a.finMin - b.finMin,
  )
  const gruposDeTraslape: BloqueGrilla[][] = []
  let finGrupoActual = Number.NEGATIVE_INFINITY

  for (const bloque of ordenados) {
    const grupoActual = gruposDeTraslape[gruposDeTraslape.length - 1]

    if (!grupoActual || bloque.inicioMin >= finGrupoActual) {
      gruposDeTraslape.push([bloque])
      finGrupoActual = bloque.finMin
    } else {
      grupoActual.push(bloque)
      finGrupoActual = Math.max(finGrupoActual, bloque.finMin)
    }
  }

  return gruposDeTraslape.flatMap((grupo) => {
    const carriles: BloquePosicionado[] = []
    const finalesPorCarril: number[] = []

    for (const bloque of grupo) {
      let carril = finalesPorCarril.findIndex(
        (finCarril) => finCarril <= bloque.inicioMin,
      )

      if (carril === -1) {
        carril = finalesPorCarril.length
        finalesPorCarril.push(bloque.finMin)
      } else {
        finalesPorCarril[carril] = bloque.finMin
      }

      carriles.push({ bloque, carril })
    }

    const anchoCarril = 100 / finalesPorCarril.length

    return carriles
      .map(({ bloque, carril }) => {
        const inicioVisible = Math.max(bloque.inicioMin, rangoInicio)
        const finVisible = Math.min(bloque.finMin, rangoFin)

        if (finVisible <= inicioVisible) {
          return null
        }

        return {
          bloque,
          estilo: {
            top: `${(inicioVisible - rangoInicio) * pixelesPorMinuto}px`,
            height: `${(finVisible - inicioVisible) * pixelesPorMinuto}px`,
            left: `${carril * anchoCarril}%`,
            width: `${anchoCarril}%`,
            backgroundColor: `var(--materia-${bloque.colorIndice})`,
            color: `var(--materia-${bloque.colorIndice}-texto)`,
          },
        }
      })
      .filter((posicionado) => posicionado !== null)
  })
}

function WeeklyGrid({ bloques, rangoMin, rangoMax }: WeeklyGridProps) {
  const estaVacia = bloques.length === 0 || rangoMin === null || rangoMax === null
  const rangoInicio =
    estaVacia || rangoMin === null
      ? 0
      : Math.floor(rangoMin / 60) * 60
  const rangoFin =
    estaVacia || rangoMax === null ? 0 : Math.ceil(rangoMax / 60) * 60
  const altoGrilla = estaVacia
    ? 96
    : (rangoFin - rangoInicio) * pixelesPorMinuto
  const horas = estaVacia
    ? []
    : Array.from(
        { length: Math.floor((rangoFin - rangoInicio) / 60) + 1 },
        (_, indice) => rangoInicio + indice * 60,
      ).filter((minuto) => minuto < 1440)

  return (
    <section className="weekly-grid" aria-label="Horario semanal">
      <div className="weekly-grid__scroll">
        <div className="weekly-grid__header" role="row">
          <div className="weekly-grid__corner" role="columnheader">
            Hora
          </div>
          {dias.map((dia) => (
            <div
              className="weekly-grid__day-heading"
              key={dia.id}
              role="columnheader"
            >
              {dia.nombre}
            </div>
          ))}
        </div>
        <div
          className={`weekly-grid__body${estaVacia ? ' weekly-grid__body--empty' : ''}`}
          role="row"
          style={{ height: `${altoGrilla}px` }}
        >
          <div className="weekly-grid__hour-axis" role="rowheader">
            {horas.map((hora) => (
              <span
                className="weekly-grid__hour-label"
                key={hora}
                style={{
                  top: `${(hora - rangoInicio) * pixelesPorMinuto}px`,
                }}
              >
                {minutosAHora(hora)}
              </span>
            ))}
          </div>
          {dias.map((dia) => {
            const bloquesDelDia = estaVacia
              ? []
              : bloques.filter((bloque) => bloque.dia === dia.id)
            const bloquesPosicionados = posicionarBloques(
              bloquesDelDia,
              rangoInicio,
              rangoFin,
            )

            return (
              <div
                className="weekly-grid__day-column"
                key={dia.id}
                role="gridcell"
                aria-label={dia.nombre}
              >
                {bloquesPosicionados.map(({ bloque, estilo }) => (
                  <article
                    className={`weekly-grid__block${bloque.enChoque ? ' weekly-grid__block--conflict' : ''}`}
                    key={bloque.id}
                    style={estilo}
                    aria-label={`${bloque.titulo}, ${dia.nombre}, ${minutosAHora(bloque.inicioMin)} a ${minutosAHora(bloque.finMin)}${bloque.enChoque ? ', Choque' : ''}`}
                  >
                    <strong className="weekly-grid__block-title">
                      {bloque.titulo}
                    </strong>
                    <span className="weekly-grid__block-detail">
                      {bloque.detalle}
                    </span>
                    {bloque.enChoque && (
                      <span className="weekly-grid__conflict-label">
                        Choque
                      </span>
                    )}
                  </article>
                ))}
              </div>
            )
          })}
          {estaVacia && (
            <p className="weekly-grid__empty-message">
              Elige grupos para ver tu horario
            </p>
          )}
        </div>
      </div>
    </section>
  )
}

export default WeeklyGrid
