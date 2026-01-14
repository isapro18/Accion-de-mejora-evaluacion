Datos de entrada
Arreglo de objetos con:

id → number entero positivo

valor → number

estado → string

indicador → boolean

Validaciones: tipos correctos, valores numéricos válidos, estados coherentes.

Riesgos: valor no numérico, estado desconocido, indicador incorrecto.

Proceso
Validación inicial: separación en válidas e inválidas sin mutar el original.

Condicionales compuestos: decisiones basadas en valor e indicador.

Promesa externa: simulación de validación asíncrona.

Decisiones: aprobar, rechazar o error controlado.

Mutabilidad: se crean copias y estructuras nuevas; no se altera el arreglo original.

Operadores: ===, >, <=.

Manejo de errores
Escenarios: datos inválidos, estado bloqueado, valor insuficiente.

Mensajes: claros y específicos (ej. “Error externo: Estado bloqueado detectado”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Resumen individual: ID, estado final, motivo.

Resumen general: total procesadas, aprobadas, rechazadas, errores controlados.

Confirmación: mensajes claros y personalizados, sin trazas técnicas.