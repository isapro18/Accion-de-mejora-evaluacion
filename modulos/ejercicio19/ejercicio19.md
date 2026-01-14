Datos de entrada
Arreglo de objetos con:

id → number entero positivo

nombre → string no vacío

tipo → string no vacío

prioridad → number entero 1–5

estado → boolean

requisitos → array de booleanos

Validaciones: tipos correctos, rangos válidos, requisitos como booleanos.

Riesgos: id inválido, nombre vacío, prioridad fuera de rango, estado incorrecto, requisitos mal tipados.

Proceso
Validación inicial: separación en válidas e inválidas sin mutar el original.

Análisis lógico:

Se evalúa porcentaje de requisitos cumplidos.

Se rechaza si prioridad alta con requisitos insuficientes.

Se rechaza si estado inicial es inactivo.

Asincronía:

Callback: validación externa inicial.

Promesa: verificación de requisitos críticos.

Async/Await: resolución final con reglas de consistencia.

Control de flujo: ciclos para recorrer requisitos, condicionales para decisiones.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Manejo de errores
Escenarios: datos inválidos, requisitos insuficientes, estado bloqueado.

Mensajes: claros y específicos (ej. “Resolución final: requisitos insuficientes para prioridad máxima”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Solicitudes inválidas: listado con motivo.

Solicitudes procesadas: ID, nombre, tipo, prioridad, estado final, motivo, pasos y errores.

Resumen general: total recibidas, aprobadas, rechazadas, errores controlados.

Confirmación: mensaje de finalización del proceso sin bloqueos.