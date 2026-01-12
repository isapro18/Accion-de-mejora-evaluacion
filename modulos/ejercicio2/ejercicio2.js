// ejercicio2.js
// Sistema de Validación y Procesamiento de Solicitudes de Acceso
// Incluye validaciones de datos, reglas de negocio, asincronía con callbacks, promesas y async/await.
// Garantiza que los errores sean controlados y no bloqueen el flujo general.

// -----------------------------
// 1) Validación de datos de entrada
// -----------------------------

export function validarAcceso(solicitud) {
  if (!solicitud || typeof solicitud !== "object") {
    throw new Error("Validación: la solicitud no es un objeto válido");
  }

  const { id, nombre, rol, nivelAccesoSolicitado, activo, intentosPrevios } = solicitud;

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Validación: id inválido (recibido: ${id})`);
  }

  if (typeof nombre !== "string" || nombre.trim().length === 0) {
    throw new Error(`Validación: nombre inválido (recibido: ${nombre})`);
  }

  if (typeof rol !== "string" || rol.trim().length === 0) {
    throw new Error(`Validación: rol inválido (recibido: ${rol})`);
  }

  if (typeof nivelAccesoSolicitado !== "number" || nivelAccesoSolicitado < 1) {
    throw new Error(`Validación: nivelAccesoSolicitado inválido (recibido: ${nivelAccesoSolicitado})`);
  }

  if (typeof activo !== "boolean") {
    throw new Error(`Validación: activo debe ser boolean (recibido: ${activo})`);
  }

  if (typeof intentosPrevios !== "number" || intentosPrevios < 0) {
    throw new Error(`Validación: intentosPrevios inválido (recibido: ${intentosPrevios})`);
  }

  return {
    id,
    nombre: nombre.trim(),
    rol: rol.trim().toLowerCase(),
    nivelAccesoSolicitado,
    activo,
    intentosPrevios,
  };
}

// -----------------------------
// 2) Validaciones asincrónicas
// -----------------------------

// Callback: simula validación externa del rol
function validarRolCallback(rol, callback) {
  setTimeout(() => {
    if (["admin", "usuario", "invitado"].includes(rol)) {
      return callback(null, true);
    } else {
      return callback(new Error("Rol no reconocido por sistema externo"), false);
    }
  }, 300);
}

// Promesa: simula validación externa del rol
function validarRolPromesa(rol) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (rol === "admin" || rol === "usuario") {
        resolve(true);
      } else {
        reject(new Error("Rol no autorizado en sistema externo"));
      }
    }, 400);
  });
}

// Async/Await: simula validación externa del rol
async function validarRolAsync(rol) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (rol === "admin") {
        resolve(true);
      } else {
        reject(new Error("Rol insuficiente para acceso solicitado"));
      }
    }, 500);
  });
}

// -----------------------------
// 3) Flujo principal con async/await
// -----------------------------

export async function procesarSolicitudesAcceso(solicitudes) {
  const resultados = [];

  for (const solicitud of solicitudes) {
    const salida = {
      id: solicitud?.id ?? null,
      resultado: "Desconocido",
      motivo: "",
      errores: [],
    };

    try {
      const sValida = validarAcceso(solicitud);

      // Regla: usuario debe estar activo
      if (!sValida.activo) {
        salida.resultado = "RECHAZADA";
        salida.motivo = "Usuario inactivo";
        resultados.push(salida);
        continue;
      }

      // Regla: intentos previos no deben superar 3
      if (sValida.intentosPrevios > 3) {
        salida.resultado = "RECHAZADA";
        salida.motivo = "Demasiados intentos previos";
        resultados.push(salida);
        continue;
      }

      // Validación externa con callback
      const rolValidoCallback = await new Promise((resolve) => {
        validarRolCallback(sValida.rol, (err, ok) => {
          if (err) {
            salida.errores.push(err.message);
            return resolve(false);
          }
          return resolve(ok);
        });
      });

      if (!rolValidoCallback) {
        salida.resultado = "RECHAZADA";
        salida.motivo = "Rol no reconocido (callback)";
        resultados.push(salida);
        continue;
      }

      // Validación externa con promesa
      let rolValidoPromesa;
      try {
        rolValidoPromesa = await validarRolPromesa(sValida.rol);
      } catch (err) {
        salida.errores.push(err.message);
        salida.resultado = "RECHAZADA";
        salida.motivo = "Rol no autorizado (promesa)";
        resultados.push(salida);
        continue;
      }

      // Validación externa con async/await
      try {
        await validarRolAsync(sValida.rol);
      } catch (err) {
        salida.errores.push(err.message);
        salida.resultado = "RECHAZADA";
        salida.motivo = "Rol insuficiente (async/await)";
        resultados.push(salida);
        continue;
      }

      // Si pasa todas las validaciones
      salida.resultado = "APROBADA";
      salida.motivo = "Acceso concedido";
    } catch (err) {
      salida.resultado = "RECHAZADA";
      salida.motivo = "Error de validación";
      salida.errores.push(err.message);
    }

    resultados.push(salida);
  }

  // Resumen general
  const resumen = {
    total: resultados.length,
    aprobadas: resultados.filter((r) => r.resultado === "APROBADA").length,
    rechazadas: resultados.filter((r) => r.resultado === "RECHAZADA").length,
    erroresDatos: resultados.filter((r) => r.motivo === "Error de validación").length,
  };

  return { resultados, resumen };
}
