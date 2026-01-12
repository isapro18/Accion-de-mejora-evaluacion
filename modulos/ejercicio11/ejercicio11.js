// ejercicio11.js
// Sistema de Análisis y Validación de Transacciones Bancarias
// Objetivo: validar, clasificar y calcular totales sobre un arreglo ingresado por prompt.
// Mantengo inmutabilidad: no modifico el arreglo original; trabajo con copias y estructuras nuevas.

// -----------------------------
// 1) Validación de transacción con callback
// -----------------------------

export function validarTransaccion(tx, callback) {
  // <--- Uso callback para simular validación con posible error
  setTimeout(() => {
    try {
      // <--- Verifico estructura y tipos
      if (typeof tx.id !== "number" || tx.id <= 0) {
        return callback(new Error("ID inválido"), null);
      }
      if (typeof tx.cliente !== "string" || tx.cliente.trim().length === 0) {
        return callback(new Error("Cliente inválido"), null);
      }
      if (!["deposito", "retiro", "transferencia"].includes(tx.tipo)) {
        return callback(new Error("Tipo de transacción inválido"), null);
      }
      if (typeof tx.monto !== "number" || tx.monto <= 0) {
        return callback(new Error("Monto inválido"), null);
      }
      if (typeof tx.autorizado !== "boolean" || !tx.autorizado) {
        return callback(new Error("Transacción no autorizada"), null);
      }

      // <--- Si todo es correcto, retorno copia validada
      return callback(null, {
        id: tx.id,
        cliente: tx.cliente.trim(),
        tipo: tx.tipo,
        monto: tx.monto,
        autorizado: tx.autorizado,
      });
    } catch (err) {
      return callback(err, null);
    }
  }, 200); // <--- 200ms de espera simulada
}

// -----------------------------
// 2) Flujo principal con async/await
// -----------------------------

export async function procesarTransaccionesBancarias(transacciones) {
  // <--- Estructuras de salida
  const resultados = {
    validas: [],
    invalidas: [],
    totales: { depositos: 0, retiros: 0, transferencias: 0 },
  };

  try {
    // <--- Recorro cada transacción ingresada por prompt
    for (const tx of transacciones) {
      // <--- Envoltorio de callback en promesa para usar await
      const validacion = await new Promise((resolve) => {
        validarTransaccion(tx, (err, val) => {
          if (err) {
            resultados.invalidas.push({ id: tx.id ?? null, motivo: err.message });
            return resolve(null);
          }
          return resolve(val);
        });
      });

      // <--- Si validación fue correcta, proceso
      if (validacion) {
        resultados.validas.push(validacion);
        if (validacion.tipo === "deposito") {
          resultados.totales.depositos += validacion.monto;
        } else if (validacion.tipo === "retiro") {
          resultados.totales.retiros += validacion.monto;
        } else if (validacion.tipo === "transferencia") {
          resultados.totales.transferencias += validacion.monto;
        }
      }
    }
  } catch (err) {
    console.error("Error general en procesamiento:", err.message);
  }

  // <--- Retorno resultados finales
  return resultados;
}
