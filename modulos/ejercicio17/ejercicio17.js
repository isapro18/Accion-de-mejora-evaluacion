// ejercicio17.js // <--- Nombre del archivo y propósito general
// Sistema de Solicitud de Ingresos // <--- Título del sistema
// Objetivo: validar, evaluar y procesar solicitudes con promesas asíncronas sin bloquear el flujo. // <--- Meta del ejercicio
// Enfoque: inmutabilidad, funciones puras, condicionales compuestos y manejo de errores controlado. // <--- Principios aplicados

// -----------------------------
// 1) Validación de datos (función pura)
// -----------------------------

export function validarSolicitud17(s) { // <--- Exporto función pura para validar una solicitud
  if (!s || typeof s !== "object") { // <--- Verifico que exista y sea un objeto
    throw new Error("Solicitud inválida: no es un objeto"); // <--- Error controlado si no cumple
  }

  const { id, valor, estado, indicador } = s; // <--- Extraigo propiedades esperadas

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) { // <--- Valido id: entero positivo
    throw new Error(`Solicitud inválida: id incorrecto (${id})`); // <--- Error si id no cumple
  }
  if (typeof valor !== "number" || Number.isNaN(valor)) { // <--- Valido valor: numérico real
    throw new Error("Solicitud inválida: valor no numérico"); // <--- Error si valor no es número
  }
  if (typeof estado !== "string" || estado.trim().length === 0) { // <--- Valido estado: string no vacío
    throw new Error("Solicitud inválida: estado vacío"); // <--- Error si estado vacío
  }
  if (typeof indicador !== "boolean") { // <--- Valido indicador: booleano
    throw new Error("Solicitud inválida: indicador debe ser boolean"); // <--- Error si no es boolean
  }

  return { // <--- Retorno copia normalizada (no muta el original)
    id, // <--- id tal cual validado
    valor, // <--- valor tal cual validado
    estado: estado.trim().toLowerCase(), // <--- normalizo estado a minúsculas y sin espacios
    indicador, // <--- indicador booleano
  }; // <--- Cierre del objeto retornado
} // <--- Cierre de la función validarSolicitud17

// -----------------------------
// 2) Promesa de validación externa simulada
// -----------------------------

export function validarExterna17(solicitud) { // <--- Exporto función que simula validación externa con promesa
  return new Promise((resolve, reject) => { // <--- Creo y retorno una promesa
    setTimeout(() => { // <--- Simulo tiempo de respuesta externa
      try { // <--- Protejo con try para capturar errores internos
        if (solicitud.valor < 100) { // <--- Regla: valor insuficiente
          return resolve({ ok: false, motivo: "Valor insuficiente" }); // <--- Resuelvo como rechazo controlado
        }
        if (solicitud.estado === "bloqueado") { // <--- Regla: estado bloqueado
          return reject(new Error("Estado bloqueado detectado")); // <--- Rechazo con error (simula fallo externo)
        }
        return resolve({ ok: true, motivo: "Validación externa aprobada" }); // <--- Caso exitoso
      } catch (err) { // <--- Capturo cualquier excepción
        return reject(err); // <--- Rechazo la promesa con el error
      }
    }, 300); // <--- 300ms de espera simulada
  }); // <--- Cierre de la promesa
} // <--- Cierre de la función validarExterna17

// -----------------------------
// 3) Orquestador principal (async/await + try/catch)
// -----------------------------

export async function procesarSolicitudesIngresos17(solicitudes) { // <--- Exporto función principal asíncrona
  const validas = []; // <--- Arreglo para solicitudes válidas (nueva estructura)
  const invalidas = []; // <--- Arreglo para solicitudes inválidas (nueva estructura)
  const procesadas = []; // <--- Arreglo para resultados por solicitud (nueva estructura)

  for (const s of solicitudes) { // <--- Recorro el arreglo original con ciclo (no muta)
    try { // <--- Protejo validación con try/catch
      const v = validarSolicitud17(s); // <--- Valido y normalizo la solicitud
      validas.push(v); // <--- Agrego a válidas
    } catch (err) { // <--- Si falla la validación
      invalidas.push({ id: s?.id ?? null, motivo: err.message }); // <--- Registro inválida con motivo
    } // <--- Cierre del try/catch de validación
  } // <--- Cierre del ciclo de validación inicial

  for (const s of validas) { // <--- Recorro las válidas para procesarlas
    const salida = { // <--- Estructura base de salida por solicitud
      id: s.id, // <--- Identificador de la solicitud
      estadoFinal: "pendiente", // <--- Estado inicial del procesamiento
      motivo: "", // <--- Motivo que se llenará según decisiones
    }; // <--- Cierre del objeto salida

    try { // <--- Protejo el flujo de cada solicitud
      if (!s.indicador && s.valor < 500) { // <--- Condicional compuesto interno
        salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
        salida.motivo = "Indicador falso y valor bajo"; // <--- Motivo personalizado
        procesadas.push(salida); // <--- Registro y continúo con la siguiente
        continue; // <--- Salto al siguiente ciclo
      } // <--- Cierre del condicional interno

      try { // <--- Manejo de la promesa externa con try/catch
        const resultado = await validarExterna17(s); // <--- Espero la validación externa
        if (!resultado.ok) { // <--- Si la validación externa no aprueba
          salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
          salida.motivo = resultado.motivo; // <--- Motivo desde la validación externa
        } else { // <--- Si aprueba
          salida.estadoFinal = "aprobada"; // <--- Decisión: aprobada
          salida.motivo = resultado.motivo; // <--- Motivo desde la validación externa
        } // <--- Cierre del if/else de resultado externo
      } catch (err) { // <--- Si la promesa externa falla
        salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
        salida.motivo = `Error externo: ${err.message}`; // <--- Motivo claro y personalizado
      } // <--- Cierre del try/catch de promesa externa
    } catch (err) { // <--- Capturo cualquier error inesperado del flujo
      salida.estadoFinal = "rechazada"; // <--- Decisión: rechazada
      salida.motivo = `Error inesperado: ${err.message}`; // <--- Motivo claro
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
} // <--- Cierre de la función procesarSolicitudesIngresos17
