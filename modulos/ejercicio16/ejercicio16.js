// ejercicio16.js
// Sistema de Simulación de Procesamiento de Solicitudes de Soporte Técnico
// Objetivo: validar, recalcular prioridad y simular atención de solicitudes con asincronía.
// Enfoque: inmutabilidad, funciones puras, operadores lógicos y manejo de errores controlado.

// -----------------------------
// 1) Validación de datos (función pura)
// -----------------------------

export function validarSolicitud16(s) {
  if (!s || typeof s !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  const { id, usuario, area, tipoProblema, prioridad, estado } = s;

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }
  if (typeof usuario !== "string" || usuario.trim().length === 0) {
    throw new Error("Solicitud inválida: usuario vacío");
  }
  if (typeof area !== "string" || area.trim().length === 0) {
    throw new Error("Solicitud inválida: área vacía");
  }
  if (typeof tipoProblema !== "string" || tipoProblema.trim().length === 0) {
    throw new Error("Solicitud inválida: tipoProblema vacío");
  }
  if (typeof prioridad !== "number" || !Number.isInteger(prioridad) || prioridad < 1 || prioridad > 5) {
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`);
  }
  if (estado !== "pendiente") {
    throw new Error(`Solicitud inválida: estado inicial incorrecto (${estado})`);
  }

  return {
    id,
    usuario: usuario.trim(),
    area: area.trim().toLowerCase(),
    tipoProblema: tipoProblema.trim(),
    prioridad,
    estado,
  };
}

// -----------------------------
// 2) Recalculo de prioridad (función pura)
// -----------------------------

export function recalcularPrioridad16(solicitud) {
  let nuevaPrioridad = solicitud.prioridad;
  // <--- Regla: si área es "infraestructura" o "seguridad", incremento prioridad
  if (["infraestructura", "seguridad"].includes(solicitud.area)) {
    nuevaPrioridad = Math.min(5, solicitud.prioridad + 1);
  }
  return { ...solicitud, prioridad: nuevaPrioridad };
}

// -----------------------------
// 3) Asincronía: callback, promesa y async/await
// -----------------------------

// Callback: validación inicial simulada
export function validarConCallback16(solicitud, callback) {
  setTimeout(() => {
    try {
      if (solicitud.prioridad === 1) {
        return callback(new Error("Solicitud con prioridad demasiado baja"), null);
      }
      return callback(null, { ok: true, detalle: "Validación inicial completada" });
    } catch (err) {
      return callback(err, null);
    }
  }, 200);
}

// Promesa: simulación de atención
export function atenderConPromesa16(solicitud) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (solicitud.area === "soporte" && solicitud.prioridad < 2) {
          return reject(new Error("Atención rechazada: prioridad insuficiente en área de soporte"));
        }
        return resolve({ ok: true, detalle: "Atención simulada por promesa completada" });
      } catch (err) {
        return reject(err);
      }
    }, 300);
  });
}

// Async/Await: resolución final
export async function resolverConAsync16(solicitud) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (solicitud.tipoProblema.toLowerCase().includes("crítico") && solicitud.prioridad < 3) {
        return reject(new Error("Resolución fallida: problema crítico con prioridad insuficiente"));
      }
      return resolve({ ok: true, detalle: "Resolución final completada con async/await" });
    }, 400);
  });
}

// -----------------------------
// 4) Flujo principal con async/await
// -----------------------------

export async function procesarSolicitudesSoporte16(solicitudes) {
  const validas = [];
  const invalidas = [];
  const procesadas = [];

  // Validación inicial
  for (const s of solicitudes) {
    try {
      const v = validarSolicitud16(s);
      const r = recalcularPrioridad16(v);
      validas.push(r);
    } catch (err) {
      invalidas.push({ id: s?.id ?? null, motivo: err.message });
    }
  }

  // Procesamiento secuencial
  for (const s of validas) {
    const salida = {
      id: s.id,
      usuario: s.usuario,
      area: s.area,
      tipoProblema: s.tipoProblema,
      prioridad: s.prioridad,
      estado: "pendiente",
      detalle: "",
      pasos: [],
      errores: [],
    };

    try {
      // Paso 1: callback
      const validacion = await new Promise((resolve) => {
        validarConCallback16(s, (err, info) => {
          if (err) {
            salida.errores.push(err.message);
            return resolve({ ok: false });
          }
          salida.pasos.push(info.detalle);
          return resolve(info);
        });
      });
      if (!validacion.ok) {
        salida.estado = "rechazada";
        salida.detalle = "Fallo en validación inicial";
        procesadas.push(salida);
        continue;
      }

      // Paso 2: promesa
      try {
        const atencion = await atenderConPromesa16(s);
        salida.pasos.push(atencion.detalle);
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "rechazada";
        salida.detalle = "Error en atención simulada";
        procesadas.push(salida);
        continue;
      }

      // Paso 3: async/await
      try {
        const resolucion = await resolverConAsync16(s);
        salida.pasos.push(resolucion.detalle);
        salida.estado = "atendida";
        salida.detalle = "Solicitud atendida correctamente";
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "rechazada";
        salida.detalle = "Error en resolución final";
      }
    } catch (err) {
      salida.errores.push(err.message);
      salida.estado = "rechazada";
      salida.detalle = "Error inesperado en el flujo";
    }

    procesadas.push(salida);
  }

  const resumen = {
    total: solicitudes.length,
    exitosas: procesadas.filter((p) => p.estado === "atendida").length,
    fallidas: procesadas.filter((p) => p.estado === "rechazada").length + invalidas.length,
  };

  return { resumen, invalidas, procesadas };
}
