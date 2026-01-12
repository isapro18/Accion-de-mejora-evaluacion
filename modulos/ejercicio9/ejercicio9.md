Datos de entrada
Arreglo de objetos con:

id → number entero positivo

cliente → string no vacío

tipoServicio → "mantenimiento", "instalacion", "soporte"

horas → number > 0

pagado → boolean

Validaciones: tipos correctos, rangos válidos, valores permitidos.

Riesgos: horas inválidas, pago pendiente, tipo de servicio no permitido.

Proceso
Validación inicial: tipos y coherencia de datos.

Cálculo de costo: tarifa por hora según tipo de servicio, multiplicada por horas.

Procesamiento asincrónico:

Callback: verificación de pago.

Promesa: autorización de servicio.

Async/Await: confirmación final.

Mutabilidad: no se altera el arreglo original, se crean copias con spread.

Operadores: ===, >, includes.

Manejo de errores
Escenarios: datos inválidos, pago pendiente, exceso de horas, confirmación fallida.

Mensajes: claros y específicos (ej. “Orden inválida: horas debe ser > 0”).

Garantía: ningún error bloquea el sistema, todos se capturan con try/catch.

Datos de salida
Órdenes procesadas correctamente con detalle de cliente, servicio y costo.

Órdenes rechazadas con motivo del error.

Mensajes informativos de validaciones y procesos asincrónicos.