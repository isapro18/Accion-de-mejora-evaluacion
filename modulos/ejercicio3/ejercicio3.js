// ejercicio3.js
// Sistema de Gestión Asíncrona de Solicitudes de Servicio
// Validación, clasificación y procesamiento asincrónico con callbacks, promesas y async/await.

// -----------------------------
// 1) Validación de datos de entrada
// -----------------------------

export function validarSolicitudServicio(solicitud) {
  // <--- Verifico que la solicitud exista y sea un objeto
  if (!solicitud || typeof solicitud !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas
  const { id, usuario, tipo, prioridad, descripcion, estado } = solicitud;

  // <--- Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }

  // <--- Valido usuario: string no vacío
  if (typeof usuario !== "string" || usuario.trim().length === 0) {
    throw new Error("Solicitud inválida: usuario vacío");
  }

  // <--- Valido tipo: debe ser "software" o "hardware"
  if (tipo !== "software" && tipo !== "hardware") {
    throw new Error(`Solicitud inválida: tipo no válido (${tipo})`);
  }

  // <--- Valido prioridad: entero entre 1 y 5
  if (typeof prioridad !== "number" || !Number.isInteger(prioridad) || prioridad < 1 || prioridad > 5) {
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`);
  }

  // <--- Valido descripción: string no vacío
  if (typeof descripcion !== "string" || descripcion.trim().length === 0) {
    throw new Error("Solicitud inválida: descripción vacía");
  }

  // <--- Valido estado: debe ser "pendiente"
  if (estado !== "pendiente") {
    throw new Error(`Solicitud inválida: estado incorrecto (${estado})`);
  }

  // <--- Retorno copia normalizada (no muta el original)
  return {
    id, // <--- Mantengo id
    usuario: usuario.trim(), // <--- Normalizo usuario
    tipo, // <--- Mantengo tipo validado
    prioridad, // <--- Mantengo prioridad validada
    descripcion: descripcion.trim(), // <--- Normalizo descripción
    estado, // <--- Mantengo estado
  };
}

// -----------------------------
// 2) Clasificación de prioridad
// -----------------------------

function clasificarPrioridad(prioridad) {
  // <--- Alta prioridad si es 4 o 5
  if (prioridad >= 4) return "Alta";
  // <--- Media prioridad si es 2 o 3
  if (prioridad >= 2) return "Media";
  // <--- Baja prioridad si es 1
  return "Baja";
}

// -----------------------------
// 3) Validación externa con callback
// -----------------------------

function validarConCallback(solicitud, callback) {
  // <--- Simulo asincronía con setTimeout
  setTimeout(() => {
    // <--- Verifico tipo válido
    if (solicitud.tipo === "software" || solicitud.tipo === "hardware") {
      return callback(null, true); // <--- Éxito
    }
    // <--- Error controlado si el tipo no es reconocido
    return callback(new Error("Tipo de solicitud no reconocido"), false);
  }, 300); // <--- 300ms de espera simulada
}

// -----------------------------
// 4) Atención con promesa (tiempo según prioridad)
// -----------------------------

function atenderConPromesa(solicitud) {
  // <--- Retorno una promesa para simular atención
  return new Promise((resolve, reject) => {
    // <--- Simulo tiempo proporcional a la prioridad
    setTimeout(() => {
      // <--- Si prioridad está fuera de rango, rechazo
      if (solicitud.prioridad < 1 || solicitud.prioridad > 5) {
        return reject(new Error("Prioridad inválida en promesa"));
      }
      // <--- Construyo mensaje de atención exitosa con clasificación
      const nivel = clasificarPrioridad(solicitud.prioridad); // <--- Clasifico prioridad
      return resolve(`Solicitud ${solicitud.id} atendida correctamente (Prioridad ${nivel})`);
    }, solicitud.prioridad * 200); // <--- Tiempo: prioridad * 200ms
  });
}

// -----------------------------
// 5) Flujo principal con async/await
// -----------------------------

export async function procesarSolicitudesServicio(solicitudes) {
  // <--- Arreglo de resultados (no muta la entrada)
  const resultados = [];

  // <--- Proceso secuencial para trazabilidad
  for (const solicitud of solicitudes) {
    try {
      // <--- Informo inicio de validación
      console.log(`\nValidando solicitud ${solicitud?.id ?? "sin id"}...`);

      // <--- Valido y normalizo la solicitud (puede lanzar error)
      const sValida = validarSolicitudServicio(solicitud);

      // <--- Validación con callback (envoltura en promesa para await)
      const callbackOk = await new Promise((resolve) => {
        validarConCallback(sValida, (err, ok) => {
          // <--- Si hay error, informo y resuelvo false
          if (err) {
            console.error(`✖ Solicitud ${sValida.id} rechazada: ${err.message}`);
            return resolve(false);
          }
          // <--- Si todo bien, resuelvo true
          return resolve(ok);
        });
      });

      // <--- Si el callback falla, rechazo controlado y continúo
      if (!callbackOk) {
        resultados.push({
          id: sValida.id, // <--- Identificador
          estado: "Rechazada", // <--- Estado final
          motivo: "Error de tipo (callback)", // <--- Motivo claro
        });
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- Atención con promesa (try/catch para error controlado)
      try {
        // <--- Espero resultado de atención
        const mensaje = await atenderConPromesa(sValida);
        // <--- Informo éxito en terminal
        console.log(`✔ ${mensaje}`);
        // <--- Registro salida atendida
        resultados.push({
          id: sValida.id, // <--- Identificador
          estado: "Atendida", // <--- Estado final
          motivo: mensaje, // <--- Mensaje detallado
        });
      } catch (err) {
        // <--- Si la promesa rechaza, informo y registro rechazo
        console.error(`✖ Solicitud ${sValida.id} rechazada: ${err.message}`);
        resultados.push({
          id: sValida.id, // <--- Identificador
          estado: "Rechazada", // <--- Estado final
          motivo: err.message, // <--- Motivo del rechazo
        });
      }
    } catch (err) {
      // <--- Capturo errores de validación inicial sin bloquear el sistema
      console.error(`✖ Solicitud rechazada por error de validación: ${err.message}`);
      resultados.push({
        id: solicitud?.id ?? null, // <--- Intento mostrar id si existe
        estado: "Rechazada", // <--- Estado final
        motivo: err.message, // <--- Motivo del error de validación
      });
    }
  }

  // <--- Retorno resultados para impresión en app.js
  return resultados;
}
