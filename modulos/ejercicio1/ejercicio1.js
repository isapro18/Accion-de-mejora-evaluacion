// ejercicio1.js
// Sistema de Gestión lógica de solicitudes de soporte técnico
// Aquí implemento validaciones, reglas lógicas, asincronía con callbacks, promesas y control con async/await.
// Garantizo que los errores sean controlados y no bloqueen el flujo general.

// -----------------------------
// 1) Validación de datos de entrada
// -----------------------------

/**
 * Valido una solicitud de soporte con reglas mínimas.
 * - id: entero positivo
 * - area: string no vacío
 * - nivelUrgencia: entero 1..5
 * - descripcion: string no vacío
 * - reportadoPorSistema: boolean
 * - intentosPrevios: entero >= 0
 */
export function validarSolicitud(solicitud) {
  // <--- Verifico que el objeto exista
  if (!solicitud || typeof solicitud !== "object") {
    throw new Error("Validación: la solicitud no es un objeto válido");
  }

  // <--- Extraigo propiedades con defaults para evitar undefined
  const {
    id,
    area,
    nivelUrgencia,
    descripcion,
    reportadoPorSistema,
    intentosPrevios,
  } = solicitud;

  // <--- Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    throw new Error(`Validación: id inválido (recibido: ${id})`);
  }

  // <--- Valido area: string no vacío
  if (typeof area !== "string" || area.trim().length === 0) {
    throw new Error(`Validación: área inválida (recibido: ${area})`);
  }

  // <--- Valido nivelUrgencia: entero entre 1 y 5
  if (
    typeof nivelUrgencia !== "number" ||
    !Number.isInteger(nivelUrgencia) ||
    nivelUrgencia < 1 ||
    nivelUrgencia > 5
  ) {
    throw new Error(
      `Validación: nivelUrgencia inválido (recibido: ${nivelUrgencia})`
    );
  }

  // <--- Valido descripcion: string no vacío
  if (typeof descripcion !== "string" || descripcion.trim().length === 0) {
    throw new Error(`Validación: descripción inválida (recibido: ${descripcion})`);
  }

  // <--- Valido reportadoPorSistema: boolean
  if (typeof reportadoPorSistema !== "boolean") {
    throw new Error(
      `Validación: reportadoPorSistema debe ser boolean (recibido: ${reportadoPorSistema})`
    );
  }

  // <--- Valido intentosPrevios: entero >= 0
  if (
    typeof intentosPrevios !== "number" ||
    !Number.isInteger(intentosPrevios) ||
    intentosPrevios < 0
  ) {
    throw new Error(
      `Validación: intentosPrevios inválido (recibido: ${intentosPrevios})`
    );
  }

  // <--- Si todo está bien, retorno una copia inmutable (no muta el original)
  return {
    id,
    area: area.trim().toLowerCase(), // <--- Normalizo área para reglas lógicas
    nivelUrgencia,
    descripcion: descripcion.trim(),
    reportadoPorSistema,
    intentosPrevios,
  };
}

// -----------------------------
// 2) Reglas lógicas y asincronía
// -----------------------------

/**
 * Callback: intento de resolución automática.
 * Regla: si fue reportado por sistema y nivelUrgencia <= 2, intento resolver automáticamente.
 * Simulo tiempo y posible fallo.
 */
function resolverAutomaticamente(solicitud, callback) {
  // <--- Simulo asincronía con setTimeout
  setTimeout(() => {
    try {
      // <--- Condición compuesta para auto-resolución
      const puedeAuto =
        solicitud.reportadoPorSistema === true && solicitud.nivelUrgencia <= 2;

      if (!puedeAuto) {
        // <--- Si no aplica auto-resolución, retorno null como error y false como resultado
        return callback(null, { autoResuelto: false, motivo: "No aplica auto-resolución" });
      }

      // <--- Simulo posible fallo aleatorio controlado
      const fallo = Math.random() < 0.1; // <--- 10% de fallo simulado
      if (fallo) {
        // <--- Retorno error controlado en el callback
        return callback(
          new Error("Auto-resolución falló por un error interno simulado"),
          null
        );
      }

      // <--- Éxito: auto-resuelto
      return callback(null, { autoResuelto: true, motivo: "Resuelto automáticamente" });
    } catch (err) {
      // <--- Capturo cualquier excepción y la paso al callback
      return callback(err, null);
    }
  }, 300); // <--- 300ms de espera simulada
}

/**
 * Promesa: decisión de cola de espera.
 * Regla: si nivelUrgencia <= 3 y no fue auto-resuelto, va a espera; si >3, se atiende.
 * También rechazo si intentosPrevios > 5 (regla de rechazo automático).
 */
