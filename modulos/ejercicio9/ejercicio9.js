// ejercicio9.js
// Sistema de Gestión y Validación de Órdenes de Servicio
// Valido datos, calculo costos y simulo procesamiento asincrónico con callback, promesa y async/await.
// Mantengo inmutabilidad y manejo de errores controlado.

// -----------------------------
// 1) Validación de datos de entrada
// -----------------------------

export function validarOrden(orden) {
  // <--- Verifico que la orden exista y sea un objeto
  if (!orden || typeof orden !== "object") {
    throw new Error("Orden inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { id, cliente, tipoServicio, horas, pagado } = orden;

  // <--- Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Orden inválida: id incorrecto (${id})`);
  }

  // <--- Valido cliente: string no vacío
  if (typeof cliente !== "string" || cliente.trim().length === 0) {
    throw new Error("Orden inválida: cliente vacío");
  }

  // <--- Valido tipoServicio: debe ser uno de los permitidos
  const permitidos = ["mantenimiento", "instalacion", "soporte"];
  if (!permitidos.includes(tipoServicio)) {
    throw new Error(`Orden inválida: tipoServicio no permitido (${tipoServicio})`);
  }

  // <--- Valido horas: número > 0
  if (typeof horas !== "number" || Number.isNaN(horas) || horas <= 0) {
    throw new Error(`Orden inválida: horas debe ser > 0 (recibido: ${horas})`);
  }

  // <--- Valido pagado: boolean
  if (typeof pagado !== "boolean") {
    throw new Error("Orden inválida: pagado debe ser boolean");
  }

  // <--- Retorno copia normalizada (no muta el original)
  return {
    id,
    cliente: cliente.trim(),
    tipoServicio,
    horas,
    pagado,
  };
}

// -----------------------------
// 2) Cálculo de costo (función inmutable)
// -----------------------------

function calcularCosto(orden) {
  // <--- Defino tarifas por hora según tipo de servicio
  const tarifas = {
    mantenimiento: 40000,
    instalacion: 50000,
    soporte: 30000,
  };

  // <--- Obtengo tarifa correspondiente
  const tarifa = tarifas[orden.tipoServicio];
  // <--- Calculo costo total
  const costo = orden.horas * tarifa;

  // <--- Retorno objeto nuevo con costo calculado
  return { ...orden, costo };
}

// -----------------------------
// 3) Procesamiento asincrónico
// -----------------------------

// Callback: simula verificación de pago
function verificarPagoCallback(orden, callback) {
  setTimeout(() => {
    try {
      if (!orden.pagado) {
        return callback(new Error("Pago pendiente"), null);
      }
      return callback(null, { ok: true, detalle: "Pago verificado por callback" });
    } catch (err) {
      return callback(err, null);
    }
  }, 200);
}

// Promesa: simula autorización de servicio
function autorizarServicioPromesa(orden) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (orden.horas > 100) {
          return reject(new Error("Autorización rechazada: demasiadas horas"));
        }
        return resolve({ ok: true, detalle: "Servicio autorizado por promesa" });
      } catch (err) {
        return reject(err);
      }
    }, 300);
  });
}

// Async/Await: simula confirmación final
async function confirmarOrdenAsync(orden) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (orden.tipoServicio === "soporte" && orden.horas > 50) {
        return reject(new Error("Confirmación fallida: exceso de horas en soporte"));
      }
      return resolve({ ok: true, detalle: "Orden confirmada por async/await" });
    }, 250);
  });
}

// -----------------------------
// 4) Flujo principal con async/await
// -----------------------------

export async function procesarOrdenes(ordenes) {
  const resultados = [];

  for (const orden of ordenes) {
    const salida = {
      id: orden?.id ?? null,
      estado: "Desconocido",
      cliente: orden?.cliente ?? "",
      servicio: orden?.tipoServicio ?? "",
      costo: 0,
      mensajes: [],
      errores: [],
    };

    try {
      // <--- Valido y normalizo la orden
      const oValida = validarOrden(orden);
      salida.mensajes.push("Validación correcta");

      // <--- Calculo costo
      const oConCosto = calcularCosto(oValida);
      salida.costo = oConCosto.costo;

      // <--- Verificación de pago con callback
      const pago = await new Promise((resolve) => {
        verificarPagoCallback(oConCosto, (err, info) => {
          if (err) {
            salida.errores.push(err.message);
            return resolve({ ok: false });
          }
          salida.mensajes.push(info.detalle);
          return resolve(info);
        });
      });
      if (!pago.ok) {
        salida.estado = "Rechazada";
        salida.mensajes.push("Orden rechazada por falta de pago");
        resultados.push(salida);
        continue;
      }

      // <--- Autorización con promesa
      try {
        const autorizacion = await autorizarServicioPromesa(oConCosto);
        salida.mensajes.push(autorizacion.detalle);
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "Rechazada";
        resultados.push(salida);
        continue;
      }

      // <--- Confirmación final con async/await
      try {
        const confirmacion = await confirmarOrdenAsync(oConCosto);
        salida.mensajes.push(confirmacion.detalle);
        salida.estado = "Procesada";
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "Rechazada";
      }
    } catch (err) {
      salida.estado = "Rechazada";
      salida.errores.push(err.message);
    }

    resultados.push(salida);
  }

  return resultados;
}
