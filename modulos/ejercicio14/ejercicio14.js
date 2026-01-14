// ejercicio14.js
// Sistema de Análisis y Validación de Transacciones Bancarias
// Objetivo: cargar (simulado), validar, clasificar y calcular totales sin bloquear el flujo.
// Enfoque: inmutabilidad, funciones con parámetros, callback para validación, promesa para carga y async/await en el orquestador.

// -----------------------------
// 1) Carga asíncrona de transacciones (promesa)
// -----------------------------

export function cargarTransaccionesDesdeEntrada(transacciones) {
  // <--- Recibo un arreglo (inmutable) construido en app.js con prompt
  // <--- Retorno una promesa para simular obtención externa
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        // <--- No muta: simplemente resuelve con una copia superficial
        const copia = [...transacciones];
        resolve(copia);
      } catch (err) {
        reject(new Error("Error al cargar transacciones desde la fuente externa simulada"));
      }
    }, 400); // <--- 400ms de espera simulada
  });
}

// -----------------------------
// 2) Validación de datos (callback)
// -----------------------------

export function validarTransaccion14(tx, callback) {
  // <--- Uso callback para cumplir el requisito de al menos un proceso con callback
  setTimeout(() => {
    try {
      // <--- Verifico estructura y tipos
      if (typeof tx.id !== "number" || !Number.isInteger(tx.id) || tx.id <= 0) {
        return callback(new Error("ID inválido: debe ser entero positivo"), null);
      }
      if (typeof tx.cliente !== "string" || tx.cliente.trim().length === 0) {
        return callback(new Error("Cliente inválido: cadena vacía"), null);
      }
      if (!["deposito", "retiro", "transferencia"].includes(String(tx.tipo).toLowerCase())) {
        return callback(new Error("Tipo inválido: debe ser 'deposito', 'retiro' o 'transferencia'"), null);
      }
      if (typeof tx.monto !== "number" || Number.isNaN(tx.monto) || tx.monto <= 0) {
        return callback(new Error("Monto inválido: debe ser numérico y mayor a 0"), null);
      }
      if (typeof tx.autorizado !== "boolean" || !tx.autorizado) {
        return callback(new Error("Transacción no autorizada"), null);
      }

      // <--- Si todo es correcto, retorno copia normalizada (no muta el original)
      return callback(null, {
        id: tx.id,
        cliente: tx.cliente.trim(),
        tipo: String(tx.tipo).toLowerCase(),
        monto: tx.monto,
        autorizado: tx.autorizado,
      });
    } catch (err) {
      return callback(err, null);
    }
  }, 200); // <--- 200ms de espera simulada
}

// -----------------------------
// 3) Orquestador principal (async/await + try/catch)
// -----------------------------

export async function procesarTransaccionesBancariasV2(transaccionesEntrada) {
  // <--- Estructuras de salida (inmutables por construcción)
  const validas = [];
  const invalidas = [];
  const totales = { depositos: 0, retiros: 0, transferencias: 0 };

  try {
    // <--- Carga asíncrona simulada (promesa) consumida con async/await
    const transacciones = await cargarTransaccionesDesdeEntrada(transaccionesEntrada);

    // <--- Recorrido con ciclo para trazabilidad
    for (const tx of transacciones) {
      // <--- Envoltorio de callback en promesa para usar await
      const validacion = await new Promise((resolve) => {
        validarTransaccion14(tx, (err, val) => {
          if (err) {
            invalidas.push({ id: tx?.id ?? null, motivo: err.message });
            return resolve(null);
          }
          return resolve(val);
        });
      });

      // <--- Si validación fue correcta, acumulo y calculo totales
      if (validacion) {
        validas.push(validacion);
        if (validacion.tipo === "deposito") {
          totales.depositos += validacion.monto;
        } else if (validacion.tipo === "retiro") {
          totales.retiros += validacion.monto;
        } else if (validacion.tipo === "transferencia") {
          totales.transferencias += validacion.monto;
        }
      }
    }
  } catch (err) {
    // <--- Error de carga o inesperado: no bloquea, registro mensaje general
    invalidas.push({ id: null, motivo: `Fallo de carga: ${err.message}` });
  }

  // <--- Resumen general (no muta nada)
  const resumen = {
    totalProcesadas: (validas.length + invalidas.length),
    totalValidas: validas.length,
    totalRechazadas: invalidas.length,
  };

  // <--- Retorno estructura final para impresión en app.js
  return { resumen, validas, invalidas, totales };
}
