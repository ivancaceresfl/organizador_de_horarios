import { useRef } from 'react'
import { minutosAHora } from '../utils/time'
import type { Dia } from '../types'

export interface BloqueGrilla {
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

interface WeeklyGridProps {
  bloques: BloqueGrilla[]
  rangoMin: number | null
  rangoMax: number | null
  dias?: Dia[]
}

const diasSemana: Array<{ id: Dia; nombre: string }> = [
  { id: 'lunes', nombre: 'Lunes' },
  { id: 'martes', nombre: 'Martes' },
  { id: 'miercoles', nombre: 'Miércoles' },
  { id: 'jueves', nombre: 'Jueves' },
  { id: 'viernes', nombre: 'Viernes' },
  { id: 'sabado', nombre: 'Sábado' },
]

interface BloquePosicionado {
  bloque: BloqueGrilla
  carril: number
}

function posicionarBloques(
  bloques: BloqueGrilla[],
  rangoInicio: number,
  rangoFin: number,
  pixelesPorMinuto: number,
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

function WeeklyGrid({
  bloques,
  rangoMin,
  rangoMax,
  dias: diasVisibles = diasSemana.map(({ id }) => id),
}: WeeklyGridProps) {
  const encabezadoRef = useRef<HTMLDivElement>(null)
  const esquinaRef = useRef<HTMLDivElement>(null)
  const desplazamientoRef = useRef<HTMLDivElement>(null)
  const estaVacia = bloques.length === 0 || rangoMin === null || rangoMax === null
  const rangoInicio = estaVacia || rangoMin === null ? 0 : rangoMin
  const rangoFin = estaVacia || rangoMax === null ? 0 : rangoMax
  const pixelesPorMinuto = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--px-por-minuto'),
  )
  const altoGrilla = estaVacia
    ? 96
    : (rangoFin - rangoInicio) * pixelesPorMinuto
  const marcasTiempo = estaVacia
    ? []
    : Array.from(new Set(bloques.flatMap(({ inicioMin, finMin }) => [inicioMin, finMin])))
        .sort((a, b) => a - b)
        .reduce<number[]>((marcas, minuto) => {
          if (
            marcas.length === 0 ||
            minuto - marcas[marcas.length - 1] >= 20
          ) {
            marcas.push(minuto)
          }
          return marcas
        }, [])

  const sincronizarDesplazamiento = () => {
    if (encabezadoRef.current && desplazamientoRef.current) {
      const scrollLeft = desplazamientoRef.current.scrollLeft
      encabezadoRef.current.style.transform =
        `translateX(-${scrollLeft}px)`
      if (esquinaRef.current) {
        esquinaRef.current.style.transform = `translateX(${scrollLeft}px)`
      }
    }
  }

  return (
    <section
      className={`weekly-grid${diasVisibles.length === 1 ? ' weekly-grid--single-day' : ''}`}
      aria-label="Horario semanal"
    >
      <div className="weekly-grid__frame">
        <div className="weekly-grid__header-viewport">
          <div className="weekly-grid__header" role="row" ref={encabezadoRef}>
            <div
              className="weekly-grid__corner"
              role="columnheader"
              ref={esquinaRef}
            >
              Hora
            </div>
            {diasVisibles.map((diaId) => {
              const dia = diasSemana.find((item) => item.id === diaId)
              if (!dia) return null

              return (
                <div
                  className="weekly-grid__day-heading"
                  key={dia.id}
                  role="columnheader"
                >
                  {dia.nombre}
                </div>
              )
            })}
          </div>
        </div>
        <div
          className="weekly-grid__scroll"
          ref={desplazamientoRef}
          onScroll={sincronizarDesplazamiento}
        >
          <div
            className={`weekly-grid__body${estaVacia ? ' weekly-grid__body--empty' : ''}`}
            role="row"
            style={{ height: `${altoGrilla}px` }}
          >
            <div className="weekly-grid__hour-axis" role="rowheader">
              {marcasTiempo.map((minuto, indice) => (
                <span
                  className="weekly-grid__hour-label"
                  key={minuto}
                  style={{
                    top: `${(minuto - rangoInicio) * pixelesPorMinuto}px`,
                    transform:
                      indice === 0
                        ? 'translateY(0)'
                        : indice === marcasTiempo.length - 1
                          ? 'translateY(-100%)'
                          : 'translateY(-50%)',
                  }}
                >
                  {minutosAHora(minuto)}
                </span>
              ))}
            </div>
            {diasVisibles.map((diaId) => {
              const dia = diasSemana.find((item) => item.id === diaId)
              if (!dia) return null

              const bloquesDelDia = estaVacia
                ? []
                : bloques.filter((bloque) => bloque.dia === dia.id)
              const bloquesPosicionados = posicionarBloques(
                bloquesDelDia,
                rangoInicio,
                rangoFin,
                pixelesPorMinuto,
              )

              return (
                <div
                  className="weekly-grid__day-column"
                  key={dia.id}
                  role="gridcell"
                  aria-label={dia.nombre}
                >
                  {marcasTiempo.map((minuto) => (
                    <span
                      className="weekly-grid__time-line"
                      key={minuto}
                      style={{
                        top: `${(minuto - rangoInicio) * pixelesPorMinuto}px`,
                      }}
                      aria-hidden="true"
                    />
                  ))}
                  {bloquesPosicionados.map(({ bloque, estilo }) => (
                    <article
                      className={`weekly-grid__block${bloque.enChoque ? ' weekly-grid__block--conflict' : ''}`}
                      key={bloque.id}
                      style={estilo}
                      aria-label={`${bloque.titulo}, ${dia.nombre}, ${minutosAHora(bloque.inicioMin)} a ${minutosAHora(bloque.finMin)}${bloque.aula ? `, ${bloque.aula}` : ''}${bloque.enChoque ? ', Choque' : ''}`}
                    >
                      <strong className="weekly-grid__block-title">
                        {bloque.titulo}
                      </strong>
                      <span className="weekly-grid__block-detail">
                        {bloque.detalle}
                      </span>
                      {bloque.aula && (
                        <span className="weekly-grid__block-room">
                          {bloque.aula}
                        </span>
                      )}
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
      </div>
    </section>
  )
}

export default WeeklyGrid
