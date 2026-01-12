Datos de entrada
Estructura: arreglo de objetos con:

id: number entero positivo

nombre: string no vacío

edad: number entero ≥ 18

rol: string (admin, usuario, invitado)

permisos: array de strings no vacío

estado: string controlado (pendiente, revision, nuevo)

aceptoCondiciones: boolean

Validaciones: tipos correctos, rangos válidos, coherencia rol–permisos.

Riesgos: edad inválida, permisos vacíos, rol no reconocido, no aceptación de condiciones.

Proceso
Validación inicial: tipos y rangos.

Reglas de negocio: coherencia entre rol y permisos; aceptación de condiciones; estado inicial permitido.

Asincronía:

Callback: reglas básicas (rol–permisos).

Promesa: validación externa (edad mínima para admin, fallos simulados).

Async/Await: flujo principal con try/catch.

Mutabilidad: no se altera el arreglo original, se crean copias.

Operadores: ===, >=, <=, every, includes.

Manejo de errores
Escenarios: datos inválidos, reglas no cumplidas, fallo externo.

Mensajes: claros y específicos (ej. “Permisos no corresponden al rol solicitado”).

Garantía: ningún error bloquea el sistema.

Datos de salida
Por solicitud: id, estado (Aprobada/Rechazada/En revisión), motivo, mensajes, errores.

Resumen: total, aprobadas, rechazadas, en revisión.