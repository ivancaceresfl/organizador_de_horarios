export type Dia = "lunes" | "martes" | "miercoles" | "jueves" | "viernes" | "sabado";

export interface Sesion {
  dia: Dia;
  inicio: string;   // "07:00"
  fin: string;      // "08:30"
  aula?: string;
}

export interface Grupo {
  id: string;       // "cp101-g1"
  numero: number;
  docente: string;
  sesiones: Sesion[];
}

export interface Materia {
  id: string;       // "cp101"
  nombre: string;
  anio: 1 | 2 | 3 | 4;
  grupos: Grupo[];
}

export interface Horarios {
  carrera: string;
  actualizado: string;   // "2026-12-17"
  materias: Materia[];
}