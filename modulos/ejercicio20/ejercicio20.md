Datos de entrada
Arreglo de objetos con:

id → number entero positivo

tipo → string no vacío (ej. "transferencia", "retiro", "deposito")

valor → number

estado → boolean o string controlado (ej. "activo", "inactivo")

prioridad → number entero 1–5

Validaciones: tipos correctos, rangos válidos, estado coherente.

Riesgos: id inválido, tipo vacío, valor no numérico, prioridad fuera de rango, estado incorrecto.

Proceso
Validación inicial: separación en válidas e inválidas sin mutar el arreglo original.

Análisis lógico:

Estado inactivo → inválida.

Valor ≤ 0 → inválida.

Prioridad alta con valor bajo → inválida.

Asincronía:

Callback: simulación de acción dependiente.

Promesa: simulación de proceso asincrónico.

Async/Await: resolución final con reglas de consistencia.

Control de flujo: ciclos para recorrer solicitudes, condicionales para decisiones.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Manejo de errores
Escenarios contemplados: datos inválidos, valor insuficiente, estado inactivo.

Mensajes: claros y específicos (ej. “Callback: transferencia con valor demasiado bajo”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Solicitudes inválidas: listado con motivo.

Solicitudes procesadas: ID, tipo, valor, prioridad, estado final, motivo, pasos y errores.

Resumen general:

Total recibidas

Total aprobadas

Total rechazadas

Total inválidas

Confirmación: mensaje de finalización del proceso sin bloqueos.