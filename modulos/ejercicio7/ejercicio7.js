// ejercicio7.js
// Sistemas de Gestión y Validación de Transacciones Financieras
// Valido datos, proceso saldos por usuario, detecto patrones de riesgo y simulo validación externa con callback, promesa y async/await.
// Mantengo inmutabilidad de la entrada y manejo de errores controlado en todo el flujo.

// -----------------------------
// 1) Validación y normalización de transacciones
// -----------------------------

export function validarTransaccion(tx) {
  // <--- Verifico que la transacción exista y sea un objeto
  if (!tx || typeof tx !== "object") {
    throw new Error("Transacción inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { idUsuario, tipo, monto, categoria, fecha } = tx;

  // <--- Valido idUsuario: entero positivo
  if (typeof idUsuario !== "number" || !Number.isInteger(idUsuario) || idUsuario <= 0) {
    throw new Error(`Transacción inválida: idUsuario incorrecto (${idUsuario})`);
  }

  // <--- Valido tipo: debe ser "ingreso" o "egreso"
  if (tipo !== "ingreso" && tipo !== "egreso") {
    throw new Error(`Transacción inválida: tipo no permitido (${tipo})`);
  }

  // <--- Valido monto: número > 0
  if (typeof monto !== "number" || Number.isNaN(monto) || monto <= 0) {
    throw new Error(`Transacción inválida: monto debe ser > 0 (recibido: ${monto})`);
  }

  // <--- Valido categoria: string no vacío
  if (typeof categoria !== "string" || categoria.trim().length === 0) {
    throw new Error("Transacción inválida: categoría vacía");
  }

  // <--- Valido fecha: string no vacío (formato libre, no ISO estricto)
  if (typeof fecha !== "string" || fecha.trim().length === 0) {
    throw new Error("Transacción inválida: fecha vacía");
  }

  // <--- Retorno copia normalizada (no muta el original)
  return {
    idUsuario, // <--- Mantengo idUsuario
    tipo, // <--- Mantengo tipo validado
    monto, // <--- Mantengo monto validado
    categoria: categoria.trim().toLowerCase(), // <--- Normalizo categoría
    fecha: fecha.trim(), // <--- Normalizo fecha
  };
}

// -----------------------------
// 2) Validación externa simulada (callback, promesa, async/await)
// -----------------------------

// Callback: verificación básica externa (categorías permitidas)
function validarExternaCallback(tx, callback) {
  // <--- Simulo asincronía con setTimeout
  setTimeout(() => {
    try {
      // <--- Defino categorías permitidas de ejemplo
      const permitidas = ["nomina", "venta", "servicio", "compra", "impuesto", "transferencia"];
      // <--- Si la categoría no está permitida, retorno error controlado
      if (!permitidas.includes(tx.categoria)) {
        return callback(new Error("Validación externa: categoría no permitida"), null);
      }
      // <--- Éxito: categoría válida
      return callback(null, { ok: true, detalle: "Categoría validada externamente" });
    } catch (err) {
      // <--- Error inesperado en callback
      return callback(err, null);
    }
  }, 250); // <--- 250ms de espera simulada
}

// Promesa: verificación de riesgo por monto
function validarExternaPromesa(tx) {
  // <--- Retorno una promesa para simular servicio externo de riesgo
  return new Promise((resolve, reject) => {
    // <--- Tiempo depende del tipo (ingreso más rápido)
    const delay = tx.tipo === "ingreso" ? 300 : 450;

    setTimeout(() => {
      try {
        // <--- Simulo fallo aleatorio leve (8%)
        if (Math.random() < 0.08) {
          return reject(new Error("Validación externa: servicio temporalmente no disponible"));
        }
        // <--- Regla de riesgo: egresos > 20000 requieren revisión
        if (tx.tipo === "egreso" && tx.monto > 20000) {
          return resolve({ ok: false, motivo: "Egreso alto requiere revisión" });
        }
        // <--- Caso normal: validación OK
        return resolve({ ok: true, motivo: "Riesgo aceptable" });
      } catch (err) {
        // <--- Rechazo por error inesperado
        return reject(err);
      }
    }, delay); // <--- Espera simulada
  });
}

// Async/Await: verificación final (patrón de fraude simple)
async function validarExternaAsync(tx) {
  // <--- Uso promesa interna para simular servicio antifraude
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // <--- Regla antifraude: egreso en categoría "transferencia" con monto > 50000 → posible fraude
      if (tx.tipo === "egreso" && tx.categoria === "transferencia" && tx.monto > 50000) {
        return reject(new Error("Antifraude: patrón de transferencia sospechosa"));
      }
      // <--- Éxito: sin patrón sospechoso
      return resolve({ ok: true, detalle: "Antifraude OK" });
    }, 300); // <--- 300ms de espera simulada
  });
}

// -----------------------------
// 3) Procesamiento de saldos y análisis de patrones
// -----------------------------

function actualizarSaldoPorUsuario(saldos, tx) {
  // <--- Creo copia inmutable del mapa de saldos
  const nuevo = new Map(saldos); // <--- Copio el Map para no mutar el original
  // <--- Obtengo saldo actual del usuario (si no existe, 0)
  const actual = nuevo.get(tx.idUsuario) ?? 0;
  // <--- Calculo nuevo saldo según tipo
  const nuevoSaldo = tx.tipo === "ingreso" ? actual + tx.monto : actual - tx.monto;
  // <--- Actualizo en la copia
  nuevo.set(tx.idUsuario, nuevoSaldo);
  // <--- Retorno nuevo mapa
  return nuevo;
}

