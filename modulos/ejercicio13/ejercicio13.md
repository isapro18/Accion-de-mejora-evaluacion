Datos de entrada
Arreglo inmutable de objetos con:

id → number entero positivo

usuario → string no vacío

tipo → "hardware", "software", "red"

prioridad → number entero 1–5

descripcion → string ≥ 10 caracteres

activo → boolean

Validaciones: tipos correctos, rangos válidos, normalización de strings, estado activo.

Riesgos: usuario vacío, tipo no permitido, prioridad fuera de rango, descripción corta, solicitud inactiva.

Proceso
Validación inicial: separación en válidas e inválidas sin mutar el original.

Clasificación: Alta (4–5), Media (2–3), Baja (1).

Asincronía:

Callback: diagnóstico inicial por tipo.

Promesa: asignación de agente según prioridad.

Async/Await: resolución final con reglas de consistencia.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Operadores: ===, >=, <=, includes, toLowerCase.

Manejo de errores
Escenarios: datos inválidos, solicitud inactiva, espera por prioridad baja, inconsistencia crítica.

Mensajes: claros y específicos (ej. “Solicitud inválida: prioridad fuera de rango”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Resumen: total recibidas, válidas, inválidas.

Procesadas: ID, tipo, prioridad, estado final, detalle, pasos y errores.

Inválidas: listado con motivo.

Confirmación: mensaje de finalización del proceso sin bloqueos.