import type { CSSProperties } from 'react'
import { useState } from 'react'
import type { Materia } from '../types'
import { filtrarPorNumeroDeGrupo, numerosDeGrupo } from '../utils/grupos'

interface YearSidebarProps {
  materias: Materia[]
  seleccion: Record<string, string>
  coloresPorMateria: Record<string, number>
  gruposEnChoque: string[]
  onSeleccionar: (materiaId: string, grupoId: string | null) => void
}

const anios: Materia['anio'][] = [1, 2, 3, 4]
const diasCortos: Record<Materia['grupos'][number]['sesiones'][number]['dia'], string> = {
  lunes: 'Lun',
  martes: 'Mar',
  miercoles: 'Mié',
  jueves: 'Jue',
  viernes: 'Vie',
  sabado: 'Sáb',
}

function YearSidebar({
  materias,
  seleccion,
  coloresPorMateria,
  gruposEnChoque,
  onSeleccionar,
}: YearSidebarProps) {
  const [filtrosPorAnio, setFiltrosPorAnio] = useState<
    Record<number, number | null>
  >(() =>
    anios.reduce<Record<number, number | null>>((filtros, anio) => {
      const numeros = numerosDeGrupo(
        materias.filter((materia) => materia.anio === anio),
      )
      filtros[anio] = numeros[0] ?? null
      return filtros
    }, {}),
  )
  const materiasPorAnio = new Map<number, Materia[]>()

  for (const materia of materias) {
    const materiasDelAnio = materiasPorAnio.get(materia.anio) ?? []
    materiasDelAnio.push(materia)
    materiasPorAnio.set(materia.anio, materiasDelAnio)
  }

  return (
    <aside className="year-sidebar" aria-label="Materias por año">
      <h2 className="year-sidebar__title">Materias</h2>
      <section className="year-sidebar__selected" aria-label="Mis materias">
        <h3 className="year-sidebar__selected-title">Mis materias</h3>
        {materias.some((materia) => seleccion[materia.id]) ? (
          <ul className="year-sidebar__selected-list">
            {materias.map((materia) => {
              const grupoId = seleccion[materia.id]
              const grupo = materia.grupos.find((item) => item.id === grupoId)

              if (!grupo) return null

              const indiceColor = coloresPorMateria[materia.id]
              const estiloColor =
                indiceColor !== undefined
                  ? ({
                      '--materia-color': `var(--materia-${indiceColor})`,
                    } as CSSProperties)
                  : undefined

              return (
                <li className="year-sidebar__selected-item" key={materia.id}>
                  <span
                    className="year-sidebar__selected-color"
                    style={estiloColor}
                    aria-hidden="true"
                  />
                  <span className="year-sidebar__selected-info">
                    <strong>{materia.nombre}</strong>
                    <span>
                      Grupo {grupo.numero} · {grupo.docente}
                    </span>
                  </span>
                  <button
                    className="year-sidebar__remove"
                    type="button"
                    aria-label={`Quitar ${materia.nombre}`}
                    onClick={() => onSeleccionar(materia.id, null)}
                  >
                    ✕
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="year-sidebar__empty">Aún no elegiste materias</p>
        )}
      </section>
      {anios.map((anio) => {
        const materiasDelAnio = materiasPorAnio.get(anio) ?? []
        const numeros = numerosDeGrupo(materiasDelAnio)
        const numeroElegido = filtrosPorAnio[anio] ?? null
        const materiasFiltradas = filtrarPorNumeroDeGrupo(
          materiasDelAnio,
          numeroElegido,
        )

        return (
          <details className="year-sidebar__year" key={anio} open>
            <summary className="year-sidebar__year-heading">
              {anio}.° año
            </summary>
            <div className="year-sidebar__group-filters" role="group" aria-label={`Filtrar materias del ${anio}.° año`}>
              {numeros.map((numero) => (
                <button
                  className="year-sidebar__group-filter"
                  key={numero}
                  type="button"
                  aria-pressed={numeroElegido === numero}
                  onClick={() =>
                    setFiltrosPorAnio((actuales) => ({
                      ...actuales,
                      [anio]: numero,
                    }))
                  }
                >
                  Grupo {numero}
                </button>
              ))}
              <button
                className="year-sidebar__group-filter"
                type="button"
                aria-pressed={numeroElegido === null}
                onClick={() =>
                  setFiltrosPorAnio((actuales) => ({
                    ...actuales,
                    [anio]: null,
                  }))
                }
              >
                Todos
              </button>
            </div>
            {materiasFiltradas.length === 0 ? (
              <p className="year-sidebar__empty">
                {numeroElegido === null
                  ? 'Sin materias para este año'
                  : `Este año no tiene materias en el Grupo ${numeroElegido}`}
              </p>
            ) : (
              <ul className="year-sidebar__subjects">
                {materiasFiltradas.map((materia) => {
                  const grupoSeleccionado = seleccion[materia.id]
                  const indiceColor = coloresPorMateria[materia.id]
                  const estiloIndicador =
                    grupoSeleccionado && indiceColor
                      ? ({
                          '--indicador-fondo': `var(--materia-${indiceColor})`,
                          '--indicador-texto': `var(--materia-${indiceColor}-texto)`,
                        } as CSSProperties)
                      : undefined

                  return (
                    <li className="year-sidebar__subject" key={materia.id}>
                      <div className="year-sidebar__subject-heading">
                        <h3>{materia.nombre}</h3>
                        {grupoSeleccionado && estiloIndicador && (
                          <span
                            className="year-sidebar__selected-indicator"
                            style={estiloIndicador}
                            aria-label="Tiene un grupo seleccionado"
                          />
                        )}
                      </div>
                      <ul className="year-sidebar__groups">
                        {materia.grupos.map((grupo) => {
                          const estaSeleccionado =
                            grupoSeleccionado === grupo.id
                          const sesiones = grupo.sesiones
                            .map(
                              (sesion) =>
                                `${diasCortos[sesion.dia]} ${sesion.inicio}-${sesion.fin}${sesion.aula ? ` · ${sesion.aula}` : ''}`,
                            )
                            .join(', ')

                          return (
                            <li key={grupo.id}>
                              <button
                                type="button"
                                className="year-sidebar__group"
                                aria-pressed={estaSeleccionado}
                                onClick={() =>
                                  onSeleccionar(
                                    materia.id,
                                    estaSeleccionado ? null : grupo.id,
                                  )
                                }
                              >
                                <span className="year-sidebar__group-title">
                                  Grupo {grupo.numero} · {grupo.docente}
                                </span>
                                {estaSeleccionado &&
                                  gruposEnChoque.includes(grupo.id) && (
                                    <span className="year-sidebar__conflict-indicator">
                                      Choque
                                    </span>
                                  )}
                                <span className="year-sidebar__sessions">
                                  {sesiones}
                                </span>
                              </button>
                            </li>
                          )
                        })}
                      </ul>
                    </li>
                  )
                })}
              </ul>
            )}
          </details>
        )
      })}
    </aside>
  )
}

export default YearSidebar
