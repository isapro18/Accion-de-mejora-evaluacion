// ejercicio4.js
// Sistema de Validación y Procesamiento de Solicitudes Académicas
// Valido datos, analizo requisitos y proceso con asincronía (callback, promesa, async/await), controlando errores.

// -----------------------------
// 1) Validación de datos de entrada
// -----------------------------

export function validarSolicitudAcademica(solicitud) {
  // <--- Verifico que la solicitud exista y sea un objeto
  if (!solicitud || typeof solicitud !== "object") {
    throw new Error("Solicitud inválida: no es un objeto");
  }

  // <--- Extraigo propiedades esperadas de la solicitud
  const { id, nombre, tipo, prioridad, estado, requisitos } = solicitud;

  // <--- Valido id: número entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }

  // <--- Valido nombre: string no vacío
  if (typeof nombre !== "string" || nombre.trim().length === 0) {
    throw new Error("Solicitud inválida: nombre vacío");
  }

  // <--- Valido tipo: string no vacío
  if (typeof tipo !== "string" || tipo.trim().length === 0) {
    throw new Error("Solicitud inválida: tipo vacío");
  }

  // <--- Valido prioridad: entero entre 1 y 5
  if (typeof prioridad !== "number" || !Number.isInteger(prioridad) || prioridad < 1 || prioridad > 5) {
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`);
  }

  // <--- Valido estado: boolean
  if (typeof estado !== "boolean") {
    throw new Error("Solicitud inválida: estado debe ser boolean");
  }

  // <--- Valido requisitos: debe ser un arreglo
  if (!Array.isArray(requisitos)) {
    throw new Error("Solicitud inválida: requisitos debe ser un arreglo");
  }

  // <--- Retorno copia normalizada (no muta el original)
  return {
    id, // <--- Mantengo el id tal cual
    nombre: nombre.trim(), // <--- Normalizo nombre quitando espacios
    tipo: tipo.trim(), // <--- Normalizo tipo quitando espacios
    prioridad, // <--- Mantengo prioridad validada
    estado, // <--- Mantengo estado validado
    requisitos, // <--- Mantengo arreglo de requisitos
  };
}

// -----------------------------
// 2) Lógica de requisitos con callback
// -----------------------------

function validarRequisitosCallback(requisitos, callback) {
  // <--- Simulo asincronía con setTimeout
  setTimeout(() => {
    // <--- Verifico que todos los requisitos sean true
    const todosCumplidos = requisitos.every((r) => r === true);
    // <--- Si todos están cumplidos, retorno éxito por callback
    if (todosCumplidos) {
      return callback(null, true);
    }
    // <--- Si alguno falla, retorno error controlado por callback
    return callback(new Error("No todos los requisitos fueron cumplidos"), false);
  }, 300); // <--- 300ms de espera simulada
}

// -----------------------------
// 3) Procesamiento con promesa según prioridad
// -----------------------------

function procesarConPromesa(solicitud) {
  // <--- Retorno una promesa para simular procesamiento externo
  return new Promise((resolve, reject) => {
    // <--- Simulo tiempo de atención proporcional a la prioridad
    setTimeout(() => {
      // <--- Si prioridad está fuera de rango, rechazo la promesa
      if (solicitud.prioridad < 1 || solicitud.prioridad > 5) {
        return reject(new Error("Prioridad inválida en promesa"));
      }
      // <--- Clasifico y construyo mensaje según prioridad
      if (solicitud.prioridad >= 4) {
        return resolve(`Solicitud ${solicitud.id} aprobada y procesada (Alta prioridad)`);
      }
      if (solicitud.prioridad >= 2) {
        return resolve(`Solicitud ${solicitud.id} aprobada y procesada (Media prioridad)`);
      }
      // <--- Caso prioridad 1: baja prioridad
      return resolve(`Solicitud ${solicitud.id} aprobada y procesada (Baja prioridad)`);
    }, solicitud.prioridad * 200); // <--- Tiempo: prioridad * 200ms
  });
}

// -----------------------------
// 4) Flujo principal con async/await
// -----------------------------

export async function procesarSolicitudesAcademicas(solicitudes) {
  // <--- Creo arreglo de resultados para no mutar la entrada
  const resultados = [];

  // <--- Recorro secuencialmente para mantener trazabilidad
  for (const solicitud of solicitudes) {
    try {
      // <--- Informo inicio de validación
      console.log(`\nValidando solicitud ${solicitud?.id ?? "sin id"}...`);

      // <--- Valido y normalizo la solicitud (puede lanzar error)
      const sValida = validarSolicitudAcademica(solicitud);

      // <--- Valido requisitos usando callback, envuelto en una promesa para await
      const requisitosOk = await new Promise((resolve) => {
        validarRequisitosCallback(sValida.requisitos, (err, ok) => {
          // <--- Si hay error en requisitos, registro y resuelvo false
          if (err) {
            console.error(`✖ Solicitud ${sValida.id} rechazada: ${err.message}`);
            return resolve(false);
          }
          // <--- Si todo bien, resuelvo true
          return resolve(ok);
        });
      });

      // <--- Si requisitos no están completos, rechazo controlado y continúo
      if (!requisitosOk) {
        resultados.push({
          id: sValida.id, // <--- Identificador de la solicitud
          estado: "Rechazada", // <--- Estado final por requisitos incompletos
          motivo: "Requisitos incompletos", // <--- Motivo claro
        });
        continue; // <--- Paso a la siguiente solicitud sin bloquear
      }

      // <--- Intento procesar con promesa (puede resolver o rechazar)
      try {
        // <--- Espero el resultado de procesamiento
        const mensaje = await procesarConPromesa(sValida);
        // <--- Informo éxito en terminal
        console.log(`✔ ${mensaje}`);
        // <--- Registro salida aprobada
        resultados.push({
          id: sValida.id, // <--- Identificador
          estado: "Aprobada", // <--- Estado final aprobado
          motivo: mensaje, // <--- Mensaje detallado
        });
      } catch (err) {
        // <--- Si la promesa rechaza, informo y registro rechazo
        console.error(`✖ Solicitud ${sValida.id} rechazada: ${err.message}`);
        resultados.push({
          id: sValida.id, // <--- Identificador
          estado: "Rechazada", // <--- Estado final rechazado
          motivo: err.message, // <--- Motivo del rechazo
        });
      }
    } catch (err) {
      // <--- Capturo errores de validación inicial sin bloquear el sistema
      console.error(`✖ Solicitud rechazada por error de validación: ${err.message}`);
      resultados.push({
        id: solicitud?.id ?? null, // <--- Intento mostrar id si existe
        estado: "Rechazada", // <--- Estado final rechazado
        motivo: err.message, // <--- Motivo del error de validación
      });
    }
  }

  // <--- Retorno el arreglo de resultados para impresión en app.js
  return resultados;
}
