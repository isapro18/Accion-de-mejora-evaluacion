Datos de entrada
Arreglo de objetos ingresado por el usuario en terminal con prompt.

Cada objeto contiene:

id → number entero positivo

cliente → string no vacío

tipo → "deposito", "retiro", "transferencia"

monto → number > 0

autorizado → boolean

Validaciones: tipos correctos, rangos válidos, autorización obligatoria.

Riesgos: monto inválido, tipo incorrecto, falta de autorización.

Proceso
Carga asíncrona: promesa que simula obtención de datos, consumida con async/await.

Validación: callback para verificar estructura y reglas.

Control de flujo: condicionales determinan si se procesa o se rechaza.

Recorrido: ciclo for...of para analizar todas las transacciones ingresadas.

Clasificación: separación en válidas e inválidas.

Cálculos:

Total en depósitos

Total en retiros

Total en transferencias

Mutabilidad: se crean copias, no se altera el arreglo original.

Operadores: ===, >, includes.

Manejo de errores
Escenarios contemplados:

Datos inválidos (ej. monto ≤ 0, tipo incorrecto).

Transacción no autorizada.

Falta de campos obligatorios.

Mensajes: claros y específicos (ej. “Transacción inválida: monto debe ser > 0”).

Garantía: ningún error bloquea el sistema; todo el flujo está protegido con try/catch.

Datos de salida
Resumen general:

Total procesadas

Total válidas

Total rechazadas

Listado de inválidas: con motivo del rechazo.

Totales por tipo: depósitos, retiros, transferencias.

Mensajes claros para validación, fallos y éxitos.