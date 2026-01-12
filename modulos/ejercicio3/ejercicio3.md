Datos de entrada
Arreglo de objetos con:

id → number positivo

usuario → string no vacío

tipo → "software" o "hardware"

prioridad → number 1–5

descripcion → string no vacío

estado → "pendiente"

Validaciones: tipos correctos, rangos válidos, campos no vacíos.

Riesgos: prioridad fuera de rango, tipo inválido, campos vacíos, arreglo vacío.

Captura: con prompt-sync en app.js.

Proceso
Variables:

sValida → copia validada.

resultados → arreglo final.

Clasificación:

Alta (4–5), Media (2–3), Baja (1).

Asincronía:

Callback: validación externa del tipo.

Promesa: atención según prioridad.

Async/Await: flujo principal con try/catch.

Mutabilidad: no se altera el arreglo original, se crean copias.

Operadores: ===, >=, <=, spread y destructuración.

Manejo de errores
Escenarios: datos inválidos, prioridad fuera de rango, tipo no reconocido.

Mensajes: claros y específicos (ej. “Solicitud 3 rechazada: prioridad fuera de rango”).

Garantía: ningún error bloquea el sistema.

Datos de salida
Por solicitud: id, estado (Atendida/Rechazada), motivo.

Mensajes: inicio de validación, inicio de atención, resultado.

Validación: cada solicitud produce salida controlada.

Evaluación
Pruebas válidas:

Software con prioridad 3 → Atendida (Media).

Hardware con prioridad 5 → Atendida (Alta).

Pruebas inválidas:

Prioridad 6, tipo “red”, usuario vacío.

Resultados esperados:

Casos válidos → atendida con mensaje.

Casos inválidos → rechazo con motivo claro.

Mensajes personalizados:

Validación → “Solicitud inválida: <detalle>”

Callback → “Tipo de solicitud no reconocido”

Promesa → “Prioridad inválida en promesa”