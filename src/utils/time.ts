import type { Sesion } from '../types'

export function esHoraValida(hora: string): boolean {
  const coincidencia = /^(\d{2}):(\d{2})$/.exec(hora)

  if (!coincidencia) {
    return false
  }

  const horas = Number(coincidencia[1])
  const minutos = Number(coincidencia[2])

  return horas <= 23 && minutos <= 59
}

export function horaAMinutos(hora: string): number {
  if (!esHoraValida(hora)) {
    throw new Error(`Hora inválida: "${hora}". Se esperaba el formato HH:MM entre 00:00 y 23:59.`)
  }

  const [horas, minutos] = hora.split(':').map(Number)
  return horas * 60 + minutos
}

export function minutosAHora(min: number): string {
  if (!Number.isInteger(min) || min < 0 || min > 1439) {
    throw new Error(`Minutos inválidos: "${min}". Se esperaba un entero entre 0 y 1439.`)
  }

  const horas = Math.floor(min / 60)
  const minutos = min % 60

  return `${String(horas).padStart(2, '0')}:${String(minutos).padStart(2, '0')}`
}

export function rangoHorario(
  sesiones: Sesion[],
): { min: number; max: number } | null {
  if (sesiones.length === 0) {
    return null
  }

  let min = Infinity
  let max = -Infinity

  for (const sesion of sesiones) {
    min = Math.min(min, horaAMinutos(sesion.inicio))
    max = Math.max(max, horaAMinutos(sesion.fin))
  }

  return { min, max }
}
