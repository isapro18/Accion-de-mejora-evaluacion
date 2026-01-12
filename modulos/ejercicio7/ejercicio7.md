Datos de entrada
Arreglo de objetos con:

idUsuario → number entero positivo

tipo → "ingreso" o "egreso"

monto → number > 0

categoria → string no vacío

fecha → string

Validaciones: tipos correctos, rangos válidos, categorías permitidas.

Riesgos: egresos altos, patrones de transferencia sospechosa, múltiples egresos consecutivos.

Proceso
Validación inicial: tipos y reglas mínimas.

Saldos por usuario: Map inmutable por copia en cada actualización.

Patrones: saldo negativo, 3 egresos consecutivos, categorías no permitidas.

Asincronía:

Callback: categoría permitida.

Promesa: riesgo por monto y fallos simulados.

Async/Await: antifraude (transferencias sospechosas).

Mutabilidad: no se altera el arreglo original; se usan copias (Map, spread).

Operadores: ===, >, includes, Array.from.

Manejo de errores
Escenarios: datos inválidos, fallos externos, revisión requerida.

Mensajes: claros y específicos (ej. “Egreso alto requiere revisión”).

Garantía: ningún error bloquea el sistema.

Datos de salida
Saldos finales por usuario con indicador de negativo.

Transacciones inválidas con motivo.

Mensajes informativos de riesgo y validaciones.

Errores controlados de procesos externos.