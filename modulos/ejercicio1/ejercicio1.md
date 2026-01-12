Datos de entrada
Estructura: arreglo de objetos con:

id → number entero positivo

area → string (infraestructura, desarrollo, administración)

nivelUrgencia → number entre 1 y 5

descripcion → string no vacío

reportadoPorSistema → boolean

intentosPrevios → number ≥ 0

Validaciones: tipos correctos, rangos válidos, normalización de strings.

Riesgos: valores nulos, tipos incorrectos, área no soportada, intentos excesivos.

Captura: con prompt-sync en app.js.

Proceso
Variables:

sValida → copia normalizada de la solicitud.

salida → resultado por solicitud (estado, vía, mensajes, errores).

resultados → arreglo final.

Condicionales:

Área soportada.

Auto-resolución si reportadoPorSistema && nivelUrgencia <= 2.

Urgencia >3 → atendida; ≤3 → en espera.

Intentos >5 → rechazo automático.

Ciclos: for...of para recorrer solicitudes.

Mutabilidad: no se altera el arreglo original, se crean copias.

Funciones:

Callback → auto-resolución.

Promesa → decisión de cola o atención.

Async/Await → flujo principal con try/catch.

Flujo: validar → área → auto-resolver → decidir → resultado.

Manejo de errores
Escenarios: datos inválidos, área no soportada, fallo en auto-resolución, rechazo por intentos.

Mensajes: claros y específicos (ej. “Área no soportada: marketing”).

Garantía: ningún error bloquea el sistema, todos se capturan con try/catch.

Datos de salida
Por solicitud: id, estado (Atendida/En espera/Rechazada), vía, mensajes, errores.

Validación: cada solicitud produce salida controlada.

Evaluación
Pruebas válidas:

Infraestructura con urgencia 2 y reportadoPorSistema → Atendida automática.

Desarrollo con urgencia 4 → Atendida prioritaria.

Administración con urgencia 3 → En espera.

Pruebas inválidas:

id negativo, área no soportada, urgencia fuera de rango, intentos >5.

Resultados esperados:

Casos válidos → atendida/en espera según reglas.

Casos inválidos → rechazo con motivo claro.

Mensajes personalizados:

Validación → “Validación: <detalle>”

Auto-resolución → “Auto-resolución: fallo controlado”

Decisión → “Rechazo automático: demasiados intentos previos”

Área → “Área no soportada: <area>”