# Plan de construccion del organizador de horarios

## 1. Instalar Vitest
- **Objetivo:** Preparar el entorno de pruebas unitarias antes de crear utilidades y pruebas.
- **Archivos a crear o tocar:** `package.json`, `package-lock.json` o el lockfile equivalente, y configuración de Vitest si el runner la requiere.
- **Agente responsable:** QA Tester.
- **Criterio de aceptacion:** Vitest queda instalado, un comando de pruebas funciona y el proyecto puede ejecutar archivos `*.test.ts` o `*.test.tsx` sin fallos de configuración.

## 2. Verificar el contrato de datos existente
- **Objetivo:** Usar `src/types.ts` como contrato sin redefinirlo y confirmar que incluye materias, grupos con docente y sesiones.
- **Archivos a crear o tocar:** Ninguno si el contrato ya cumple el diseño; no modificar `src/types.ts`.
- **Agente responsable:** Datos y Logica.
- **Criterio de aceptacion:** El agente identifica y documenta los tipos existentes para materia, año, `Grupo` con docente y sesiones, y confirma que las tareas posteriores consumen ese contrato tal como está.

## 3. Crear el archivo JSON de ejemplo
- **Objetivo:** Proporcionar datos iniciales de materias de 4 años, con varios grupos por materia.
- **Archivos a crear o tocar:** `src/data/horarios.json`.
- **Agente responsable:** Datos y Logica.
- **Criterio de aceptacion:** El JSON cumple `src/types.ts`, incluye materias distribuidas en los 5 años, varios grupos por al menos una materia y al menos dos grupos cuyo horario se choque; los docentes quedan representados dentro de `Grupo`.

## 4. Implementar utilidades de horas
- **Objetivo:** Convertir, validar y comparar horas `HH:MM` para uso por la grilla.
- **Archivos a crear o tocar:** `src/utils/time.ts`.
- **Agente responsable:** Datos y Logica.
- **Criterio de aceptacion:** Las funciones puras convierten horas validas a minutos, calculan el rango mínimo y máximo desde las sesiones y rechazan o reportan formatos distintos de `HH:MM`; no depende de React ni del DOM.

## 5. Probar las utilidades de horas
- **Objetivo:** Cubrir formato, rangos y límites de las utilidades de horas.
- **Archivos a crear o tocar:** `src/utils/time.test.ts`.
- **Agente responsable:** QA Tester.
- **Criterio de aceptacion:** Las pruebas cubren horas validas e invalidas, rangos con datos vacíos y extremos calculados desde sesiones reales; Vitest termina sin fallos.

## 6. Implementar la deteccion de choques
- **Objetivo:** Identificar sesiones que se superponen en el mismo dia.
- **Archivos a crear o tocar:** `src/utils/conflicts.ts`.
- **Agente responsable:** Datos y Logica.
- **Criterio de aceptacion:** La función indica choque para sesiones del mismo día que se superponen y no indica choque cuando una termina exactamente al comenzar la otra; cubre datos vacíos y grupos repetidos.

## 7. Probar la deteccion de choques
- **Objetivo:** Verificar choques entre grupos, coincidencias exactas y casos límite.
- **Archivos a crear o tocar:** `src/utils/conflicts.test.ts`.
- **Agente responsable:** QA Tester.
- **Criterio de aceptacion:** Las pruebas cubren superposición parcial y total, días distintos, fin en el inicio exacto, datos vacíos y sesiones repetidas; Vitest termina sin fallos.

## 8. Implementar colores por materia
- **Objetivo:** Asignar una paleta suave estable a cada materia, separada de los colores institucionales.
- **Archivos a crear o tocar:** `src/utils/colors.ts`.
- **Agente responsable:** Datos y Logica.
- **Criterio de aceptacion:** La asignación usa las 8 variables de materia definidas por Frontend, devuelve siempre la misma para el mismo conjunto de datos y no introduce hex ni variables institucionales directamente en la lógica.

## 9. Crear el tema institucional y la paleta de materias
- **Objetivo:** Definir variables CSS institucionales y una paleta fija de 8 colores suaves.
- **Archivos a crear o tocar:** `src/index.css`.
- **Agente responsable:** Frontend.
- **Criterio de aceptacion:** `src/index.css` contiene variables CSS para los colores institucionales que aportará el usuario y 8 variables separadas para materias suaves; mientras falten los hex institucionales no se inventan valores como reemplazo permanente y la interfaz no usa colores escritos a mano.

