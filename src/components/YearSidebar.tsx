import type { CSSProperties } from 'react'
import type { Materia } from '../types'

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
  const materiasPorAnio = new Map<number, Materia[]>()

  for (const materia of materias) {
    const materiasDelAnio = materiasPorAnio.get(materia.anio) ?? []
    materiasDelAnio.push(materia)
    materiasPorAnio.set(materia.anio, materiasDelAnio)
  }

  return (
    <aside className="year-sidebar" aria-label="Materias por año">
      <h2 className="year-sidebar__title">Materias</h2>
      {anios.map((anio) => {
        const materiasDelAnio = materiasPorAnio.get(anio) ?? []

        return (
          <details className="year-sidebar__year" key={anio} open>
            <summary className="year-sidebar__year-heading">
              {anio}.° año
            </summary>
            {materiasDelAnio.length === 0 ? (
              <p className="year-sidebar__empty">Sin materias para este año</p>
            ) : (
              <ul className="year-sidebar__subjects">
                {materiasDelAnio.map((materia) => {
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
