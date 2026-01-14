Datos de entrada
Arreglo de objetos con:

id → number entero positivo

usuario → string no vacío

area → string no vacío

tipoProblema → string no vacío

prioridad → number entero 1–5

estado → string inicial "pendiente"

Validaciones: tipos correctos, rangos válidos, estado inicial coherente.

Riesgos: usuario vacío, área inválida, prioridad fuera de rango, estado distinto de "pendiente".

Proceso
Validación inicial: separación en válidas e inválidas sin mutar el original.

Recalculo de prioridad: reglas definidas (ej. áreas críticas incrementan prioridad).

Asincronía:

Callback: validación inicial simulada.

Promesa: simulación de atención.

Async/Await: resolución final con reglas de consistencia.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Operadores: ===, >=, <=, includes, toLowerCase.

Manejo de errores
Escenarios: datos inválidos, prioridad insuficiente, problema crítico mal clasificado.

Mensajes: claros y específicos (ej. “Resolución fallida: problema crítico con prioridad insuficiente”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Resumen: total procesadas, exitosas, fallidas.

Procesadas: ID, usuario, área, prioridad, estado final, detalle, pasos y errores.

Inválidas: listado con motivo.

Confirmación: mensaje de finalización del proceso sin bloqueos.