import { useMemo, useState } from 'react'
import { horarios } from './data/index'
import YearSidebar from './components/YearSidebar'
import WeeklyGrid from './components/WeeklyGrid'
import { actualizarColores, construirHorario } from './utils/horario'
import './App.css'

function App() {
  const [seleccion, setSeleccion] = useState<Record<string, string>>({})
  const [colores, setColores] = useState<Record<string, number>>({})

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
        <button
          className="app-header__clear"
          type="button"
          onClick={limpiarSeleccion}
        >
          Limpiar selección
        </button>
      </header>
      <div className="app-layout">
        <YearSidebar
          materias={horarios.materias}
          seleccion={seleccion}
          coloresPorMateria={coloresPorMateria}
          gruposEnChoque={resultado.gruposEnChoque}
          onSeleccionar={onSeleccionar}
        />
        <main className="app-main">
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
          />
        </main>
      </div>
    </div>
  )
}

export default App
