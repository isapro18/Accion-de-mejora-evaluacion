Datos de entrada
Arreglo de objetos con:

idProducto → number entero positivo

nombreProducto → string no vacío

tipoMovimiento → "entrada" o "salida"

cantidad → number > 0

lote → string no vacío

activo → boolean

Validaciones: tipos correctos, rangos válidos, coherencia de movimiento.

Riesgos: productos inactivos, lote inválido, cantidad ≤ 0.

Proceso
Validación inicial: tipos y coherencia de datos.

Recorrido: ciclo for...of para procesar cada movimiento.

Inventario: Map inmutable actualizado por copia en cada operación.

Asincronía:

Callback: validación de lote (prefijo “L”).

Promesa: validación de lote (sin espacios).

Async/Await: validación de lote (mínimo 3 caracteres).

Mutabilidad: no se altera el arreglo original, se crean copias.

Operadores: ===, >, startsWith, includes.

Manejo de errores
Escenarios: datos inválidos, producto inactivo, lote incorrecto.

Mensajes: claros y específicos (ej. “Movimiento inválido: lote demasiado corto”).

Garantía: ningún error bloquea el sistema.

Datos de salida
Estado final del inventario por producto.

Movimientos rechazados con motivo.

Mensajes informativos de validaciones y alertas.

Alertas cuando un producto queda con inventario negativo.