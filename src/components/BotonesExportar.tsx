import { useState } from 'react'
import type { RefObject } from 'react'
import { exportarPDF, exportarPNG } from '../export/exportarHorario'

interface BotonesExportarProps {
  nodoRef: RefObject<HTMLDivElement | null>
  deshabilitado: boolean
}

type Formato = 'png' | 'pdf'

function BotonesExportar({ nodoRef, deshabilitado }: BotonesExportarProps) {
  const [generando, setGenerando] = useState<Formato | null>(null)
  const [hayError, setHayError] = useState(false)

  async function descargar(formato: Formato) {
    setGenerando(formato)
    setHayError(false)

    try {
      const nodo = nodoRef.current
      if (!nodo) {
        throw new Error('No está disponible el horario imprimible')
      }

      const nombreArchivo = `horario-ciencias-politicas.${formato}`
      if (formato === 'png') {
        await exportarPNG(nodo, nombreArchivo)
      } else {
        await exportarPDF(nodo, nombreArchivo)
      }
    } catch {
      setHayError(true)
    } finally {
      setGenerando(null)
    }
  }

  return (
    <div className="export-actions">
      <button
        className="export-actions__button"
        type="button"
        disabled={deshabilitado || generando !== null}
        onClick={() => void descargar('png')}
      >
        {generando === 'png' ? 'Generando...' : 'Descargar PNG'}
      </button>
      <button
        className="export-actions__button"
        type="button"
        disabled={deshabilitado || generando !== null}
        onClick={() => void descargar('pdf')}
      >
        {generando === 'pdf' ? 'Generando...' : 'Descargar PDF'}
      </button>
      {hayError && (
        <span className="export-actions__error" role="alert">
          No se pudo generar el archivo. Intenta de nuevo.
        </span>
      )}
    </div>
  )
}

export default BotonesExportar
