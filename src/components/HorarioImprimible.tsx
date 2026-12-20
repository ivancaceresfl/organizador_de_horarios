import type { RefObject } from 'react'
import WeeklyGrid, { type BloqueGrilla } from './WeeklyGrid'

interface HorarioImprimibleProps {
  bloques: BloqueGrilla[]
  rangoMin: number | null
  rangoMax: number | null
  ref: RefObject<HTMLDivElement | null>
}

function HorarioImprimible({
  bloques,
  rangoMin,
  rangoMax,
  ref,
}: HorarioImprimibleProps) {
  return (
    <div
      className="printable-schedule"
      ref={ref}
      aria-hidden="true"
    >
      <header className="printable-schedule__header">
        <h2>Mi horario · Ciencias Políticas UMSS</h2>
        <p>Generado el {new Date().toLocaleDateString('es-BO')}</p>
      </header>
      <WeeklyGrid
        bloques={bloques}
        rangoMin={rangoMin}
        rangoMax={rangoMax}
      />
      <footer className="printable-schedule__footer">
        Horario de referencia. Verifica los datos con la facultad.
      </footer>
    </div>
  )
}

export default HorarioImprimible
