// ejercicio6.js
// Sistema de Gestión y Validación de Solicitudes de Acceso
// Valido datos, analizo coherencia entre campos y proceso asincrónicamente con callback, promesa y async/await.
// Garantizo inmutabilidad de la entrada y manejo de errores controlado en todo el flujo.

// -----------------------------
// 1) Validación y normalización de datos de entrada
// -----------------------------

export function validarSolicitudAccesoV2(solicitud) {
  // <--- Verifico que la solicitud exista y sea un objeto
  if (!solicitud || typeof solicitud !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { id, nombre, edad, rol, permisos, estado, aceptoCondiciones } = solicitud;

  // <--- Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }

  // <--- Valido nombre: string no vacío
  if (typeof nombre !== "string" || nombre.trim().length === 0) {
    throw new Error("Solicitud inválida: nombre vacío");
  }

  // <--- Valido edad: número entero >= 18
  if (typeof edad !== "number" || !Number.isInteger(edad) || edad < 18) {
    throw new Error(`Solicitud inválida: edad no válida (${edad})`);
  }

  // <--- Valido rol: string no vacío
  if (typeof rol !== "string" || rol.trim().length === 0) {
    throw new Error("Solicitud inválida: rol vacío");
  }

  // <--- Valido permisos: arreglo de strings no vacío
  if (!Array.isArray(permisos) || permisos.length === 0 || !permisos.every((p) => typeof p === "string" && p.trim().length > 0)) {
    throw new Error("Solicitud inválida: permisos vacíos o mal tipados");
  }

  // <--- Valido estado: string controlado (pendiente, revision, nuevo)
  const estadosPermitidos = ["pendiente", "revision", "nuevo"];
  if (typeof estado !== "string" || !estadosPermitidos.includes(estado.trim().toLowerCase())) {
    throw new Error(`Solicitud inválida: estado incorrecto (${estado})`);
  }

  // <--- Valido aceptoCondiciones: boolean
  if (typeof aceptoCondiciones !== "boolean") {
    throw new Error("Solicitud inválida: aceptoCondiciones debe ser boolean");
  }

  // <--- Normalizo strings (no muta el original)
  const nombreN = nombre.trim();
  const rolN = rol.trim().toLowerCase();
  const estadoN = estado.trim().toLowerCase();
  const permisosN = permisos.map((p) => p.trim().toLowerCase());

  // <--- Retorno copia normalizada
  return {
    id, // <--- Mantengo id
    nombre: nombreN, // <--- Normalizo nombre
    edad, // <--- Mantengo edad validada
    rol: rolN, // <--- Normalizo rol
    permisos: permisosN, // <--- Normalizo permisos
    estado: estadoN, // <--- Normalizo estado
    aceptoCondiciones, // <--- Mantengo boolean
  };
}

// -----------------------------
// 2) Reglas de coherencia entre rol y permisos (callback)
// -----------------------------

function validarReglasBasicasCallback(solicitud, callback) {
  // <--- Simulo asincronía con setTimeout
  setTimeout(() => {
    try {
      // <--- Defino mapa de permisos mínimos por rol
      const permisosPorRol = {
        admin: ["leer", "escribir", "configurar"],
        usuario: ["leer", "escribir"],
        invitado: ["leer"],
      };

      // <--- Obtengo permisos mínimos del rol solicitado
      const requeridos = permisosPorRol[solicitud.rol];

      // <--- Si el rol no existe en el mapa, error controlado
      if (!requeridos) {
        return callback(new Error("Regla: rol no reconocido en políticas"), null);
      }

      // <--- Verifico que la lista de permisos incluya los requeridos
      const cumple = requeridos.every((perm) => solicitud.permisos.includes(perm));

      // <--- Si no cumple, retorno error controlado
      if (!cumple) {
        return callback(new Error("Regla: permisos no corresponden al rol solicitado"), null);
      }

      // <--- Si cumple, retorno éxito con detalle
      return callback(null, { ok: true, detalle: "Reglas básicas validadas" });
    } catch (err) {
      // <--- Error inesperado en callback
      return callback(err, null);
    }
  }, 300); // <--- 300ms de espera simulada
}

// -----------------------------
// 3) Validación externa simulada (promesa)
// -----------------------------

function validarExternaPermisosPromesa(solicitud) {
  // <--- Retorno una promesa para simular servicio externo
  return new Promise((resolve, reject) => {
    // <--- Tiempo depende del rol (admin más rápido)
    const delay = solicitud.rol === "admin" ? 300 : 500;

    setTimeout(() => {
      try {
        // <--- Simulo fallo aleatorio leve (10%)
        if (Math.random() < 0.1) {
          return reject(new Error("Validación externa falló: servicio no disponible"));
        }

        // <--- Reglas externas: edad mínima adicional para admin (>= 21)
        if (solicitud.rol === "admin" && solicitud.edad < 21) {
          return reject(new Error("Validación externa: edad insuficiente para admin"));
        }

        // <--- Si todo bien, retorno éxito con token simulado
        return resolve({ ok: true, token: `EXT-${solicitud.id}-${Date.now()}` });
      } catch (err) {
        // <--- Rechazo por error inesperado
        return reject(err);
      }
    }, delay); // <--- Espera simulada
  });
}

// -----------------------------
// 4) Decisión final y coordinación del flujo (async/await)
// -----------------------------

export async function procesarSolicitudesAccesoV2(solicitudes) {
  // <--- Arreglo de resultados (no muta la entrada)
  const resultados = [];

  // <--- Proceso secuencial para trazabilidad
  for (const solicitud of solicitudes) {
    // <--- Estructura de salida por solicitud
    const salida = {
      id: solicitud?.id ?? null, // <--- Intento mostrar id si existe
      estadoFinal: "Desconocido", // <--- Se actualizará
      motivo: "", // <--- Explico el porqué
      mensajes: [], // <--- Mensajes informativos
      errores: [], // <--- Errores controlados
    };

    try {
      // <--- Valido y normalizo la solicitud (puede lanzar error)
      const sValida = validarSolicitudAccesoV2(solicitud);
      // <--- Registro inicio de validación
      salida.mensajes.push("Validación de datos correcta");

      // <--- Regla: debe aceptar condiciones para continuar
      if (!sValida.aceptoCondiciones) {
        salida.estadoFinal = "Rechazada"; // <--- Estado final
        salida.motivo = "No aceptó las condiciones del sistema"; // <--- Motivo claro
        resultados.push(salida); // <--- Agrego salida
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- Regla: estado inicial debe permitir evaluación (pendiente o nuevo)
      if (!["pendiente", "nuevo"].includes(sValida.estado)) {
        salida.estadoFinal = "En revisión"; // <--- Estado intermedio
        salida.motivo = "Estado inicial no permite aprobación directa"; // <--- Motivo claro
        resultados.push(salida); // <--- Agrego salida
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- Valido reglas básicas con callback (envoltura en promesa para await)
      const reglasBasicas = await new Promise((resolve) => {
        validarReglasBasicasCallback(sValida, (err, info) => {
          // <--- Si hay error en reglas, registro y resuelvo indicador negativo
          if (err) {
            salida.errores.push(err.message);
            return resolve({ ok: false, detalle: "Reglas básicas no cumplidas" });
          }
          // <--- Registro detalle y resuelvo info
          salida.mensajes.push(info.detalle);
          return resolve(info);
        });
      });

      // <--- Si no cumple reglas básicas, rechazo controlado
      if (!reglasBasicas.ok) {
        salida.estadoFinal = "Rechazada"; // <--- Estado final
        salida.motivo = "Permisos no corresponden al rol solicitado"; // <--- Motivo claro
        resultados.push(salida); // <--- Agrego salida
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- Intento validación externa con promesa (puede resolver o rechazar)
      try {
        const externa = await validarExternaPermisosPromesa(sValida);
        // <--- Informo éxito externo
        salida.mensajes.push(`Validación externa OK (token: ${externa.token})`);
        // <--- Si todo bien, apruebo
        salida.estadoFinal = "Aprobada"; // <--- Estado final
        salida.motivo = "Todas las condiciones cumplidas"; // <--- Motivo claro
      } catch (err) {
        // <--- Si la promesa rechaza, informo y marco en revisión
        salida.estadoFinal = "En revisión"; // <--- Estado intermedio
        salida.motivo = err.message; // <--- Motivo del fallo externo
        salida.errores.push(err.message); // <--- Registro error
      }
    } catch (err) {
      // <--- Capturo errores de validación inicial sin bloquear el sistema
      salida.estadoFinal = "Rechazada"; // <--- Estado final
      salida.motivo = err.message; // <--- Motivo del error de validación
      salida.errores.push(err.message); // <--- Registro error
    }

    // <--- Agrego salida al arreglo de resultados
    resultados.push(salida);
  }

  // <--- Resumen general de ejecución
  const resumen = {
    total: resultados.length, // <--- Total procesadas
    aprobadas: resultados.filter((r) => r.estadoFinal === "Aprobada").length, // <--- Aprobadas
    rechazadas: resultados.filter((r) => r.estadoFinal === "Rechazada").length, // <--- Rechazadas
    enRevision: resultados.filter((r) => r.estadoFinal === "En revisión").length, // <--- En revisión
  };

  // <--- Retorno estructura completa
  return { resultados, resumen };
}
