// ejercicio13.js
// Sistema de Gestión y Validación de Solicitudes de Soporte Técnico
// Objetivo: analizar, validar, clasificar y procesar solicitudes sin bloquear el flujo.
// Enfoque: funciones puras, inmutabilidad, manejo de errores con try/catch y asincronía variada.

// -----------------------------
// 1) Validación de solicitudes (función pura)
// -----------------------------

export function validarSolicitudSoporte13(s) {
  // <--- Verifico que la solicitud exista y sea un objeto
  if (!s || typeof s !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { id, usuario, tipo, prioridad, descripcion, activo } = s;

  // <--- Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }

  // <--- Valido usuario: string no vacío
  if (typeof usuario !== "string" || usuario.trim().length === 0) {
    throw new Error("Solicitud inválida: usuario vacío");
  }

  // <--- Valido tipo: "hardware", "software" o "red"
  const tiposPermitidos = ["hardware", "software", "red"];
  if (typeof tipo !== "string" || !tiposPermitidos.includes(tipo.trim().toLowerCase())) {
    throw new Error(`Solicitud inválida: tipo no permitido (${tipo})`);
  }

  // <--- Valido prioridad: entero 1–5
  if (typeof prioridad !== "number" || !Number.isInteger(prioridad) || prioridad < 1 || prioridad > 5) {
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`);
  }

  // <--- Valido descripcion: al menos 10 caracteres
  if (typeof descripcion !== "string" || descripcion.trim().length < 10) {
    throw new Error("Solicitud inválida: descripción demasiado corta");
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
    prioridad,
    descripcion: descripcion.trim(),
    activo,
  };
}

// -----------------------------
// 2) Clasificación por prioridad (función pura)
// -----------------------------

export function clasificarPrioridad13(p) {
  // <--- Alta si 4–5
  if (p >= 4) return "Alta";
  // <--- Media si 2–3
  if (p >= 2) return "Media";
  // <--- Baja si 1
  return "Baja";
}

// -----------------------------
// 3) Separación de válidas e inválidas (función pura)
// -----------------------------

export function separarSolicitudes13(solicitudes) {
  // <--- Estructuras nuevas para mantener inmutabilidad
  const validas = [];
  const invalidas = [];

  // <--- Recorro el arreglo con ciclo para trazabilidad
  for (const s of solicitudes) {
    try {
      const v = validarSolicitudSoporte13(s);
      validas.push(v);
    } catch (err) {
      invalidas.push({ id: s?.id ?? null, motivo: err.message });
    }
  }

  // <--- Retorno nuevas estructuras
  return { validas, invalidas };
}

// -----------------------------
// 4) Procesamiento asíncrono (callback, promesa, async/await)
// -----------------------------

// Callback: diagnóstico inicial según tipo
export function diagnosticarCallback13(solicitud, callback) {
  // <--- Simulo tiempo según tipo
  const delay = solicitud.tipo === "hardware" ? 250 : 350;

  setTimeout(() => {
    try {
      // <--- Rechazo inmediato si no está activa
      if (!solicitud.activo) {
        return callback(new Error("Solicitud inactiva: rechazo inmediato"), null);
      }
      // <--- Éxito: diagnóstico básico
      const detalle = `Diagnóstico inicial (${solicitud.tipo}) completado`;
      return callback(null, { ok: true, detalle });
    } catch (err) {
      return callback(err, null);
    }
  }, delay);
}

// Promesa: asignación de agente según prioridad
export function asignarAgentePromesa13(solicitud) {
  return new Promise((resolve, reject) => {
    // <--- Tiempo depende de prioridad (alta más rápido)
    const delay = solicitud.prioridad >= 4 ? 300 : solicitud.prioridad * 250;

    setTimeout(() => {
      try {
        // <--- Si prioridad baja y tipo "red", se deja en espera
        if (solicitud.prioridad === 1 && solicitud.tipo === "red") {
          return resolve({ ok: false, estado: "En espera", detalle: "Prioridad baja en red" });
        }
        // <--- Caso normal: agente asignado
        return resolve({ ok: true, estado: "Asignada", detalle: "Agente asignado por promesa" });
      } catch (err) {
        return reject(err);
      }
    }, delay);
  });
}

// Async/Await: resolución final con regla de consistencia
export async function resolverAsync13(solicitud) {
  return new Promise((resolve, reject) => {
    // <--- Tiempo depende del tipo
    const delay = solicitud.tipo === "software" ? 300 : 400;

    setTimeout(() => {
      // <--- Regla: si descripción contiene "crítico" y prioridad < 3, se rechaza por inconsistencia
      const esCritico = solicitud.descripcion.toLowerCase().includes("crítico");
      if (esCritico && solicitud.prioridad < 3) {
        return reject(new Error("Inconsistencia: caso crítico con prioridad insuficiente"));
      }
      // <--- Éxito: solicitud resuelta
      return resolve({ ok: true, estado: "Resuelta", detalle: "Solicitud resuelta por async/await" });
    }, delay);
  });
}

// -----------------------------
// 5) Flujo principal con async/await (función orquestadora)
// -----------------------------

export async function procesarSolicitudesSoporte13(solicitudes) {
  // <--- Separación inicial (inmutabilidad garantizada)
  const { validas, invalidas } = separarSolicitudes13(solicitudes);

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
      tipo: s.tipo,
      prioridad: clasificarPrioridad13(s.prioridad),
      estado: "Pendiente",
      detalle: "",
      pasos: [],
      errores: [],
    };

    try {
      // Paso 1: callback (diagnóstico)
      const diagnostico = await new Promise((resolve) => {
        diagnosticarCallback13(s, (err, info) => {
          if (err) {
            salida.errores.push(err.message);
            return resolve({ ok: false });
          }
          salida.pasos.push(info.detalle);
          return resolve(info);
        });
      });
      if (!diagnostico.ok) {
        salida.estado = "Rechazada";
        salida.detalle = "Fallo en diagnóstico inicial";
        procesadas.push(salida);
        continue;
      }

      // Paso 2: promesa (asignación de agente)
      let asignacion;
      try {
        asignacion = await asignarAgentePromesa13(s);
        salida.pasos.push(asignacion.detalle);
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "Rechazada";
        salida.detalle = "Error en asignación de agente";
        procesadas.push(salida);
        continue;
      }

      // Si quedó en espera, registro y continúo (no rechazo)
      if (!asignacion.ok) {
        salida.estado = "En espera";
        salida.detalle = asignacion.detalle;
        procesadas.push(salida);
        continue;
      }

      // Paso 3: async/await (resolución final)
      try {
        const resolucion = await resolverAsync13(s);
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
