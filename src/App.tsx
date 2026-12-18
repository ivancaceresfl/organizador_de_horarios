import { useState } from 'react'
import { horarios } from './data'
import YearSidebar from './components/YearSidebar'
import WeeklyGrid, { type BloqueGrilla } from './components/WeeklyGrid'
import './App.css'

const bloquesPrueba: BloqueGrilla[] = [
  {
    id: 'preview-1',
    titulo: 'Introducción a las Ciencias Políticas',
    detalle: 'Grupo 1 · Dr. Mario Vargas',
    dia: 'lunes',
    inicioMin: 525,
    finMin: 615,
    colorIndice: 1,
    enChoque: false,
  },
  {
    id: 'preview-2',
    titulo: 'Teoría Política I',
    detalle: 'Grupo 2 · MSc. Lucía Arce',
    dia: 'lunes',
    inicioMin: 585,
    finMin: 660,
    colorIndice: 2,
    enChoque: true,
  },
  {
    id: 'preview-3',
    titulo: 'Historia Política Boliviana',
    detalle: 'Grupo 1 · Lic. Sofía Maldonado',
    dia: 'lunes',
    inicioMin: 660,
    finMin: 750,
    colorIndice: 3,
    enChoque: false,
  },
  {
    id: 'preview-4',
    titulo: 'Derecho Constitucional',
    detalle: 'Grupo 2 · Dr. Samuel Terceros',
    dia: 'viernes',
    inicioMin: 1155,
    finMin: 1245,
    colorIndice: 4,
    enChoque: false,
  },
]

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
        {/* TEMPORAL: se reemplaza en la tarea 12 */}
        <WeeklyGrid
          bloques={bloquesPrueba}
          rangoMin={525}
          rangoMax={1245}
        />
      </main>
    </div>
  )
}

export default App
