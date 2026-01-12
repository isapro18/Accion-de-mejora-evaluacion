// ejercicio12.js
// Sistema de Gestión y Validación de Solicitudes de Soporte Técnico (Versión 2)
// Objetivo: validar, clasificar y procesar solicitudes con asincronía (callback, promesa y async/await) sin bloquear el flujo.
// Garantizo inmutabilidad: no modifico el arreglo original; trabajo con copias y estructuras nuevas.

// -----------------------------
// 1) Validación de datos
// -----------------------------

function validarSolicitud(s) {
  // <--- Verifico que la solicitud exista y sea un objeto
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

  // <--- Valido tipo: "hardware", "software" o "red"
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
// 2) Clasificación por prioridad
// -----------------------------

function clasificarPrioridad(nivel) {
  // <--- Alta si nivel 4–5
  if (nivel >= 4) return "Alta";
  // <--- Media si nivel 2–3
  if (nivel >= 2) return "Media";
  // <--- Baja si nivel 1
  return "Baja";
}

// -----------------------------
// 3) Procesamiento asíncrono
// -----------------------------

// Callback: simulación de registro en sistema
function registrarConCallback(solicitud, callback) {
  setTimeout(() => {
    try {
      // <--- Si solicitud está inactiva, rechazo
      if (!solicitud.activo) {
        return callback(new Error("Solicitud inactiva"), null);
      }
      // <--- Éxito: registro correcto
      return callback(null, { ok: true, detalle: "Solicitud registrada por callback" });
    } catch (err) {
      return callback(err, null);
    }
  }, 200); // <--- 200ms de espera simulada
}

// Promesa: simulación de asignación de agente
function asignarAgentePromesa(solicitud) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        // <--- Si nivel = 1, se deja en espera
        if (solicitud.nivel === 1) {
          return resolve({ ok: false, estado: "En espera", detalle: "Prioridad baja" });
        }
        // <--- Caso normal: agente asignado
        return resolve({ ok: true, estado: "Asignada", detalle: "Agente asignado por promesa" });
      } catch (err) {
        return reject(err);
      }
    }, 300); // <--- 300ms de espera simulada
  });
}

// Async/Await: simulación de resolución final
async function resolverAsync(solicitud) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      // <--- Regla: si tipo = "red" y nivel < 3, se rechaza
      if (solicitud.tipo === "red" && solicitud.nivel < 3) {
        return reject(new Error("Error: problema de red con nivel insuficiente"));
      }
      // <--- Éxito: solicitud resuelta
      return resolve({ ok: true, estado: "Resuelta", detalle: "Solicitud resuelta por async/await" });
    }, 250); // <--- 250ms de espera simulada
  });
}

// -----------------------------
// 4) Flujo principal con async/await
// -----------------------------

export async function procesarSolicitudesSoporteV2(solicitudes) {
  // <--- Estructuras de salida
  const validas = [];
  const invalidas = [];
  const procesadas = [];

  // <--- Validación inicial
  for (const s of solicitudes) {
    try {
      const v = validarSolicitud(s);
      validas.push(v);
    } catch (err) {
      invalidas.push({ id: s?.id ?? null, motivo: err.message });
    }
  }

  // <--- Procesamiento de válidas
  for (const s of validas) {
    const salida = {
      id: s.id,
      usuario: s.usuario,
      tipo: s.tipo,
      prioridad: clasificarPrioridad(s.nivel),
      estado: "Pendiente",
      detalle: "",
      pasos: [],
      errores: [],
    };

    try {
      // Paso 1: Callback
      const registro = await new Promise((resolve) => {
        registrarConCallback(s, (err, info) => {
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
        salida.detalle = "Fallo en registro";
        procesadas.push(salida);
        continue;
      }

      // Paso 2: Promesa
      let asignacion;
      try {
        asignacion = await asignarAgentePromesa(s);
        salida.pasos.push(asignacion.detalle);
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "Rechazada";
        salida.detalle = "Error en asignación";
        procesadas.push(salida);
        continue;
      }

      if (!asignacion.ok) {
        salida.estado = "En espera";
        salida.detalle = asignacion.detalle;
        procesadas.push(salida);
        continue;
      }

      // Paso 3: Async/Await
      try {
        const resolucion = await resolverAsync(s);
        salida.pasos.push(resolucion.detalle);
        salida.estado = resolucion.estado;
        salida.detalle = "Procesamiento completado";
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "Rechazada";
        salida.detalle = "Error en resolución final";
      }
    } catch (err) {
      salida.errores.push(err.message);
      salida.estado = "Rechazada";
      salida.detalle = "Error inesperado";
    }

    procesadas.push(salida);
  }

  // <--- Retorno estructura final
  return { validas, invalidas, procesadas };
}
