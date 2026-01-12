// ejercicio10.js
// Sistema de Gestión y Validación de Solicitudes de Soporte Técnico
// Objetivo: validar, clasificar y procesar solicitudes con asincronía (callback, promesa y async/await) sin bloquear el flujo.
// Garantizo inmutabilidad: no modifico el arreglo original; trabajo con copias y estructuras nuevas.

// -----------------------------
// 1) Validación y normalización de solicitudes
// -----------------------------

export function validarSolicitudSoporte(s) {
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

  // <--- Valido descripcion: string con al menos 10 caracteres
  if (typeof descripcion !== "string" || descripcion.trim().length < 10) {
    throw new Error("Solicitud inválida: descripción demasiado corta");
  }

  // <--- Valido activo: boolean
  if (typeof activo !== "boolean") {
    throw new Error("Solicitud inválida: activo debe ser boolean");
  }

  // <--- Retorno copia normalizada (no muta el original)
  return {
    id, // <--- Mantengo id
    usuario: usuario.trim(), // <--- Normalizo usuario
    tipo: tipo.trim().toLowerCase(), // <--- Normalizo tipo
    prioridad, // <--- Mantengo prioridad validada
    descripcion: descripcion.trim(), // <--- Normalizo descripción
    activo, // <--- Mantengo boolean
  };
}

// -----------------------------
// 2) Clasificación por prioridad (funciones puras)
// -----------------------------

function clasificarPrioridad(p) {
  // <--- Alta si 4–5
  if (p >= 4) return "Alta";
  // <--- Media si 2–3
  if (p >= 2) return "Media";
  // <--- Baja si 1
  return "Baja";
}

function separarValidadasEInvalidas(solicitudes) {
  // <--- Estructuras nuevas para mantener inmutabilidad
  const validas = []; // <--- Solicitudes válidas
  const invalidas = []; // <--- Errores de validación

  // <--- Recorro secuencialmente para trazabilidad
  for (const s of solicitudes) {
    try {
      // <--- Intento validar (puede lanzar error)
      const v = validarSolicitudSoporte(s);
      // <--- Agrego copia validada
      validas.push(v);
    } catch (err) {
      // <--- Registro inválida con motivo
      invalidas.push({ id: s?.id ?? null, motivo: err.message });
    }
  }

  // <--- Retorno nuevas estructuras
  return { validas, invalidas };
}

// -----------------------------
// 3) Procesamiento asíncrono (callback, promesa, async/await)
// -----------------------------

// Callback: simulación de diagnóstico rápido según tipo
function procesarConCallback(solicitud, callback) {
  // <--- Simulo tiempo según tipo
  const delay = solicitud.tipo === "hardware" ? 250 : 350;

  setTimeout(() => {
    try {
      // <--- Regla: si no está activo, rechazo inmediato
      if (!solicitud.activo) {
        return callback(new Error("Usuario inactivo: no se puede procesar"), null);
      }
      // <--- Éxito: diagnóstico básico
      const detalle = `Diagnóstico inicial (${solicitud.tipo}) completado`;
      return callback(null, { ok: true, detalle });
    } catch (err) {
      // <--- Error controlado en callback
      return callback(err, null);
    }
  }, delay);
}

// Promesa: simulación de asignación de técnico según prioridad
function asignarTecnicoPromesa(solicitud) {
  // <--- Retorno promesa para simular asignación
  return new Promise((resolve, reject) => {
    // <--- Tiempo depende de prioridad (alta más rápido)
    const delay = solicitud.prioridad >= 4 ? 300 : solicitud.prioridad * 250;

    setTimeout(() => {
      try {
        // <--- Regla: si prioridad baja y tipo "red", se deja en espera
        if (solicitud.prioridad === 1 && solicitud.tipo === "red") {
          return resolve({ ok: false, estado: "En espera", detalle: "Prioridad baja en red" });
        }
        // <--- Caso normal: técnico asignado
        return resolve({ ok: true, estado: "Asignado", detalle: "Técnico asignado por promesa" });
      } catch (err) {
        // <--- Rechazo por error inesperado
        return reject(err);
      }
    }, delay);
  });
}

// Async/Await: simulación de resolución final
async function resolverSolicitudAsync(solicitud) {
  // <--- Uso promesa interna para simular resolución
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
// 4) Flujo principal con async/await
// -----------------------------

export async function procesarSoporteTecnico(solicitudes) {
  // <--- Separación inicial (inmutabilidad garantizada)
  const { validas, invalidas } = separarValidadasEInvalidas(solicitudes);

  // <--- Estructuras de salida
  const procesadas = []; // <--- Solicitudes procesadas con estado final
  const mensajes = []; // <--- Mensajes informativos
  const errores = []; // <--- Errores controlados

  // <--- Proceso secuencial para claridad del flujo
  for (const s of validas) {
    // <--- Estructura base de salida por solicitud
    const salida = {
      id: s.id, // <--- Identificador
      tipo: s.tipo, // <--- Tipo de soporte
      prioridad: clasificarPrioridad(s.prioridad), // <--- Texto de prioridad
      estado: "Pendiente", // <--- Se actualizará
      detalle: "", // <--- Mensaje final
      pasos: [], // <--- Trazabilidad de pasos
      errores: [], // <--- Errores por solicitud
    };

    try {
      // <--- Paso 1: callback (diagnóstico)
      const diagnostico = await new Promise((resolve) => {
        procesarConCallback(s, (err, info) => {
          if (err) {
            salida.errores.push(err.message);
            return resolve({ ok: false, detalle: "Diagnóstico fallido" });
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

      // <--- Paso 2: promesa (asignación de técnico)
      let asignacion;
      try {
        asignacion = await asignarTecnicoPromesa(s);
        salida.pasos.push(asignacion.detalle);
      } catch (err) {
        salida.errores.push(err.message);
        salida.estado = "Rechazada";
        salida.detalle = "Error en asignación de técnico";
        procesadas.push(salida);
        continue;
      }

      // <--- Si quedó en espera, registro y continúo (no rechazo)
      if (!asignacion.ok) {
        salida.estado = "En espera";
        salida.detalle = asignacion.detalle;
        procesadas.push(salida);
        continue;
      }

      // <--- Paso 3: async/await (resolución final)
      try {
        const resolucion = await resolverSolicitudAsync(s);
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

  // <--- Resumen general (inmutable)
  const resumen = {
    total: solicitudes.length, // <--- Total recibidas
    validas: validas.length, // <--- Total válidas
    invalidas: invalidas.length, // <--- Total inválidas
  };

  // <--- Retorno estructura completa para impresión
  return { resumen, invalidas, procesadas, mensajes, errores };
}
