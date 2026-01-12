// ejercicio2.js
// Sistema de Validación y Procesamiento de Solicitudes de Acceso
// Valido credenciales, aplico reglas y simulo validaciones externas con callback, promesa y async/await.

// -----------------------------
// 1) Validación de datos de entrada
// -----------------------------

export function validarAcceso(solicitud) {
  // <--- Verifico que la solicitud exista y sea un objeto
  if (!solicitud || typeof solicitud !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { id, nombre, rol, nivelAccesoSolicitado, activo, intentosPrevios } = solicitud;

  // <--- Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error("id inválido");
  }

  // <--- Valido nombre: string no vacío
  if (typeof nombre !== "string" || nombre.trim().length === 0) {
    throw new Error("nombre inválido");
  }

  // <--- Valido rol: string no vacío
  if (typeof rol !== "string" || rol.trim().length === 0) {
    throw new Error("rol inválido");
  }

  // <--- Valido nivelAccesoSolicitado: número >= 1
  if (typeof nivelAccesoSolicitado !== "number" || nivelAccesoSolicitado < 1) {
    throw new Error("nivelAcceso inválido");
  }

  // <--- Valido activo: boolean
  if (typeof activo !== "boolean") {
    throw new Error("activo inválido");
  }

  // <--- Valido intentosPrevios: entero >= 0
  if (typeof intentosPrevios !== "number" || !Number.isInteger(intentosPrevios) || intentosPrevios < 0) {
    throw new Error("intentosPrevios inválido");
  }

  // <--- Retorno copia normalizada (no muta el original)
  return {
    id, // <--- Mantengo id
    nombre: nombre.trim(), // <--- Normalizo nombre
    rol: rol.trim().toLowerCase(), // <--- Normalizo rol a minúsculas
    nivelAccesoSolicitado, // <--- Mantengo nivel
    activo, // <--- Mantengo estado
    intentosPrevios, // <--- Mantengo intentos
  };
}

// -----------------------------
// 2) Validaciones asincrónicas
// -----------------------------

// Callback: validación externa del rol (más permisiva)
function validarRolCallback(rol, callback) {
  // <--- Simulo asincronía con setTimeout
  setTimeout(() => {
    // <--- Roles reconocidos por sistema externo
    if (["admin", "usuario", "invitado"].includes(rol)) {
      return callback(null, true); // <--- Éxito
    }
    // <--- Error controlado si no se reconoce el rol
    return callback(new Error("Rol no reconocido"), false);
  }, 300); // <--- 300ms de espera simulada
}

// Promesa: validación externa del rol (más estricta)
function validarRolPromesa(rol) {
  // <--- Retorno una promesa para encadenar
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // <--- Solo admin o usuario autorizados
      if (rol === "admin" || rol === "usuario") {
        resolve(true); // <--- Éxito
      } else {
        reject(new Error("Rol no autorizado")); // <--- Error controlado
      }
    }, 400); // <--- 400ms de espera simulada
  });
}

// Async/Await: validación externa del rol (solo admin)
async function validarRolAsync(rol) {
  // <--- Uso promesa interna para simular servicio estricto
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (rol === "admin") {
        resolve(true); // <--- Éxito
      } else {
        reject(new Error("Rol insuficiente")); // <--- Error controlado
      }
    }, 500); // <--- 500ms de espera simulada
  });
}

// -----------------------------
// 3) Flujo principal con async/await
// -----------------------------

export async function procesarSolicitudesAcceso(solicitudes) {
  // <--- Arreglo de resultados (no muta la entrada)
  const resultados = [];

  // <--- Proceso secuencial para trazabilidad
  for (const solicitud of solicitudes) {
    // <--- Estructura de salida por solicitud
    const salida = { id: solicitud?.id ?? null, resultado: "Desconocido", motivo: "", errores: [] };

    try {
      // <--- Valido y normalizo la solicitud
      const sValida = validarAcceso(solicitud);

      // <--- Regla: usuario debe estar activo
      if (!sValida.activo) {
        salida.resultado = "RECHAZADA"; // <--- Estado final
        salida.motivo = "Usuario inactivo"; // <--- Motivo claro
        resultados.push(salida); // <--- Agrego salida
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- Regla: umbral de intentos (3)
      if (sValida.intentosPrevios > 3) {
        salida.resultado = "RECHAZADA"; // <--- Estado final
        salida.motivo = "Demasiados intentos"; // <--- Motivo claro
        resultados.push(salida); // <--- Agrego salida
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- Validación externa con callback (envoltura en promesa para await)
      const rolValidoCallback = await new Promise((resolve) => {
        validarRolCallback(sValida.rol, (err, ok) => {
          // <--- Si hay error, registro y resuelvo false
          if (err) {
            salida.errores.push(err.message);
            return resolve(false);
          }
          // <--- Si todo bien, resuelvo true
          return resolve(ok);
        });
      });

      // <--- Si el callback no valida, rechazo controlado
      if (!rolValidoCallback) {
        salida.resultado = "RECHAZADA"; // <--- Estado final
        salida.motivo = "Rol no reconocido (callback)"; // <--- Motivo claro
        resultados.push(salida); // <--- Agrego salida
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- Validación externa con promesa (try/catch para error controlado)
      try {
        await validarRolPromesa(sValida.rol); // <--- Espero validación
      } catch (err) {
        // <--- Registro error y rechazo
        salida.errores.push(err.message);
        salida.resultado = "RECHAZADA";
        salida.motivo = "Rol no autorizado (promesa)";
        resultados.push(salida);
        continue;
      }

      // <--- Validación externa con async/await (solo admin)
      try {
        await validarRolAsync(sValida.rol); // <--- Espero validación
      } catch (err) {
        // <--- Registro error y rechazo
        salida.errores.push(err.message);
        salida.resultado = "RECHAZADA";
        salida.motivo = "Rol insuficiente (async/await)";
        resultados.push(salida);
        continue;
      }

      // <--- Si pasa todas las validaciones, apruebo
      salida.resultado = "APROBADA"; // <--- Estado final
      salida.motivo = "Acceso concedido"; // <--- Motivo claro
    } catch (err) {
      // <--- Capturo errores de validación de datos
      salida.resultado = "RECHAZADA"; // <--- Estado final
      salida.motivo = "Error de validación"; // <--- Motivo claro
      salida.errores.push(err.message); // <--- Mensaje de error
    }

    // <--- Agrego salida al arreglo de resultados
    resultados.push(salida);
  }

  // <--- Calculo resumen general
  const resumen = {
    total: resultados.length, // <--- Total procesadas
    aprobadas: resultados.filter((r) => r.resultado === "APROBADA").length, // <--- Aprobadas
    rechazadas: resultados.filter((r) => r.resultado === "RECHAZADA").length, // <--- Rechazadas
    erroresDatos: resultados.filter((r) => r.motivo === "Error de validación").length, // <--- Errores de datos
  };

  // <--- Retorno estructura completa
  return { resultados, resumen };
}
