Datos de entrada
Arreglo inmutable de objetos con:

id → number entero positivo

usuario → string no vacío

tipo → "hardware", "software", "red"

prioridad → number entero 1–5

descripcion → string ≥ 10 caracteres

activo → boolean

Validaciones: tipos correctos, rangos válidos, normalización de strings.

Riesgos: usuario inactivo, prioridad fuera de rango, descripción corta, tipo no permitido.

Proceso
Validación inicial: separación en válidas e inválidas sin mutar el original.

Clasificación: Alta (4–5), Media (2–3), Baja (1).

Asincronía:

Callback: diagnóstico inicial por tipo.

Promesa: asignación de técnico según prioridad.

Async/Await: resolución final con reglas de consistencia.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Operadores: ===, >=, <=, includes, toLowerCase.

Manejo de errores
Escenarios: datos inválidos, usuario inactivo, espera por prioridad baja, inconsistencia crítica.

Mensajes: claros y específicos (ej. “Usuario inactivo: no se puede procesar”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Resumen: total recibidas, válidas, inválidas.

Procesadas: ID, tipo, prioridad, estado final, detalle, pasos y errores.

Inválidas: listado con motivo.

Mensajes claros para validación, fallos y éxitos.