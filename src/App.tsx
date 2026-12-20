import { useMemo, useRef, useState } from 'react'
import { horarios } from './data/index'
import type { Dia } from './types'
import YearSidebar from './components/YearSidebar'
import WeeklyGrid from './components/WeeklyGrid'
import BotonesExportar from './components/BotonesExportar'
import HorarioImprimible from './components/HorarioImprimible'
import { actualizarColores, construirHorario } from './utils/horario'
import useMediaQuery from './hooks/useMediaQuery'
import './App.css'

const diasMoviles: Array<{ id: Dia; nombre: string; corto: string }> = [
  { id: 'lunes', nombre: 'Lunes', corto: 'Lun' },
  { id: 'martes', nombre: 'Martes', corto: 'Mar' },
  { id: 'miercoles', nombre: 'Miércoles', corto: 'Mié' },
  { id: 'jueves', nombre: 'Jueves', corto: 'Jue' },
  { id: 'viernes', nombre: 'Viernes', corto: 'Vie' },
  { id: 'sabado', nombre: 'Sábado', corto: 'Sáb' },
]

type VistaMovil = 'materias' | 'horario'
type SeleccionDia = Dia | 'semana'

function App() {
  const [seleccion, setSeleccion] = useState<Record<string, string>>({})
  const [colores, setColores] = useState<Record<string, number>>({})
  const [vistaMovil, setVistaMovil] = useState<VistaMovil>('materias')
  const [diaSeleccionado, setDiaSeleccionado] = useState<SeleccionDia>(() => {
    const diaActual = new Date().getDay()
    return diaActual === 0 ? 'lunes' : diasMoviles[diaActual - 1].id
  })
  const horarioImprimibleRef = useRef<HTMLDivElement>(null)
  const esMovil = useMediaQuery('(max-width: 599px)')

  const resultado = useMemo(
    () => construirHorario(horarios.materias, seleccion, colores),
    [seleccion, colores],
  )

  const coloresPorMateria = Object.keys(seleccion).reduce<
    Record<string, number>
  >((coloresElegidos, materiaId) => {
    const color = colores[materiaId]

    if (color !== undefined) {
      coloresElegidos[materiaId] = color
    }

    return coloresElegidos
  }, {})

  const materiasConChoque = Array.from(
    new Set(
      resultado.bloques
        .filter((bloque) => bloque.enChoque)
        .map((bloque) => bloque.titulo),
    ),
  )
  const clasesLayoutMovil = esMovil
    ? `app-layout--mobile app-layout--mobile-${vistaMovil}${vistaMovil === 'horario' && diaSeleccionado === 'semana' ? ' app-layout--mobile-week' : ''}`
    : ''

  function onSeleccionar(materiaId: string, grupoId: string | null) {
    const nuevaSeleccion = { ...seleccion }

    if (grupoId === null) {
      delete nuevaSeleccion[materiaId]
    } else {
      nuevaSeleccion[materiaId] = grupoId
    }

    setSeleccion(nuevaSeleccion)
    setColores(actualizarColores(colores, nuevaSeleccion))
  }

  function limpiarSeleccion() {
    setSeleccion({})
    setColores({})
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>Organizador de horarios · Ciencias Políticas UMSS</h1>
      </header>
      {esMovil && (
        <nav className="mobile-tabs" aria-label="Vistas">
          <button
            className={`mobile-tabs__button${vistaMovil === 'materias' ? ' mobile-tabs__button--active' : ''}`}
            type="button"
            aria-pressed={vistaMovil === 'materias'}
            onClick={() => setVistaMovil('materias')}
          >
            Materias
          </button>
          <button
            className={`mobile-tabs__button${vistaMovil === 'horario' ? ' mobile-tabs__button--active' : ''}`}
            type="button"
            aria-pressed={vistaMovil === 'horario'}
            onClick={() => setVistaMovil('horario')}
          >
            Mi horario
            <span className="mobile-tabs__badge" aria-label={`${Object.keys(seleccion).length} materias elegidas`}>
              {Object.keys(seleccion).length}
            </span>
          </button>
        </nav>
      )}
      <div className={`app-layout ${clasesLayoutMovil}`}>
        <YearSidebar
          materias={horarios.materias}
          seleccion={seleccion}
          coloresPorMateria={coloresPorMateria}
          gruposEnChoque={resultado.gruposEnChoque}
          onSeleccionar={onSeleccionar}
        />
        <main className="app-main">
          {esMovil && (
            <div className="mobile-day-selector" role="group" aria-label="Seleccionar día del horario">
              {diasMoviles.map((dia) => (
                <button
                  className={`mobile-day-selector__button${diaSeleccionado === dia.id ? ' mobile-day-selector__button--active' : ''}`}
                  key={dia.id}
                  type="button"
                  aria-pressed={diaSeleccionado === dia.id}
                  onClick={() => setDiaSeleccionado(dia.id)}
                >
                  {dia.corto}
                </button>
              ))}
              <button
                className={`mobile-day-selector__button${diaSeleccionado === 'semana' ? ' mobile-day-selector__button--active' : ''}`}
                type="button"
                aria-pressed={diaSeleccionado === 'semana'}
                onClick={() => setDiaSeleccionado('semana')}
              >
                Semana
              </button>
            </div>
          )}
          <div className="app-main__actions">
            <button
              className="app-actions__clear"
              type="button"
              onClick={limpiarSeleccion}
            >
              Limpiar selección
            </button>
            <BotonesExportar
              nodoRef={horarioImprimibleRef}
              deshabilitado={resultado.bloques.length === 0}
            />
          </div>
          {materiasConChoque.length > 0 && (
            <section
              className="app-conflict-warning"
              aria-live="polite"
              aria-label="Aviso de choques de horario"
            >
              <strong>Hay choques de horario entre:</strong>
              <ul>
                {materiasConChoque.map((materia) => (
                  <li key={materia}>{materia}</li>
                ))}
              </ul>
            </section>
          )}
          <WeeklyGrid
            bloques={resultado.bloques}
            rangoMin={resultado.rangoMin}
            rangoMax={resultado.rangoMax}
            dias={
              esMovil && diaSeleccionado !== 'semana'
                ? [diaSeleccionado]
                : undefined
            }
          />
        </main>
      </div>
      <HorarioImprimible
        ref={horarioImprimibleRef}
        bloques={resultado.bloques}
        rangoMin={resultado.rangoMin}
        rangoMax={resultado.rangoMax}
      />
    </div>
  )
}

export default App
