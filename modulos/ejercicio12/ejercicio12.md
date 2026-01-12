Datos de entrada
Arreglo inmutable de objetos con:

id → number entero positivo

usuario → string no vacío

tipo → "hardware", "software", "red"

nivel → number entero 1–5

activo → boolean

Validaciones: tipos correctos, rangos válidos, estado activo obligatorio.

Riesgos: usuario vacío, tipo no permitido, nivel fuera de rango, solicitud inactiva.

Proceso
Validación inicial: separación en válidas e inválidas sin mutar el arreglo original.

Recorrido: ciclo for...of para analizar todas las solicitudes.

Clasificación:

Alta → nivel 4–5

Media → nivel 2–3

Baja → nivel 1

Asincronía:

Callback: registro inicial de solicitud.

Promesa: asignación de agente según prioridad.

Async/Await: resolución final con reglas de consistencia.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Operadores: ===, >=, <=, includes, toLowerCase.

Manejo de errores
Escenarios contemplados: datos inválidos, solicitud inactiva, prioridad baja en espera, error en resolución final.

Mensajes: claros y específicos (ej. “Solicitud inválida: nivel fuera de rango”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Solicitudes válidas: clasificadas por prioridad y con estado final.

Solicitudes inválidas: listado con motivo del rechazo.

Procesadas: ID, usuario, tipo, prioridad, estado, detalle, pasos y errores.

Confirmación: mensaje de finalización del proceso sin bloqueos.