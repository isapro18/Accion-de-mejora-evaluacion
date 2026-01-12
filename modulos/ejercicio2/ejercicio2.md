Datos de entrada
Estructura: arreglo de objetos con:

id → number entero positivo

nombre → string no vacío

rol → string (ej. admin, usuario, invitado)

nivelAccesoSolicitado → number ≥ 1

activo → boolean

intentosPrevios → number ≥ 0

Validaciones: tipos correctos, rangos válidos, normalización de strings.

Riesgos: valores nulos, tipos incorrectos, intentos excesivos.

Captura: con prompt-sync en app.js.

Proceso
Variables:

sValida → copia normalizada de la solicitud.

salida → resultado por solicitud (id, resultado, motivo, errores).

resultados → arreglo final.

resumen → totales al final.

Condicionales:

Usuario debe estar activo.

Intentos ≤ 3.

Validación externa del rol en 3 pasos: callback → promesa → async/await.

Ciclos: for...of para recorrer solicitudes.

Mutabilidad: no se altera el arreglo original, se crean copias.

Funciones:

Callback → simula sistema legado.

Promesa → simula servicio externo con autorización.

Async/Await → simula validación más estricta.

Flujo: validar → reglas de negocio → validaciones externas → resultado → resumen.

Manejo de errores
Escenarios: datos inválidos, rol no reconocido, rol no autorizado, rol insuficiente.

Mensajes: claros y específicos (ej. “id inválido, se esperaba entero positivo”).

Garantía: ningún error bloquea el sistema, todos se capturan con try/catch.

Datos de salida
Por solicitud: id, resultado (APROBADA/RECHAZADA), motivo, errores.

Resumen: total procesadas, aprobadas, rechazadas, errores de datos.

Validación: cada solicitud produce salida controlada.

Evaluación
Pruebas válidas: admin activo con intentos ≤3 → APROBADA.

Pruebas inválidas: id negativo, nombre vacío, rol externo, usuario inactivo, intentos >3.

Resultados esperados:

Casos válidos → acceso concedido.

Casos inválidos → rechazo con motivo claro.

Mensajes personalizados:

Validación → “Error de validación: <detalle>”

Callback → “Rol no reconocido”

Promesa → “Rol no autorizado”

