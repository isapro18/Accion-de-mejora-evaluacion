// ejercicio8.js
// Sistema de Análisis y Control de Inventario por Lotes
// Valido datos, proceso movimientos de inventario y simulo validaciones externas con callback, promesa y async/await.
// Mantengo inmutabilidad y manejo de errores controlado.

// -----------------------------
// 1) Validación de datos de entrada
// -----------------------------

export function validarMovimiento(mov) {
  // <--- Verifico que el movimiento exista y sea un objeto
  if (!mov || typeof mov !== "object") {
    throw new Error("Movimiento inválido: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { idProducto, nombreProducto, tipoMovimiento, cantidad, lote, activo } = mov;

  // <--- Valido idProducto: entero positivo
  if (typeof idProducto !== "number" || !Number.isInteger(idProducto) || idProducto <= 0) {
    throw new Error(`Movimiento inválido: idProducto incorrecto (${idProducto})`);
  }

  // <--- Valido nombreProducto: string no vacío
  if (typeof nombreProducto !== "string" || nombreProducto.trim().length === 0) {
    throw new Error("Movimiento inválido: nombreProducto vacío");
  }

  // <--- Valido tipoMovimiento: debe ser "entrada" o "salida"
  if (tipoMovimiento !== "entrada" && tipoMovimiento !== "salida") {
    throw new Error(`Movimiento inválido: tipoMovimiento no permitido (${tipoMovimiento})`);
  }

  // <--- Valido cantidad: número > 0
  if (typeof cantidad !== "number" || Number.isNaN(cantidad) || cantidad <= 0) {
    throw new Error(`Movimiento inválido: cantidad debe ser > 0 (recibido: ${cantidad})`);
  }

  // <--- Valido lote: string no vacío
  if (typeof lote !== "string" || lote.trim().length === 0) {
    throw new Error("Movimiento inválido: lote vacío");
  }

  // <--- Valido activo: boolean
  if (typeof activo !== "boolean") {
    throw new Error("Movimiento inválido: activo debe ser boolean");
  }

  // <--- Retorno copia normalizada (no muta el original)
  return {
    idProducto,
    nombreProducto: nombreProducto.trim(),
    tipoMovimiento,
    cantidad,
    lote: lote.trim(),
    activo,
  };
}

// -----------------------------
// 2) Validación externa del lote (callback)
// -----------------------------

function validarLoteCallback(mov, callback) {
  setTimeout(() => {
    try {
      // <--- Regla: lote debe empezar con "L" para ser válido
      if (!mov.lote.startsWith("L")) {
        return callback(new Error("Validación externa: lote inválido"), null);
      }
      return callback(null, { ok: true, detalle: "Lote validado por callback" });
    } catch (err) {
      return callback(err, null);
    }
  }, 200); // <--- 200ms de espera simulada
}

// -----------------------------
// 3) Validación externa del lote (promesa)
// -----------------------------

function validarLotePromesa(mov) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        // <--- Regla: lote no debe contener espacios
        if (mov.lote.includes(" ")) {
          return reject(new Error("Validación externa: lote contiene espacios"));
        }
        return resolve({ ok: true, detalle: "Lote validado por promesa" });
      } catch (err) {
        return reject(err);
      }
    }, 300); // <--- 300ms de espera simulada
  });
}

// -----------------------------
// 4) Validación externa del lote (async/await)
// -----------------------------

async function validarLoteAsync(mov) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // <--- Regla: lote debe tener al menos 3 caracteres
      if (mov.lote.length < 3) {
        return reject(new Error("Validación externa: lote demasiado corto"));
      }
      return resolve({ ok: true, detalle: "Lote validado por async/await" });
    }, 250); // <--- 250ms de espera simulada
  });
}

// -----------------------------
// 5) Flujo principal con async/await
// -----------------------------

export async function procesarInventario(movimientos) {
  // <--- Map para inventario final (idProducto -> cantidad)
  let inventario = new Map();
  // <--- Listas de salida
  const rechazados = [];
  const mensajes = [];

  for (const mov of movimientos) {
    try {
      // <--- Valido y normalizo movimiento
      const mValido = validarMovimiento(mov);
      mensajes.push(`Movimiento ${mValido.idProducto}: validación inicial correcta`);

      // <--- Si producto está inactivo, rechazo
      if (!mValido.activo) {
        rechazados.push({ idProducto: mValido.idProducto, motivo: "Producto inactivo" });
        continue;
      }

      // <--- Validación externa con callback
      const lote1 = await new Promise((resolve) => {
        validarLoteCallback(mValido, (err, info) => {
          if (err) {
            rechazados.push({ idProducto: mValido.idProducto, motivo: err.message });
            return resolve({ ok: false });
          }
          mensajes.push(info.detalle);
          return resolve(info);
        });
      });
      if (!lote1.ok) continue;

      // <--- Validación externa con promesa
      try {
        const lote2 = await validarLotePromesa(mValido);
        mensajes.push(lote2.detalle);
      } catch (err) {
        rechazados.push({ idProducto: mValido.idProducto, motivo: err.message });
        continue;
      }

      // <--- Validación externa con async/await
      try {
        const lote3 = await validarLoteAsync(mValido);
        mensajes.push(lote3.detalle);
      } catch (err) {
        rechazados.push({ idProducto: mValido.idProducto, motivo: err.message });
        continue;
      }

      // <--- Actualizo inventario (inmutable por copia del Map)
      const actual = inventario.get(mValido.idProducto) ?? 0;
      const nuevo = mValido.tipoMovimiento === "entrada" ? actual + mValido.cantidad : actual - mValido.cantidad;
      inventario = new Map(inventario);
      inventario.set(mValido.idProducto, nuevo);

      // <--- Alerta si inventario queda negativo
      if (nuevo < 0) {
        mensajes.push(`ALERTA: Producto ${mValido.idProducto} con inventario negativo (${nuevo})`);
      }
    } catch (err) {
      // <--- Capturo errores de validación inicial
      rechazados.push({ idProducto: mov?.idProducto ?? null, motivo: err.message });
    }
  }

  // <--- Construyo salida final
  const estadoFinal = Array.from(inventario.entries()).map(([idProducto, cantidad]) => ({
    idProducto,
    cantidad,
  }));

  return { estadoFinal, rechazados, mensajes };
}
