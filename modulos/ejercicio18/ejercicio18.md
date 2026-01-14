Datos de entrada
Arreglo de objetos con:

id → number entero positivo

usuario → string no vacío

tipo → "hardware", "software", "red"

prioridad → number entero 1–5

estado → string inicial "pendiente"

Validaciones: tipos correctos, rangos válidos, estado inicial coherente.

Riesgos: usuario vacío, tipo no permitido, prioridad fuera de rango, estado distinto de "pendiente".

Proceso
Validación inicial: separación en válidas e inválidas sin mutar el original.

Clasificación:

Alta → prioridad 4–5

Media → prioridad 2–3

Baja → prioridad 1

Control de flujo:

Nuevos estados asignados: "en_proceso" por defecto, "escalado" si prioridad alta.

Asincronía:

Callback: simulación de envío inicial.

Promesa: verificación externa.

Async/Await: resolución final con reglas de consistencia.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Operadores modernos: uso de spread, map, filter para mantener inmutabilidad.

Manejo de errores
Escenarios contemplados: datos inválidos, prioridad insuficiente, problema crítico mal clasificado.

Mensajes: claros y específicos (ej. “Solicitud de hardware con prioridad baja rechazada”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Arreglo original: mostrado sin modificaciones.

Arreglo procesado: con clasificación por prioridad y nuevos estados asignados.

Mensajes claros:

Solicitudes procesadas correctamente.

Solicitudes rechazadas con motivo del fallo.

Resumen general:

Total recibidas

Total válidas

Total inválidas

Total procesadas

Confirmación: mensaje de finalización del proceso sin bloqueos.