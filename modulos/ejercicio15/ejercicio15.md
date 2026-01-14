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
Validación inicial: separación en válidas e inválidas sin mutar el original.

Clasificación: Alta (4–5), Media (2–3), Baja (1).

Asincronía:

Callback: registro inicial de solicitud.

Promesa: verificación de prioridad.

Async/Await: resolución final con reglas de consistencia.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Operadores: ===, >=, <=, includes, toLowerCase.

Manejo de errores
Escenarios: datos inválidos, solicitud inactiva, espera por prioridad baja, inconsistencia en red.

Mensajes: claros y específicos (ej. “Solicitud inválida: nivel fuera de rango”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Resumen: total recibidas, válidas, inválidas.

Procesadas: ID, usuario, tipo, prioridad, estado final, detalle, pasos y errores.

Rechazadas: listado con motivo.

Confirmación: mensaje de finalización del proceso sin bloqueos.