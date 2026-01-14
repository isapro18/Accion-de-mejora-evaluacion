// ejercicio15.js
// Sistema de Gestión y Validación de Solicitudes de Soporte Técnico
// Objetivo: validar, separar, clasificar y procesar solicitudes con asincronía sin bloquear el flujo.
// Enfoque: funciones puras, inmutabilidad, operadores modernos y manejo de errores controlado.

// -----------------------------
// 1) Validación de datos (función pura)
// -----------------------------

export function validarSolicitud15(s) {
  // <--- Verifico que exista y sea objeto
  if (!s || typeof s !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { id, usuario, tipo, nivel, activo } = s;

  // <--- Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }

  // <--- Valido usuario: string no vacío
  if (typeof usuario !== "string" || usuario.trim().length === 0) {
    throw new Error("Solicitud inválida: usuario vacío");
  }

  // <--- Valido tipo: hardware | software | red
  const tiposPermitidos = ["hardware", "software", "red"];
  if (typeof tipo !== "string" || !tiposPermitidos.includes(tipo.trim().toLowerCase())) {
    throw new Error(`Solicitud inválida: tipo no permitido (${tipo})`);
  }

  // <--- Valido nivel: entero 1–5
  if (typeof nivel !== "number" || !Number.isInteger(nivel) || nivel < 1 || nivel > 5) {
    throw new Error(`Solicitud inválida: nivel fuera de rango (${nivel})`);
  }

  // <--- Valido activo: boolean
  if (typeof activo !== "boolean") {
    throw new Error("Solicitud inválida: activo debe ser boolean");
  }

  // <--- Retorno copia normalizada (no muta el original)
  return {
    id,
    usuario: usuario.trim(),
    tipo: tipo.trim().toLowerCase(),
    nivel,
    activo,
  };
}

// -----------------------------
// 2) Clasificación por prioridad (función pura)
// -----------------------------

export function clasificarPrioridad15(nivel) {
  // <--- Alta si 4–5
  if (nivel >= 4) return "Alta";
  // <--- Media si 2–3
  if (nivel >= 2) return "Media";
  // <--- Baja si 1
  return "Baja";
}

// -----------------------------
// 3) Separación de válidas e inválidas (función pura)
// -----------------------------

export function separarSolicitudes15(solicitudes) {
  // <--- Estructuras nuevas para mantener inmutabilidad
  const validas = [];
  const invalidas = [];

  // <--- Recorro con ciclo para trazabilidad
  for (const s of solicitudes) {
    try {
      const v = validarSolicitud15(s);
      validas.push(v);
    } catch (err) {
      invalidas.push({ id: s?.id ?? null, motivo: err.message });
    }
  }

  // <--- Retorno nuevas estructuras
  return { validas, invalidas };
}

// -----------------------------
// 4) Asincronía: callback, promesa y async/await
// -----------------------------

// Callback: envío al sistema de atención (registro inicial)
export function enviarCallback15(solicitud, callback) {
  // <--- Simulo tiempo según tipo
  const delay = solicitud.tipo === "hardware" ? 250 : 350;

  setTimeout(() => {
    try {
      // <--- Rechazo si está inactiva
      if (!solicitud.activo) {
        return callback(new Error("Solicitud inactiva: rechazo inmediato"), null);
      }
      // <--- Éxito: registro correcto
      const detalle = `Registro inicial (${solicitud.tipo}) completado`;
      return callback(null, { ok: true, detalle });
    } catch (err) {
      return callback(err, null);
    }
  }, delay);
}

// Promesa: verificación de prioridad y asignación
export function verificarPrioridadPromesa15(solicitud) {
  return new Promise((resolve, reject) => {
    // <--- Tiempo depende de nivel (alta más rápido)
    const delay = solicitud.nivel >= 4 ? 300 : solicitud.nivel * 250;

    setTimeout(() => {
      try {
        // <--- Si nivel 1 y tipo "red", se deja en espera
        if (solicitud.nivel === 1 && solicitud.tipo === "red") {
          return resolve({ ok: false, estado: "En espera", detalle: "Prioridad baja en red" });
        }
        // <--- Caso normal: verificación OK
        return resolve({ ok: true, estado: "Verificada", detalle: "Prioridad verificada por promesa" });
      } catch (err) {
        return reject(err);
      }
    }, delay);
  });
}

// Async/Await: resolución final con regla de consistencia
export async function resolverAsync15(solicitud) {
  return new Promise((resolve, reject) => {
    // <--- Tiempo depende del tipo
    const delay = solicitud.tipo === "software" ? 300 : 400;

    setTimeout(() => {
      // <--- Regla: si tipo = "red" y nivel < 3, se rechaza por insuficiencia
      if (solicitud.tipo === "red" && solicitud.nivel < 3) {
        return reject(new Error("Inconsistencia: caso de red con nivel insuficiente"));
      }
      // <--- Éxito: solicitud resuelta
      return resolve({ ok: true, estado: "Resuelta", detalle: "Solicitud resuelta por async/await" });
    }, delay);
  });
}

// -----------------------------
// 5) Orquestador principal (async/await + try/catch)
// -----------------------------

export async function procesarSolicitudesSoporte15(solicitudes) {
  // <--- Separación inicial (inmutabilidad garantizada)
  const { validas, invalidas } = separarSolicitudes15(solicitudes);

  // <--- Estructuras de salida
  const procesadas = [];
  const resumen = {
    total: solicitudes.length,
    validas: validas.length,
    invalidas: invalidas.length,
  };

  // <--- Proceso secuencial para claridad del flujo
  for (const s of validas) {
    // <--- Estructura base de salida por solicitud
    const salida = {
      id: s.id,
      usuario: s.usuario,
      tipo: s.tipo,
      prioridad: clasificarPrioridad15(s.nivel),
      estado: "Pendiente",
      detalle: "",
      pasos: [],
      errores: [],
    };

    try {
      // Paso 1: callback (envío/registro)
      const registro = await new Promise((resolve) => {
        enviarCallback15(s, (err, info) => {
          if (err) {
            salida.errores.push(err.message);
            return resolve({ ok: false });
          }
          salida.pasos.push(info.detalle);
          return resolve(info);
        });
      });
      if (!registro.ok) {
        salida.estado = "Rechazada";
        salida.detalle = "Fallo en registro inicial";
        procesadas.push(salida);
        continue;
      }

      // Paso 2: promesa (verificación de prioridad)
      let verificacion;
      try {
        verificacion = await verificarPrioridadPromesa15(s);
        salida.pasos.push(verificacion.detalle);
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "Rechazada";
        salida.detalle = "Error en verificación de prioridad";
        procesadas.push(salida);
        continue;
      }

      // Si quedó en espera, registro y continúo (no rechazo)
      if (!verificacion.ok) {
        salida.estado = "En espera";
        salida.detalle = verificacion.detalle;
        procesadas.push(salida);
        continue;
      }

      // Paso 3: async/await (resolución final)
      try {
        const resolucion = await resolverAsync15(s);
        salida.pasos.push(resolucion.detalle);
        salida.estado = resolucion.estado;
        salida.detalle = "Procesamiento completado correctamente";
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "Rechazada";
        salida.detalle = "Error en resolución final";
      }
    } catch (err) {
      // <--- Capturo cualquier error inesperado del flujo
      salida.errores.push(err.message);
      salida.estado = "Rechazada";
      salida.detalle = "Error inesperado en el flujo";
    }

    // <--- Agrego salida por solicitud
    procesadas.push(salida);
  }

  // <--- Retorno estructura completa para impresión
  return { resumen, invalidas, procesadas };
}
