// ejercicio3.js
// Sistema de Gestión Asíncrona de Solicitudes de Servicio
// Validación, clasificación y procesamiento asincrónico con callbacks, promesas y async/await.

export function validarSolicitudServicio(solicitud) {
  if (!solicitud || typeof solicitud !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  const { id, usuario, tipo, prioridad, descripcion, estado } = solicitud;

  if (typeof id !== "number" || id <= 0) {
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }
  if (typeof usuario !== "string" || usuario.trim().length === 0) {
    throw new Error("Solicitud inválida: usuario vacío");
  }
  if (tipo !== "software" && tipo !== "hardware") {
    throw new Error(`Solicitud inválida: tipo no válido (${tipo})`);
  }
  if (typeof prioridad !== "number" || prioridad < 1 || prioridad > 5) {
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`);
  }
  if (typeof descripcion !== "string" || descripcion.trim().length === 0) {
    throw new Error("Solicitud inválida: descripción vacía");
  }
  if (estado !== "pendiente") {
    throw new Error(`Solicitud inválida: estado incorrecto (${estado})`);
  }

  return { id, usuario: usuario.trim(), tipo, prioridad, descripcion: descripcion.trim(), estado };
}

// Clasificación de prioridad
function clasificarPrioridad(prioridad) {
  if (prioridad >= 4) return "Alta";
  if (prioridad >= 2) return "Media";
  return "Baja";
}

// Callback: simula validación externa
function validarConCallback(solicitud, callback) {
  setTimeout(() => {
    if (solicitud.tipo === "software" || solicitud.tipo === "hardware") {
      callback(null, true);
    } else {
      callback(new Error("Tipo de solicitud no reconocido"), false);
    }
  }, 300);
}

// Promesa: simula atención según prioridad
function atenderConPromesa(solicitud) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (solicitud.prioridad < 1 || solicitud.prioridad > 5) {
        reject(new Error("Prioridad inválida en promesa"));
      } else {
        resolve(`Solicitud ${solicitud.id} atendida correctamente (Prioridad ${clasificarPrioridad(solicitud.prioridad)})`);
      }
    }, solicitud.prioridad * 200);
  });
}

// Async/Await: flujo principal
export async function procesarSolicitudesServicio(solicitudes) {
  const resultados = [];

  for (const solicitud of solicitudes) {
    try {
      console.log(`\nValidando solicitud ${solicitud.id}...`);
      const sValida = validarSolicitudServicio(solicitud);

      // Validación con callback
      const callbackOk = await new Promise((resolve) => {
        validarConCallback(sValida, (err, ok) => {
          if (err) {
            console.error(`✖ Solicitud ${sValida.id} rechazada: ${err.message}`);
            return resolve(false);
          }
          return resolve(ok);
        });
      });

      if (!callbackOk) {
        resultados.push({ id: sValida.id, estado: "Rechazada", motivo: "Error de tipo (callback)" });
        continue;
      }

      // Atención con promesa
      try {
        const mensaje = await atenderConPromesa(sValida);
        console.log(`✔ ${mensaje}`);
        resultados.push({ id: sValida.id, estado: "Atendida", motivo: mensaje });
      } catch (err) {
        console.error(`✖ Solicitud ${sValida.id} rechazada: ${err.message}`);
        resultados.push({ id: sValida.id, estado: "Rechazada", motivo: err.message });
      }
    } catch (err) {
      console.error(`✖ Solicitud rechazada por error de validación: ${err.message}`);
      resultados.push({ id: solicitud?.id ?? null, estado: "Rechazada", motivo: err.message });
    }
  }

  return resultados;
}