function detectarEgresosConsecutivos(historialPorUsuario, tx) {
  // <--- Obtengo historial actual del usuario (array de tipos)
  const historial = historialPorUsuario.get(tx.idUsuario) ?? [];
  // <--- Creo nuevo historial inmutable agregando el tipo actual
  const nuevoHistorial = [...historial, tx.tipo];
  // <--- Actualizo el mapa con la copia
  const nuevoMapa = new Map(historialPorUsuario);
  nuevoMapa.set(tx.idUsuario, nuevoHistorial);
  // <--- Detecto si hay 3 egresos consecutivos al final
  const len = nuevoHistorial.length;
  const consecutivos =
    len >= 3 &&
    nuevoHistorial[len - 1] === "egreso" &&
    nuevoHistorial[len - 2] === "egreso" &&
    nuevoHistorial[len - 3] === "egreso";
  // <--- Retorno estructura con mapa actualizado y flag
  return { mapa: nuevoMapa, hayRiesgo: consecutivos };
}

// -----------------------------
// 4) Flujo principal con async/await
// -----------------------------

export async function procesarTransacciones(transacciones) {
  // <--- Mapas para saldos y historial (inmutables por copia en cada actualización)
  let saldos = new Map(); // <--- idUsuario -> saldo
  let historial = new Map(); // <--- idUsuario -> [tipos]
  // <--- Listas de salida y control
  const invalidas = []; // <--- Transacciones inválidas (errores de datos)
  const mensajes = []; // <--- Mensajes informativos y de riesgo
  const errores = []; // <--- Errores controlados de procesos externos

  // <--- Proceso secuencial para trazabilidad
  for (const tx of transacciones) {
    try {
      // <--- Valido y normalizo la transacción (puede lanzar error)
      const tValida = validarTransaccion(tx);

      // <--- Validación externa con callback (envoltura en promesa para await)
      const externa1 = await new Promise((resolve) => {
        validarExternaCallback(tValida, (err, info) => {
          // <--- Si hay error, registro y resuelvo indicador negativo
          if (err) {
            errores.push(`TX ${tValida.idUsuario}: ${err.message}`);
            return resolve({ ok: false, detalle: "Categoría no permitida" });
          }
          // <--- Registro detalle y resuelvo info
          mensajes.push(`TX ${tValida.idUsuario}: ${info.detalle}`);
          return resolve(info);
        });
      });

      // <--- Si falla la validación externa básica, marco como inválida y continúo
      if (!externa1.ok) {
        invalidas.push({ idUsuario: tValida.idUsuario, motivo: externa1.detalle });
        continue; // <--- Paso a la siguiente transacción
      }

      // <--- Validación externa con promesa (riesgo por monto)
      let externa2;
      try {
        externa2 = await validarExternaPromesa(tValida);
      } catch (err) {
        // <--- Registro error y marco en revisión (no invalido datos)
        errores.push(`TX ${tValida.idUsuario}: ${err.message}`);
        externa2 = { ok: false, motivo: "Fallo externo: revisión requerida" };
      }

      // <--- Si la promesa indica revisión, agrego mensaje y continúo el procesamiento
      if (!externa2.ok) {
        mensajes.push(`TX ${tValida.idUsuario}: ${externa2.motivo}`);
      }

      // <--- Validación externa final con async/await (antifraude)
      try {
        const antifraude = await validarExternaAsync(tValida);
        mensajes.push(`TX ${tValida.idUsuario}: ${antifraude.detalle}`);
      } catch (err) {
        // <--- Registro error antifraude y marco mensaje de riesgo
        errores.push(`TX ${tValida.idUsuario}: ${err.message}`);
        mensajes.push(`TX ${tValida.idUsuario}: En revisión por antifraude`);
      }

      // <--- Actualizo saldo por usuario (inmutable por copia del Map)
      saldos = actualizarSaldoPorUsuario(saldos, tValida);

      // <--- Actualizo historial y detecto egresos consecutivos
      const { mapa, hayRiesgo } = detectarEgresosConsecutivos(historial, tValida);
      historial = mapa; // <--- Reemplazo por la copia actualizada

      // <--- Si hay patrón de riesgo, agrego mensaje
      if (hayRiesgo) {
        mensajes.push(`Usuario ${tValida.idUsuario}: 3 egresos consecutivos detectados (riesgo)`);
      }
    } catch (err) {
      // <--- Capturo errores de validación de datos sin bloquear el sistema
      invalidas.push({ idUsuario: tx?.idUsuario ?? null, motivo: err.message });
      errores.push(`TX ${tx?.idUsuario ?? "sin id"}: ${err.message}`);
    }
  }

  // <--- Construyo salida de saldos finales por usuario (array legible)
  const saldosFinales = Array.from(saldos.entries()).map(([idUsuario, saldo]) => ({
    idUsuario, // <--- Identificador del usuario
    saldo, // <--- Saldo final calculado
    negativo: saldo < 0, // <--- Flag para saldo negativo
  }));

  // <--- Mensajes informativos por saldo negativo
  saldosFinales
    .filter((u) => u.negativo)
    .forEach((u) => mensajes.push(`Usuario ${u.idUsuario}: saldo negativo (${u.saldo})`));

  // <--- Retorno estructura completa para impresión en app.js
  return { saldosFinales, invalidas, mensajes, errores };
}
