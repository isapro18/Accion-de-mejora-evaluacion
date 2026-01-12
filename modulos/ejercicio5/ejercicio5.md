Datos de entrada
Arreglo de objetos con:

id → number positivo

tipo → string (ej. debito, credito, consulta)

valor → number ≥ 0

estado → boolean o string controlada (pendiente, activo, inactivo)

prioridad → number 1–5

Validaciones: tipos correctos, rangos válidos, normalización de strings.

Riesgos: estado inválido, prioridad fuera de rango, valor negativo.

Proceso
Validación inicial: tipos y rangos.

Reglas de negocio:

Procesable si estado activo/pendiente y valor > 0 para debito/credito.

Clasificación: Alta (4–5), Media (2–3), Baja (1).

Asincronía:

Callback → auditoría previa (valor alto).

Promesa → aprobación externa (tiempo según prioridad).

Async/Await → flujo principal con try/catch.

Mutabilidad: no se altera el arreglo original, se crean copias.

Operadores: ===, >=, <=, includes.

Manejo de errores
Escenarios: datos inválidos, riesgo alto en baja prioridad, auditoría con observación.

Mensajes: claros y específicos (ej. “Aprobación rechazada: riesgo alto en baja prioridad”).

Garantía: ningún error bloquea el sistema.

Datos de salida
Por solicitud: id, estado (Aprobada/Rechazada/Inválida), motivo, mensajes, errores.

Resumen: total, aprobadas, rechazadas, inválidas.