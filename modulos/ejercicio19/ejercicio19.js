// ejercicio19.js // <--- Nombre del archivo y propósito general
// Sistema de Validación y Procesamiento de Solicitudes // <--- Título del sistema
// Objetivo: validar, analizar y procesar solicitudes con asincronía, garantizando que errores no bloqueen el programa. // <--- Meta del ejercicio
// Enfoque: funciones puras, inmutabilidad, condicionales lógicos, ciclos sobre requisitos y manejo de errores con try/catch. // <--- Principios aplicados

// -----------------------------
// 1) Validación inicial de datos (función pura)
// -----------------------------

export function validarSolicitud19(s) { // <--- Exporto función pura para validar una solicitud
  if (!s || typeof s !== "object") { // <--- Verifico que exista y sea objeto
    throw new Error("Solicitud inválida: no es un objeto"); // <--- Error controlado si no cumple
  }

  const { id, nombre, tipo, prioridad, estado, requisitos } = s; // <--- Extraigo propiedades esperadas

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) { // <--- Valido id: entero positivo
    throw new Error(`Solicitud inválida: id incorrecto (${id})`); // <--- Error si id no cumple
  }
  if (typeof nombre !== "string" || nombre.trim().length === 0) { // <--- Valido nombre: string no vacío
    throw new Error("Solicitud inválida: nombre vacío"); // <--- Error si nombre vacío
  }
  if (typeof tipo !== "string" || tipo.trim().length === 0) { // <--- Valido tipo: string no vacío
    throw new Error("Solicitud inválida: tipo vacío"); // <--- Error si tipo vacío
  }
  if (typeof prioridad !== "number" || !Number.isInteger(prioridad) || prioridad < 1 || prioridad > 5) { // <--- Valido prioridad: 1–5
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`); // <--- Error si prioridad inválida
  }
  if (typeof estado !== "boolean") { // <--- Valido estado: boolean
    throw new Error("Solicitud inválida: estado debe ser boolean"); // <--- Error si no es boolean
  }
  if (!Array.isArray(requisitos)) { // <--- Valido requisitos: arreglo
    throw new Error("Solicitud inválida: requisitos debe ser un arreglo"); // <--- Error si no es arreglo
  }
  if (requisitos.some((r) => typeof r !== "boolean")) { // <--- Valido cada requisito: boolean
    throw new Error("Solicitud inválida: todos los requisitos deben ser booleanos"); // <--- Error si algún requisito no es boolean
  }

  return { // <--- Retorno copia normalizada (no muta el original)
    id, // <--- id validado
    nombre: nombre.trim(), // <--- nombre normalizado
    tipo: tipo.trim().toLowerCase(), // <--- tipo normalizado
    prioridad, // <--- prioridad validada
    estado, // <--- estado validado
    requisitos: [...requisitos], // <--- copia del arreglo de requisitos (inmutabilidad)
  }; // <--- Cierre del objeto retornado
} // <--- Cierre de la función validarSolicitud19

// -----------------------------
// 2) Análisis lógico de la solicitud (función pura)
// -----------------------------

export function analizarSolicitud19(s) { // <--- Exporto función para analizar reglas internas
  const total = s.requisitos.length; // <--- Total de requisitos
  let cumplidos = 0; // <--- Contador de requisitos cumplidos

  for (const r of s.requisitos) { // <--- Recorro el arreglo de requisitos
    if (r === true) cumplidos++; // <--- Incremento si está cumplido
  }

  const porcentaje = total === 0 ? 0 : Math.round((cumplidos / total) * 100); // <--- Calculo porcentaje de cumplimiento

  // <--- Regla: si prioridad alta y porcentaje bajo, se rechaza
  if (s.prioridad >= 4 && porcentaje < 60) {
    return { puedeContinuar: false, motivo: "Prioridad alta con requisitos insuficientes", porcentaje }; // <--- Decisión: no continúa
  }

  // <--- Regla: si estado inicial es falso (no activo), queda en espera
  if (s.estado === false) {
    return { puedeContinuar: false, motivo: "Estado inicial inactivo", porcentaje }; // <--- Decisión: no continúa
  }

  // <--- Caso normal: puede continuar
  return { puedeContinuar: true, motivo: "Análisis interno aprobado", porcentaje }; // <--- Decisión: continúa
} // <--- Cierre de la función analizarSolicitud19

// -----------------------------
// 3) Asincronía: callback, promesa y async/await
// -----------------------------

// Callback: validación externa inicial simulada
export function validarConCallback19(solicitud, callback) { // <--- Exporto función con callback
  setTimeout(() => { // <--- Simulo retraso
    try { // <--- Protejo con try
      if (solicitud.tipo === "beca" && solicitud.prioridad < 3) { // <--- Regla: tipo "beca" con prioridad baja
        return callback(new Error("Validación externa: prioridad insuficiente para beca"), null); // <--- Error controlado
      }
      return callback(null, { ok: true, detalle: "Validación externa inicial completada" }); // <--- Éxito
    } catch (err) { // <--- Capturo error inesperado
      return callback(err, null); // <--- Retorno error
    }
  }, 250); // <--- 250ms de espera simulada
} // <--- Cierre de la función validarConCallback19

// Promesa: verificación de requisitos críticos
export function verificarConPromesa19(solicitud) { // <--- Exporto función que retorna promesa
  return new Promise((resolve, reject) => { // <--- Creo promesa
    setTimeout(() => { // <--- Simulo retraso
      try { // <--- Protejo con try
        const tieneCritico = solicitud.requisitos.length >= 3 && solicitud.requisitos[0] === true; // <--- Regla: primer requisito crítico cumplido
        if (!tieneCritico && solicitud.prioridad >= 3) { // <--- Si no cumple crítico y prioridad media/alta
          return resolve({ ok: false, detalle: "Requisito crítico no cumplido" }); // <--- Rechazo controlado
        }
        return resolve({ ok: true, detalle: "Verificación de requisitos críticos aprobada" }); // <--- Éxito
      } catch (err) { // <--- Capturo error
        return reject(err); // <--- Rechazo promesa
      }
    }, 300); // <--- 300ms de espera simulada
  }); // <--- Cierre de la promesa
} // <--- Cierre de la función verificarConPromesa19

// Async/Await: resolución final simulada
export async function resolverConAsync19(solicitud) { // <--- Exporto función async
  return new Promise((resolve, reject) => { // <--- Creo promesa
    setTimeout(() => { // <--- Simulo retraso
      const sumaBooleans = solicitud.requisitos.reduce((acc, r) => acc + (r ? 1 : 0), 0); // <--- Sumo requisitos cumplidos
      if (solicitud.prioridad === 5 && sumaBooleans < 3) { // <--- Regla: prioridad máxima exige al menos 3 requisitos
        return reject(new Error("Resolución final: requisitos insuficientes para prioridad máxima")); // <--- Error controlado
      }
      return resolve({ ok: true, detalle: "Resolución final completada con async/await" }); // <--- Éxito
    }, 350); // <--- 350ms de espera simulada
  }); // <--- Cierre de la promesa
} // <--- Cierre de la función resolverConAsync19

// -----------------------------
// 4) Flujo principal con async/await y manejo de errores
// -----------------------------

export async function procesarSolicitudesAcademicas19(solicitudes) { // <--- Exporto función principal
  const validas = []; // <--- Arreglo para solicitudes válidas (nueva estructura)
  const invalidas = []; // <--- Arreglo para solicitudes inválidas (nueva estructura)
  const procesadas = []; // <--- Arreglo para resultados por solicitud (nueva estructura)

  for (const s of solicitudes) { // <--- Recorro el arreglo original (no muta)
    try { // <--- Protejo validación con try/catch
      const v = validarSolicitud19(s); // <--- Valido y normalizo la solicitud
      validas.push(v); // <--- Agrego a válidas
    } catch (err) { // <--- Si falla la validación
      invalidas.push({ id: s?.id ?? null, motivo: err.message }); // <--- Registro inválida con motivo
    } // <--- Cierre del try/catch de validación
  } // <--- Cierre del ciclo de validación inicial

  for (const s of validas) { // <--- Recorro las válidas para procesarlas
    const salida = { // <--- Estructura base de salida por solicitud
      id: s.id, // <--- Identificador de la solicitud
      nombre: s.nombre, // <--- Nombre del solicitante
      tipo: s.tipo, // <--- Tipo de solicitud
      prioridad: s.prioridad, // <--- Prioridad numérica
      estadoFinal: "pendiente", // <--- Estado final inicial
      motivo: "", // <--- Motivo que se llenará según decisiones
      pasos: [], // <--- Registro de pasos asíncronos
      errores: [], // <--- Registro de errores controlados
    }; // <--- Cierre del objeto salida

    try { // <--- Protejo el flujo de cada solicitud
      const analisis = analizarSolicitud19(s); // <--- Aplico análisis lógico interno
      if (!analisis.puedeContinuar) { // <--- Si no puede continuar
        salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
        salida.motivo = `${analisis.motivo} (cumplimiento: ${analisis.porcentaje}%)`; // <--- Motivo personalizado
        procesadas.push(salida); // <--- Registro y continúo
        continue; // <--- Salto al siguiente ciclo
      }

      // Paso 1: callback (validación externa inicial)
      const validacion = await new Promise((resolve) => { // <--- Envuelo callback en promesa para usar await
        validarConCallback19(s, (err, info) => { // <--- Llamo callback
          if (err) { // <--- Si error
            salida.errores.push(err.message); // <--- Registro error
            return resolve({ ok: false }); // <--- Resuelvo como fallo controlado
          }
          salida.pasos.push(info.detalle); // <--- Registro detalle de éxito
          return resolve(info); // <--- Resuelvo éxito
        });
      });
      if (!validacion.ok) { // <--- Si la validación externa falló
        salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
        salida.motivo = "Fallo en validación externa inicial"; // <--- Motivo claro
        procesadas.push(salida); // <--- Registro y continúo
        continue; // <--- Salto al siguiente ciclo
      }

      // Paso 2: promesa (verificación de requisitos críticos)
      let verificacion; // <--- Variable para guardar resultado
      try { // <--- Protejo promesa con try/catch
        verificacion = await verificarConPromesa19(s); // <--- Espero verificación
        salida.pasos.push(verificacion.detalle); // <--- Registro detalle
      } catch (err) { // <--- Si la promesa falla
        salida.errores.push(err.message); // <--- Registro error
        salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
        salida.motivo = "Error en verificación de requisitos críticos"; // <--- Motivo claro
        procesadas.push(salida); // <--- Registro y continúo
        continue; // <--- Salto al siguiente ciclo
      }

      if (!verificacion.ok) { // <--- Si verificación no aprueba
        salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
        salida.motivo = verificacion.detalle; // <--- Motivo desde verificación
        procesadas.push(salida); // <--- Registro y continúo
        continue; // <--- Salto al siguiente ciclo
      }

      // Paso 3: async/await (resolución final)
      try { // <--- Protejo resolución final
        const resolucion = await resolverConAsync19(s); // <--- Espero resolución
        salida.pasos.push(resolucion.detalle); // <--- Registro detalle
        salida.estadoFinal = "aprobada"; // <--- Decisión: aprobada
        salida.motivo = "Solicitud aprobada y procesada correctamente"; // <--- Motivo claro
      } catch (err) { // <--- Si falla resolución final
        salida.errores.push(err.message); // <--- Registro error
        salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
        salida.motivo = "Error en resolución final"; // <--- Motivo claro
      }
    } catch (err) { // <--- Capturo cualquier error inesperado del flujo
      salida.errores.push(err.message); // <--- Registro error
      salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
      salida.motivo = "Error inesperado en el flujo"; // <--- Motivo claro
    } // <--- Cierre del try/catch del flujo por solicitud

    procesadas.push(salida); // <--- Agrego el resultado de la solicitud al listado
  } // <--- Cierre del ciclo de procesamiento

  const resumen = { // <--- Construyo el resumen general
    total: solicitudes.length, // <--- Total de solicitudes recibidas
    aprobadas: procesadas.filter((p) => p.estadoFinal === "aprobada").length, // <--- Conteo de aprobadas
    rechazadas: procesadas.filter((p) => p.estadoFinal === "rechazada").length + invalidas.length, // <--- Conteo de rechazadas + inválidas
    errores: invalidas.length, // <--- Errores controlados (inválidas)
  }; // <--- Cierre del objeto resumen

  return { resumen, invalidas, procesadas }; // <--- Retorno estructura final para impresión
} // <--- Cierre de la función procesarSolicitudesAcademicas19
