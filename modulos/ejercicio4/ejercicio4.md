Datos de entrada
Arreglo de objetos con:

id → number positivo

nombre → string no vacío

tipo → string

prioridad → number 1–5

estado → boolean

requisitos → array de booleanos

Validaciones: tipos correctos, rangos válidos, campos no vacíos.

Riesgos: prioridad fuera de rango, requisitos incompletos, datos mal tipados.

Captura: con prompt-sync en app.js.

Proceso
Validación inicial: tipos y rangos.

Análisis lógico: requisitos deben estar todos en true.

Procesamiento asincrónico:

Callback → validación de requisitos.

Promesa → procesamiento según prioridad.

Async/Await → flujo principal con try/catch.

Mutabilidad: no se altera el arreglo original, se crean copias.

Operadores: ===, >=, <=, every.

Manejo de errores
Escenarios: datos inválidos, requisitos incompletos, prioridad fuera de rango.

Mensajes: claros y específicos (ej. “Solicitud 2 rechazada: requisitos incompletos”).

Garantía: ningún error bloquea el sistema.

Datos de salida
Por solicitud: id, estado (Aprobada/Rechazada), motivo.

Mensajes: validación, atención, resultado.

Validación: cada solicitud produce salida controlada.

Evaluación
Pruebas válidas:

Solicitud con requisitos completos y prioridad 4 → Aprobada (Alta).

Solicitud con requisitos completos y prioridad 2 → Aprobada (Media).

Pruebas inválidas:

Prioridad 6, requisitos incompletos, nombre vacío.

Resultados esperados:

Casos válidos → aprobada con mensaje.

Casos inválidos → rechazo con motivo claro.

Mensajes personalizados:

Validación → “Solicitud inválida: <detalle>”

Callback → “No todos los requisitos fueron cumplidos