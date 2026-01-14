// ejercicio20.js // <--- Nombre del archivo
// Sistema de Procesos y Validación de Operaciones // <--- Título del sistema
// Objetivo: validar, procesar y clasificar solicitudes operativas con asincronía y manejo de errores controlado. // <--- Meta
// Enfoque: funciones puras, inmutabilidad, condicionales lógicos, asincronía con callback, promesa y async/await. // <--- Principios

// -----------------------------
// 1) Validación de datos
// -----------------------------

export function validarSolicitud20(s) { // <--- Función para validar una solicitud
  if (!s || typeof s !== "object") { // <--- Verifico que sea objeto
    throw new Error("Solicitud inválida: no es un objeto"); // <--- Error controlado
  }

  const { id, tipo, valor, estado, prioridad } = s; // <--- Extraigo propiedades

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) { // <--- Valido id
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }
  if (typeof tipo !== "string" || tipo.trim().length === 0) { // <--- Valido tipo
    throw new Error("Solicitud inválida: tipo vacío");
  }
  if (typeof valor !== "number" || Number.isNaN(valor)) { // <--- Valido valor
    throw new Error("Solicitud inválida: valor no numérico");
  }
  if (!(typeof estado === "boolean" || typeof estado === "string")) { // <--- Valido estado
    throw new Error("Solicitud inválida: estado debe ser boolean o string");
  }
  if (typeof prioridad !== "number" || !Number.isInteger(prioridad) || prioridad < 1 || prioridad > 5) { // <--- Valido prioridad
    throw new Error(`Solicitud inválida: prioridad fuera de rango (${prioridad})`);
  }

  return { // <--- Retorno copia normalizada
    id,
    tipo: tipo.trim().toLowerCase(),
    valor,
    estado,
    prioridad,
  };
}

// -----------------------------
// 2) Análisis lógico
// -----------------------------

export function analizarSolicitud20(s) { // <--- Función para análisis lógico
  if (s.estado === false || s.estado === "inactivo") { // <--- Regla: estado inactivo
    return { puedeProcesarse: false, motivo: "Estado inicial inactivo" };
  }
  if (s.valor <= 0) { // <--- Regla: valor inválido
    return { puedeProcesarse: false, motivo: "Valor inválido o no positivo" };
  }
  if (s.prioridad >= 4 && s.valor < 100) { // <--- Regla: prioridad alta con valor bajo
    return { puedeProcesarse: false, motivo: "Prioridad alta con valor insuficiente" };
  }
  return { puedeProcesarse: true, motivo: "Solicitud válida para procesamiento" }; // <--- Caso normal
}

// -----------------------------
// 3) Asincronía
// -----------------------------

export function procesarConCallback20(solicitud, callback) { // <--- Callback
  setTimeout(() => {
    try {
      if (solicitud.tipo === "transferencia" && solicitud.valor < 50) {
        return callback(new Error("Callback: transferencia con valor demasiado bajo"), null);
      }
      return callback(null, { ok: true, detalle: "Acción dependiente procesada por callback" });
    } catch (err) {
      return callback(err, null);
    }
  }, 200);
}

export function procesarConPromesa20(solicitud) { // <--- Promesa
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (solicitud.tipo === "retiro" && solicitud.prioridad > 3) {
          return resolve({ ok: false, detalle: "Promesa: retiro rechazado por prioridad alta" });
        }
        return resolve({ ok: true, detalle: "Proceso asincrónico completado por promesa" });
      } catch (err) {
        return reject(err);
      }
    }, 300);
  });
}

export async function procesarConAsync20(solicitud) { // <--- Async/Await
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (solicitud.tipo === "deposito" && solicitud.valor < 20) {
        return reject(new Error("Async/Await: depósito rechazado por valor insuficiente"));
      }
      return resolve({ ok: true, detalle: "Resolución final completada con async/await" });
    }, 400);
  });
}

// -----------------------------
// 4) Flujo principal
// -----------------------------

export async function procesarSolicitudesOperativas20(solicitudes) { // <--- Función principal
  const validas = [];
  const invalidas = [];
  const procesadas = [];

  for (const s of solicitudes) { // <--- Validación inicial
    try {
      const v = validarSolicitud20(s);
      validas.push(v);
    } catch (err) {
      invalidas.push({ id: s?.id ?? null, motivo: err.message });
    }
  }

  for (const s of validas) { // <--- Procesamiento secuencial
    const salida = {
      id: s.id,
      tipo: s.tipo,
      valor: s.valor,
      prioridad: s.prioridad,
      estadoFinal: "pendiente",
      motivo: "",
      pasos: [],
      errores: [],
    };

    try {
      const analisis = analizarSolicitud20(s);
      if (!analisis.puedeProcesarse) {
        salida.estadoFinal = "invalida";
        salida.motivo = analisis.motivo;
        procesadas.push(salida);
        continue;
      }

      const resultadoCallback = await new Promise((resolve) => {
        procesarConCallback20(s, (err, info) => {
          if (err) {
            salida.errores.push(err.message);
            return resolve({ ok: false });
          }
          salida.pasos.push(info.detalle);
          return resolve(info);
        });
      });
      if (!resultadoCallback.ok) {
        salida.estadoFinal = "rechazada";
        salida.motivo = "Fallo en callback";
        procesadas.push(salida);
        continue;
      }

      let resultadoPromesa;
      try {
        resultadoPromesa = await procesarConPromesa20(s);
        salida.pasos.push(resultadoPromesa.detalle);
      } catch (err) {
        salida.errores.push(err.message);
        salida.estadoFinal = "rechazada";
        salida.motivo = "Error en promesa";
        procesadas.push(salida);
        continue;
      }
      if (!resultadoPromesa.ok) {
        salida.estadoFinal = "rechazada";
        salida.motivo = resultadoPromesa.detalle;
        procesadas.push(salida);
        continue;
      }

      try {
        const resultadoAsync = await procesarConAsync20(s);
        salida.pasos.push(resultadoAsync.detalle);
        salida.estadoFinal = "aprobada";
        salida.motivo = "Solicitud aprobada y procesada correctamente";
      } catch (err) {
        salida.errores.push(err.message);
        salida.estadoFinal = "rechazada";
        salida.motivo = "Error en resolución final";
      }
    } catch (err) {
      salida.errores.push(err.message);
      salida.estadoFinal = "rechazada";
      salida.motivo = "Error inesperado en el flujo";
    }

    procesadas.push(salida);
  }

  const resumen = {
    total: solicitudes.length,
    aprobadas: procesadas.filter((p) => p.estadoFinal === "aprobada").length,
    rechazadas: procesadas.filter((p) => p.estadoFinal === "rechazada").length,
    invalidas: invalidas.length + procesadas.filter((p) => p.estadoFinal === "invalida").length,
  };

  return { resumen, invalidas, procesadas };
}
