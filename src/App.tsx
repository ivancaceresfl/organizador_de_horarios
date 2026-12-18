import { useState } from 'react'
import { horarios } from './data'
import YearSidebar from './components/YearSidebar'
import './App.css'

function App() {
  const [seleccion, setSeleccion] = useState<Record<string, string>>({})

  const coloresPorMateria = Object.keys(seleccion).reduce<
    Record<string, number>
  >((colores, materiaId, indice) => {
    colores[materiaId] = (indice % 8) + 1
    return colores
  }, {})

  function onSeleccionar(materiaId: string, grupoId: string | null) {
    setSeleccion((seleccionActual) => {
      const siguienteSeleccion = { ...seleccionActual }

      if (grupoId === null) {
        delete siguienteSeleccion[materiaId]
      } else {
        siguienteSeleccion[materiaId] = grupoId
      }

      return siguienteSeleccion
    })
  }

  return (
    // TEMPORAL: se reemplaza en la tarea 12
    <div className="app-preview">
      <YearSidebar
        materias={horarios.materias}
        seleccion={seleccion}
        coloresPorMateria={coloresPorMateria}
        onSeleccionar={onSeleccionar}
      />
      <main className="app-preview__main">
        <p className="app-preview__eyebrow">{horarios.carrera}</p>
        <h1>Organizador de horarios</h1>
        <p>Selecciona un grupo por materia para preparar tu horario.</p>
      </main>
    </div>
  )
}

export default App