function decidirColaOAtencion(solicitud, autoResuelto) {
  // <--- Retorno una promesa para encadenar decisiones
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        // <--- Regla de rechazo automático por demasiados intentos
        if (solicitud.intentosPrevios > 5) {
          return reject(
            new Error(
              "Rechazo automático: demasiados intentos previos sin solución"
            )
          );
        }

        // <--- Si ya fue auto-resuelto, marco atendida
        if (autoResuelto === true) {
          return resolve({ estado: "Atendida", via: "Automática" });
        }

        // <--- Decisión por urgencia
        if (solicitud.nivelUrgencia > 3) {
          // <--- Alta urgencia: atender inmediatamente
          return resolve({ estado: "Atendida", via: "Prioritaria" });
        } else {
          // <--- Baja/Media urgencia: pasa a espera
          return resolve({ estado: "En espera", via: "Cola" });
        }
      } catch (err) {
        // <--- Rechazo por cualquier excepción
        return reject(err);
      }
    }, 400); // <--- 400ms de espera simulada
  });
}

/**
 * Regla adicional: rechazo por área no soportada.
 * Áreas válidas: infraestructura, desarrollo, administración.
 */
function validarAreaSoportada(area) {
  // <--- Lista inmutable de áreas soportadas
  const soportadas = ["infraestructura", "desarrollo", "administración"];
  // <--- Verifico si el área está incluida
  return soportadas.includes(area);
}

// -----------------------------
// 3) Flujo principal con async/await
// -----------------------------

/**
 * Proceso principal: analiza un conjunto de solicitudes de forma secuencial y asincrónica.
 * - Valida cada solicitud
 * - Intenta auto-resolver (callback)
 * - Decide cola/atención (promesa)
 * - Aplica reglas adicionales (área soportada, intentos)
 * - Maneja errores con try/catch sin bloquear el sistema
 */
export async function procesarSolicitudes(solicitudes) {
  // <--- Resultados finales: nueva estructura para no mutar el arreglo original
  const resultados = []; // <--- Acumulo estados finales por solicitud

  // <--- Recorro secuencialmente (for...of) para control ordenado
  for (const solicitud of solicitudes) {
    // <--- Estructura base de salida por cada solicitud
    const salida = {
      id: solicitud?.id ?? null, // <--- Uso nullish para evitar undefined
      estado: "Desconocido", // <--- Se actualizará según reglas
      via: null, // <--- Cómo se resolvió
      mensajes: [], // <--- Trazo del proceso
      errores: [], // <--- Errores controlados
    };

    try {
      // <--- 1) Validación
      const sValida = validarSolicitud(solicitud); // <--- Retorna copia normalizada
      salida.mensajes.push("Validación: datos correctos");

      // <--- 2) Regla de área soportada
      if (!validarAreaSoportada(sValida.area)) {
        // <--- Área no soportada: rechazo controlado
        salida.estado = "Rechazada";
        salida.via = "Regla de negocio";
        salida.errores.push(`Área no soportada: ${sValida.area}`);
        resultados.push(salida); // <--- Agrego salida y continúo sin bloquear
        continue; // <--- Paso a la siguiente solicitud
      }

      // <--- 3) Intento de auto-resolución (callback)
      const auto = await new Promise((resolve) => {
        // <--- Envoltorio para usar callback dentro de await
        resolverAutomaticamente(sValida, (err, resultado) => {
          if (err) {
            // <--- Error controlado en auto-resolución
            salida.errores.push(`Auto-resolución: ${err.message}`);
            salida.mensajes.push("Auto-resolución: fallo controlado");
            return resolve({ autoResuelto: false, motivo: "Fallo en auto" });
          }
          // <--- Éxito o no aplica
          salida.mensajes.push(`Auto-resolución: ${resultado.motivo}`);
          return resolve(resultado);
        });
      });

      // <--- 4) Decisión de cola o atención (promesa)
      const decision = await decidirColaOAtencion(sValida, auto.autoResuelto);
      salida.estado = decision.estado; // <--- Actualizo estado final
      salida.via = decision.via; // <--- Marco la vía
      salida.mensajes.push(`Decisión: ${decision.estado} vía ${decision.via}`);

    } catch (err) {
      // <--- Capturo cualquier error del flujo (validación o promesas)
      salida.estado = "Rechazada"; // <--- Estado controlado ante error
      salida.via = "Error controlado"; // <--- Indico que fue por error
      salida.errores.push(err.message); // <--- Mensaje claro
      salida.mensajes.push("Proceso: error capturado sin bloquear");
    }

    // <--- Agrego salida final para esta solicitud
    resultados.push(salida);
  }

  // <--- Retorno todos los resultados para mostrarlos en app.js
  return resultados;
}
