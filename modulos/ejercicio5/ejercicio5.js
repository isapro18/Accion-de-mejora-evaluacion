// ejercicio5.js
// Sistema de Procesos y Validación de Operaciones
// Valido datos, aplico reglas de negocio y proceso asincrónicamente con callback, promesa y async/await.
// Garantizo inmutabilidad de la entrada y manejo de errores controlado.

// -----------------------------
// 1) Validación de datos de entrada
// -----------------------------

export function validarOperacion(solicitud) {
  // <--- Verifico que la solicitud exista y sea un objeto
  if (!solicitud || typeof solicitud !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { id, tipo, valor, estado, prioridad } = solicitud;

  // <--- Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }

  // <--- Valido tipo: string no vacío
  if (typeof tipo !== "string" || tipo.trim().length === 0) {
    throw new Error("Solicitud inválida: tipo vacío");
  }

  // <--- Valido valor: número (puede ser decimal), mayor o igual a 0
  if (typeof valor !== "number" || Number.isNaN(valor) || valor < 0) {
    throw new Error(`Solicitud inválida: valor incorrecto (${valor})`);
  }

  // <--- Valido estado: booleano o cadena controlada ("pendiente", "activo", "inactivo")
  const estadosPermitidos = ["pendiente", "activo", "inactivo"];
  const estadoValido =
    typeof estado === "boolean" ||
    (typeof estado === "string" && estadosPermitidos.includes(estado.trim().toLowerCase()));
  if (!estadoValido) {
    throw new Error(`Solicitud inválida: estado incorrecto (${estado})`);
  }

  // <--- Valido prioridad: entero entre 1 y 5
  if (typeof prioridad !== "number" || !Number.isInteger(prioridad) || prioridad < 1 || prioridad > 5) {
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`);
  }

  // <--- Normalizo estado si es cadena (a minúsculas y sin espacios)
  const estadoNormalizado =
    typeof estado === "string" ? estado.trim().toLowerCase() : estado;

  // <--- Retorno copia normalizada (no muta el original)
  return {
    id, // <--- Mantengo id
    tipo: tipo.trim().toLowerCase(), // <--- Normalizo tipo
    valor, // <--- Mantengo valor validado
    estado: estadoNormalizado, // <--- Mantengo/normalizo estado
    prioridad, // <--- Mantengo prioridad validada
  };
}

// -----------------------------
// 2) Reglas de negocio y clasificación
// -----------------------------

function puedeProcesarse(s) {
  // <--- Regla: si estado es boolean, true significa activo; false inactivo
  const activo =
    typeof s.estado === "boolean"
      ? s.estado // <--- true/false directo
      : s.estado === "activo" || s.estado === "pendiente"; // <--- cadenas permitidas que habilitan

  // <--- Regla: valor debe ser > 0 para operaciones de tipo "debito" o "credito"
  const requiereValorPositivo = ["debito", "credito"].includes(s.tipo);
  const valorOk = requiereValorPositivo ? s.valor > 0 : s.valor >= 0;

  // <--- Retorno decisión compuesta
  return activo && valorOk;
}

function clasificarPrioridad(prioridad) {
  // <--- Alta si 4–5
  if (prioridad >= 4) return "Alta";
  // <--- Media si 2–3
  if (prioridad >= 2) return "Media";
  // <--- Baja si 1
  return "Baja";
}

// -----------------------------
// 3) Callback: acción dependiente (auditoría previa)
// -----------------------------

function auditarOperacionCallback(solicitud, callback) {
  // <--- Simulo asincronía con setTimeout
  setTimeout(() => {
    try {
      // <--- Regla de auditoría: operaciones con valor > 10000 requieren marca de auditoría
      if (solicitud.valor > 10000) {
        // <--- Simulo posible observación de auditoría
        const observacion = `Auditoría: valor alto (${solicitud.valor})`;
        return callback(null, { auditada: true, observacion });
      }
      // <--- Operaciones normales pasan sin observación
      return callback(null, { auditada: false, observacion: "Auditoría: sin observaciones" });
    } catch (err) {
      // <--- Error controlado en callback
      return callback(err, null);
    }
  }, 250); // <--- 250ms de espera simulada
}

// -----------------------------
// 4) Promesa: simulación de proceso externo (aprobación)
// -----------------------------

function aprobarOperacionPromesa(solicitud, auditoria) {
  // <--- Retorno una promesa para simular aprobación externa
  return new Promise((resolve, reject) => {
    // <--- Tiempo depende de la prioridad (más alta, más rápido)
    const delay = solicitud.prioridad >= 4 ? 300 : solicitud.prioridad * 250;

    setTimeout(() => {
      try {
        // <--- Reglas de aprobación:
        //     - Si prioridad es baja y valor > 5000, se rechaza por riesgo
        if (solicitud.prioridad === 1 && solicitud.valor > 5000) {
          return reject(new Error("Aprobación rechazada: riesgo alto en baja prioridad"));
        }
        //     - Si auditoría detectó valor alto, se aprueba pero con observación
        if (auditoria.auditada) {
          return resolve({
            aprobada: true,
            via: "Aprobación con auditoría",
            detalle: auditoria.observacion,
          });
        }
        //     - Caso normal: se aprueba
        return resolve({
          aprobada: true,
          via: "Aprobación estándar",
          detalle: "Sin observaciones",
        });
      } catch (err) {
        // <--- Rechazo por error inesperado
        return reject(err);
      }
    }, delay); // <--- Espera proporcional a prioridad
  });
}

// -----------------------------
// 5) Async/Await: flujo principal
// -----------------------------

export async function procesarOperaciones(solicitudes) {
  // <--- Arreglo de resultados (no muta la entrada)
  const resultados = [];

  // <--- Proceso secuencial para trazabilidad
  for (const solicitud of solicitudes) {
    // <--- Estructura de salida por solicitud
    const salida = {
      id: solicitud?.id ?? null, // <--- Intento mostrar id si existe
      estado: "Desconocido", // <--- Se actualizará
      motivo: "", // <--- Explico el porqué
      mensajes: [], // <--- Mensajes informativos
      errores: [], // <--- Errores controlados
    };

    try {
      // <--- Valido y normalizo la solicitud (puede lanzar error)
      const sValida = validarOperacion(solicitud);
      // <--- Registro inicio de validación
      salida.mensajes.push("Validación correcta");

      // <--- Decido si puede procesarse según reglas de negocio
      const procesable = puedeProcesarse(sValida);
      // <--- Si no puede procesarse, marco como inválida y continúo
      if (!procesable) {
        salida.estado = "Inválida"; // <--- Estado final inválido
        salida.motivo = "Reglas de negocio: no procesable"; // <--- Motivo claro
        resultados.push(salida); // <--- Agrego salida
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- Clasifico prioridad para mensajes
      const nivel = clasificarPrioridad(sValida.prioridad);
      salida.mensajes.push(`Clasificación de prioridad: ${nivel}`);

      // <--- Auditoría previa con callback (envoltura en promesa para await)
      const auditoria = await new Promise((resolve) => {
        auditarOperacionCallback(sValida, (err, info) => {
          // <--- Si hay error en auditoría, registro y resuelvo auditoría neutra
          if (err) {
            salida.errores.push(err.message);
            return resolve({ auditada: false, observacion: "Auditoría: error controlado" });
          }
          // <--- Registro observación y resuelvo info
          salida.mensajes.push(info.observacion);
          return resolve(info);
        });
      });

      // <--- Intento aprobar con promesa (puede resolver o rechazar)
      try {
        const aprobacion = await aprobarOperacionPromesa(sValida, auditoria);
        // <--- Informo éxito
        salida.estado = "Aprobada"; // <--- Estado final aprobado
        salida.motivo = `${aprobacion.via} — ${aprobacion.detalle}`; // <--- Motivo detallado
        salida.mensajes.push("Proceso completado correctamente");
      } catch (err) {
        // <--- Si la promesa rechaza, informo y registro rechazo
        salida.estado = "Rechazada"; // <--- Estado final rechazado
        salida.motivo = err.message; // <--- Motivo del rechazo
        salida.errores.push(err.message); // <--- Registro error
      }
    } catch (err) {
      // <--- Capturo errores de validación inicial sin bloquear el sistema
      salida.estado = "Inválida"; // <--- Estado final inválido
      salida.motivo = err.message; // <--- Motivo del error de validación
      salida.errores.push(err.message); // <--- Registro error
    }

    // <--- Agrego salida al arreglo de resultados
    resultados.push(salida);
  }

  // <--- Resumen general de ejecución
  const resumen = {
    total: resultados.length, // <--- Total procesadas
    aprobadas: resultados.filter((r) => r.estado === "Aprobada").length, // <--- Aprobadas
    rechazadas: resultados.filter((r) => r.estado === "Rechazada").length, // <--- Rechazadas
    invalidas: resultados.filter((r) => r.estado === "Inválida").length, // <--- Inválidas
  };

  // <--- Retorno estructura completa
  return { resultados, resumen };
}