## 10. Crear la barra lateral por año
- **Objetivo:** Mostrar las materias agrupadas por año y permitir elegir un grupo por materia.
- **Archivos a crear o tocar:** `src/components/YearSidebar.tsx`, `src/App.css` y `src/index.css` solo si requieren ajustes directamente relacionados.
- **Agente responsable:** Frontend.
- **Criterio de aceptacion:** La interfaz muestra los 4 años, permite mezclar materias de cualquier año y elegir o deseleccionar exactamente un grupo por materia; usa datos y callbacks por props sin contener lógica de negocio.

## 11. Crear la grilla semanal
- **Objetivo:** Representar lunes a sábado y mostrar las sesiones seleccionadas.
- **Archivos a crear o tocar:** `src/components/WeeklyGrid.tsx`, `src/App.css` y `src/index.css` solo si requieren ajustes directamente relacionados.
- **Agente responsable:** Frontend.
- **Criterio de aceptacion:** La grilla usa lunes a sábado como sus 6 columnas, recibe sesiones por props tipadas, calcula las filas desde el rango mínimo y máximo entregado por datos y no contiene horas fijas ni lógica de negocio.

## 12. Integrar el estado global en App
- **Objetivo:** Coordinar el grupo elegido por materia, los choques y los datos visibles.
- **Archivos a crear o tocar:** `src/App.tsx`, `src/main.tsx` solo si hace falta integrar estilos o providers.
- **Agente responsable:** Frontend.
- **Criterio de aceptacion:** `App` mantiene como estado un grupo seleccionado por materia, elimina la plantilla inicial, pasa datos por props a la barra lateral y la grilla, permite cambiar de grupo sin conservar elecciones incompatibles y marca choques entre grupos visibles.

## 13. Probar el flujo de selección
- **Objetivo:** Verificar que el usuario elija un grupo por materia y pueda mezclar años.
- **Archivos a crear o tocar:** `src/components/selection.test.tsx` o los archivos de prueba existentes que cubran componentes.
- **Agente responsable:** QA Tester.
- **Criterio de aceptacion:** Las pruebas solo se realizan si el entorno incluye las herramientas necesarias: seleccionan un grupo, impiden conservar dos grupos simultáneamente para la misma materia, permiten combinar materias de distintos años y verifican la actualización de la grilla.

## 14. Revisar la seguridad
- **Objetivo:** Comprobar que el proyecto no exponga secretos ni patrones inseguras antes del despliegue.
- **Archivos a crear o tocar:** Ninguno; entrega un reporte de hallazgos.
- **Agente responsable:** Seguridad.
- **Criterio de aceptacion:** El reporte confirma ausencia de secretos y variables `.env` versionadas, uso seguro de datos renderizados, dependencias relevantes revisadas y `.gitignore` adecuado, o incluye hallazgos clasificados con archivo y correccion.

## 15. Desplegar en Vercel
- **Objetivo:** Dejar la aplicación publicada mediante el flujo normal de Vercel.
- **Archivos a crear o tocar:** Ninguno de producción requerido por esta tarea; puede haber ajustes solo si el usuario decide configurar el proyecto.
- **Agente responsable:** Checklist para el usuario, no un agente.
- **Criterio de aceptacion:** El usuario sube el repositorio a GitHub, importa el proyecto en Vercel, confirma el build y verificaciones de la ruta principal; la URL publicada queda registrada.

# Checklist de despliegue para el usuario
- [ ] Subir el repositorio a GitHub.
- [ ] Importar el repositorio en Vercel.
- [ ] Configurar el framework como Vite y conservar el comando de build definido por el proyecto.
- [ ] Ejecutar el despliegue y confirmar que el build termina sin errores.
- [ ] Abrir la URL publicada y verificar la grilla, la selección de grupos y la responsividad móvil.

# Preguntas pendientes

- ¿El repositorio debe confirmar primero que `src/types.ts` existe? En la revisión actual no apareció en el sistema de archivos.
- ¿Qué hex institucionales proporcionará el usuario para reemplazar o completar las variables de tema en `src/index.css`?
- ¿Qué cuenta o proyecto de Vercel se utilizará y qué dominio o nombre de despliegue debe asignarse?
