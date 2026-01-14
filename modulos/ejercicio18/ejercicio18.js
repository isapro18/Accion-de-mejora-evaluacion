// ejercicio18.js // <--- Nombre del archivo para identificar el módulo en el proyecto
// Sistema de Gestión de Solicitudes de Soporte // <--- Título del sistema que estamos implementando
// Objetivo: validar, clasificar y procesar solicitudes con asincronía, garantizando inmutabilidad y manejo de errores. // <--- Meta clara del ejercicio
// Enfoque: funciones puras, operadores modernos, ciclos y condicionales, asincronía variada y mensajes claros. // <--- Principios y técnicas usadas

// -----------------------------
// 1) Validación de datos (función pura) // <--- Sección dedicada a validar la estructura y tipos de cada solicitud
// -----------------------------

export function validarSolicitud18(s) { // <--- Exporto función pura que valida una solicitud individual
  // Verifico que exista y sea objeto
  if (!s || typeof s !== "object") { // <--- Si no hay objeto o no es de tipo objeto, lanzo error controlado
    throw new Error("Solicitud inválida: no es un objeto"); // <--- Mensaje claro para el usuario
  }

  // Extraigo propiedades esperadas
  const { id, usuario, tipo, prioridad, estado } = s; // <--- Desestructuro para trabajar con variables locales

  // Valido id: entero positivo
  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) { // <--- Reglas: número entero y mayor a 0
    throw new Error(`Solicitud inválida: id incorrecto (${id})`); // <--- Error con detalle del valor recibido
  }

  // Valido usuario: string no vacío
  if (typeof usuario !== "string" || usuario.trim().length === 0) { // <--- Debe ser texto y no estar vacío
    throw new Error("Solicitud inválida: usuario vacío"); // <--- Mensaje específico
  }

  // Valido tipo: hardware | software | red
  const tiposPermitidos = ["hardware", "software", "red"]; // <--- Lista de tipos válidos
  if (typeof tipo !== "string" || !tiposPermitidos.includes(tipo.trim().toLowerCase())) { // <--- Normalizo y verifico inclusión
    throw new Error(`Solicitud inválida: tipo no permitido (${tipo})`); // <--- Error con el tipo recibido
  }

  // Valido prioridad: entero 1–5
  if (typeof prioridad !== "number" || !Number.isInteger(prioridad) || prioridad < 1 || prioridad > 5) { // <--- Rango permitido
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`); // <--- Mensaje con el valor inválido
  }

  // Valido estado inicial
  if (estado !== "pendiente") { // <--- El estado inicial debe ser exactamente "pendiente"
    throw new Error(`Solicitud inválida: estado inicial incorrecto (${estado})`); // <--- Error si no coincide
  }

  // Retorno copia normalizada (inmutabilidad)
  return { // <--- Devuelvo un nuevo objeto, no modifico el original
    id, // <--- id validado
    usuario: usuario.trim(), // <--- Normalizo espacios del usuario
    tipo: tipo.trim().toLowerCase(), // <--- Normalizo tipo a minúsculas
    prioridad, // <--- prioridad validada
    estado, // <--- estado validado
  }; // <--- Cierro el objeto retornado
} // <--- Cierro la función validarSolicitud18

// -----------------------------
// 2) Clasificación por prioridad (función pura) // <--- Sección para convertir prioridad numérica a etiqueta
// -----------------------------

export function clasificarPrioridad18(nivel) { // <--- Exporto función pura que clasifica la prioridad
  if (nivel >= 4) return "Alta"; // Alta si 4–5 // <--- Regla: prioridades 4 y 5 son altas
  if (nivel >= 2) return "Media"; // Media si 2–3 // <--- Regla: prioridades 2 y 3 son medias
  return "Baja"; // Baja si 1 // <--- Regla: prioridad 1 es baja
} // <--- Cierro la función clasificarPrioridad18

// -----------------------------
// 3) Procesamiento inmutable y control de flujo // <--- Sección para asignar estados sin mutar el original
// -----------------------------

export function asignarEstado18(solicitud) { // <--- Exporto función pura que asigna un nuevo estado
  let nuevoEstado = "en_proceso"; // Estado por defecto // <--- Por defecto, toda solicitud válida pasa a "en_proceso"
  if (solicitud.prioridad >= 4) { // <--- Si la prioridad es alta (4 o 5)
    nuevoEstado = "escalado"; // Escalado si prioridad alta // <--- Se marca como "escalado"
  }
  return { ...solicitud, estado: nuevoEstado }; // Retorno copia con nuevo estado (inmutabilidad) // <--- Uso spread para no mutar
} // <--- Cierro la función asignarEstado18

// -----------------------------
// 4) Asincronía: callback, promesa y async/await // <--- Sección que simula procesos externos con diferentes estilos
// -----------------------------

// Callback: simulación de envío inicial
export function enviarCallback18(solicitud, callback) { // <--- Exporto función que usa callback
  setTimeout(() => { // <--- Simulo un retraso de red
    try { // <--- Protejo el bloque con try/catch
      if (solicitud.tipo === "hardware" && solicitud.prioridad === 1) { // <--- Regla: hardware con prioridad 1 se rechaza
        return callback(new Error("Solicitud de hardware con prioridad baja rechazada"), null); // <--- Retorno error al callback
      }
      return callback(null, { ok: true, detalle: "Solicitud enviada por callback" }); // <--- Éxito: retorno objeto con ok y detalle
    } catch (err) { // <--- Capturo cualquier error inesperado
      return callback(err, null); // <--- Paso el error al callback
    }
  }, 200); // <--- 200ms de retraso simulado
} // <--- Cierro la función enviarCallback18

// Promesa: simulación de verificación externa
export function verificarPromesa18(solicitud) { // <--- Exporto función que retorna una promesa
  return new Promise((resolve, reject) => { // <--- Creo la promesa
    setTimeout(() => { // <--- Simulo retraso
      try { // <--- Protejo con try/catch
        if (solicitud.tipo === "red" && solicitud.prioridad < 3) { // <--- Regla: red con prioridad menor a 3 no pasa
          return resolve({ ok: false, detalle: "Solicitud de red con prioridad insuficiente" }); // <--- Resuelvo con ok:false y detalle
        }
        return resolve({ ok: true, detalle: "Solicitud verificada por promesa" }); // <--- Éxito: ok:true y detalle
      } catch (err) { // <--- Capturo error inesperado
        return reject(err); // <--- Rechazo la promesa con el error
      }
    }, 300); // <--- 300ms de retraso simulado
  }); // <--- Cierro la promesa
} // <--- Cierro la función verificarPromesa18

// Async/Await: simulación de resolución final
export async function resolverAsync18(solicitud) { // <--- Exporto función async para resolución final
  return new Promise((resolve, reject) => { // <--- Retorno una promesa para poder await
    setTimeout(() => { // <--- Simulo retraso
      if (solicitud.tipo === "software" && solicitud.prioridad < 2) { // <--- Regla: software con prioridad menor a 2 se rechaza
        return reject(new Error("Solicitud de software con prioridad demasiado baja")); // <--- Rechazo con error controlado
      }
      return resolve({ ok: true, detalle: "Solicitud resuelta con async/await" }); // <--- Éxito: ok:true y detalle
    }, 400); // <--- 400ms de retraso simulado
  }); // <--- Cierro la promesa
} // <--- Cierro la función resolverAsync18

// -----------------------------
// 5) Flujo principal con async/await // <--- Orquestación completa del proceso, sin bloquear ante errores
// -----------------------------

export async function procesarSolicitudesSoporte18(solicitudes) { // <--- Exporto función principal que recibe un arreglo de solicitudes
  const validas = [];   // Arreglo de válidas // <--- Donde guardo copias validadas y con estado asignado
  const invalidas = []; // Arreglo de inválidas // <--- Donde registro errores de validación
  const procesadas = []; // Arreglo de resultados // <--- Donde acumulo el resultado final por solicitud

  // Validación inicial
  for (const s of solicitudes) { // <--- Recorro el arreglo original sin mutarlo
    try { // <--- Protejo cada validación con try/catch
      const v = validarSolicitud18(s); // <--- Valido estructura y tipos
      const c = asignarEstado18(v); // <--- Asigno estado inicial según prioridad
      validas.push(c); // <--- Agrego la copia validada y con estado al arreglo de válidas
    } catch (err) { // <--- Si falla la validación
      invalidas.push({ id: s?.id ?? null, motivo: err.message }); // <--- Registro el id (si existe) y el motivo del error
    }
  }

  // Procesamiento de válidas
  for (const s of validas) { // <--- Recorro solo las solicitudes válidas
    const salida = { // <--- Estructura base del resultado por solicitud
      id: s.id, // <--- Identificador de la solicitud
      usuario: s.usuario, // <--- Usuario solicitante
      tipo: s.tipo, // <--- Tipo de solicitud
      prioridad: clasificarPrioridad18(s.prioridad), // <--- Clasificación textual de la prioridad
      estado: s.estado, // <--- Estado actual (en_proceso o escalado)
      detalle: "", // <--- Mensaje final del resultado
      pasos: [], // <--- Registro de pasos exitosos
      errores: [], // <--- Registro de errores ocurridos
    }; // <--- Cierro el objeto salida

    try { // <--- Protejo el flujo completo de la solicitud
      // Paso 1: callback
      const envio = await new Promise((resolve) => { // <--- Envuelo el callback en una promesa para usar await
        enviarCallback18(s, (err, info) => { // <--- Llamo al callback con la solicitud
          if (err) { // <--- Si hubo error en el callback
            salida.errores.push(err.message); // <--- Registro el mensaje de error
            return resolve({ ok: false }); // <--- Resuelvo como fallo controlado
          }
          salida.pasos.push(info.detalle); // <--- Registro el detalle del paso exitoso
          return resolve(info); // <--- Resuelvo con el objeto de éxito
        });
      });
      if (!envio.ok) { // <--- Si el envío inicial no fue ok
        salida.estado = "rechazada"; // <--- Marco la solicitud como rechazada
        salida.detalle = "Fallo en envío inicial"; // <--- Explico el motivo
        procesadas.push(salida); // <--- Guardo el resultado y paso a la siguiente
        continue; // <--- Continúo con la siguiente solicitud
      }

      // Paso 2: promesa
      let verificacion; // <--- Variable para guardar el resultado de la promesa
      try { // <--- Protejo la llamada a la promesa
        verificacion = await verificarPromesa18(s); // <--- Espero la verificación externa
        salida.pasos.push(verificacion.detalle); // <--- Registro el detalle del paso
      } catch (err) { // <--- Si la promesa falla (reject)
        salida.errores.push(err.message); // <--- Registro el error
        salida.estado = "rechazada"; // <--- Marco como rechazada
        salida.detalle = "Error en verificación externa"; // <--- Motivo claro
        procesadas.push(salida); // <--- Guardo y continúo
        continue; // <--- Siguiente solicitud
      }

      if (!verificacion.ok) { // <--- Si la verificación externa no aprueba
        salida.estado = "rechazada"; // <--- Marco como rechazada
        salida.detalle = verificacion.detalle; // <--- Uso el detalle devuelto por la verificación
        procesadas.push(salida); // <--- Guardo y continúo
        continue; // <--- Siguiente solicitud
      }

      // Paso 3: async/await
      try { // <--- Protejo la resolución final
        const resolucion = await resolverAsync18(s); // <--- Espero la resolución final
        salida.pasos.push(resolucion.detalle); // <--- Registro el detalle del éxito
        salida.estado = "procesada"; // <--- Marco como procesada correctamente
        salida.detalle = "Solicitud atendida correctamente"; // <--- Mensaje final de éxito
      } catch (err) { // <--- Si falla la resolución final
        salida.errores.push(err.message); // <--- Registro el error
        salida.estado = "rechazada"; // <--- Marco como rechazada
        salida.detalle = "Error en resolución final"; // <--- Motivo claro
      }
    } catch (err) { // <--- Capturo cualquier error inesperado del flujo
      salida.errores.push(err.message); // <--- Registro el error inesperado
      salida.estado = "rechazada"; // <--- Marco como rechazada
      salida.detalle = "Error inesperado en el flujo"; // <--- Motivo claro
    }

    procesadas.push(salida); // <--- Agrego el resultado de esta solicitud al arreglo de procesadas
  }

  const resumen = { // <--- Construyo el resumen general del proceso
    total: solicitudes.length, // <--- Total de solicitudes recibidas
    validas: validas.length, // <--- Cantidad de solicitudes válidas
    invalidas: invalidas.length, // <--- Cantidad de solicitudes inválidas
    procesadas: procesadas.length, // <--- Cantidad de solicitudes procesadas (exitosas o rechazadas)
  }; // <--- Cierro el objeto resumen

  return { resumen, invalidas, procesadas }; // <--- Retorno estructura final para impresión en terminal
} // <--- Cierro la función principal procesarSolicitudesSoporte18
