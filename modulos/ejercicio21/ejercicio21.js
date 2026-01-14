// ejercicio21.js // <--- Nombre del archivo
// Sistema de Gestión y Validación de Solicitudes de Acceso // <--- Título del sistema
// Objetivo: validar, analizar y procesar solicitudes de acceso con asincronía y manejo de errores controlado. // <--- Meta
// Enfoque: funciones puras, inmutabilidad, condicionales lógicos, asincronía con callback, promesa y async/await. // <--- Principios

// -----------------------------
// 1) Validación de datos
// -----------------------------

export function validarSolicitud21(s) { // <--- Función para validar una solicitud
  if (!s || typeof s !== "object") { // <--- Verifico que sea objeto
    throw new Error("Solicitud inválida: no es un objeto"); // <--- Error controlado
  }

  const { id, nombre, edad, rol, permisos, estado, acepto } = s; // <--- Extraigo propiedades

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) { // <--- Valido id
    throw new Error(`Solicitud inválida: id incorrecto (${id})`);
  }
  if (typeof nombre !== "string" || nombre.trim().length === 0) { // <--- Valido nombre
    throw new Error("Solicitud inválida: nombre vacío");
  }
  if (typeof edad !== "number" || edad < 18) { // <--- Valido edad mínima
    throw new Error("Solicitud inválida: edad inválida o menor de edad");
  }
  if (typeof rol !== "string" || rol.trim().length === 0) { // <--- Valido rol
    throw new Error("Solicitud inválida: rol vacío");
  }
  if (!Array.isArray(permisos) || permisos.length === 0) { // <--- Valido permisos
    throw new Error("Solicitud inválida: permisos vacíos o no válidos");
  }
  if (typeof estado !== "string" || estado.trim().length === 0) { // <--- Valido estado
    throw new Error("Solicitud inválida: estado vacío");
  }
  if (typeof acepto !== "boolean") { // <--- Valido aceptación de condiciones
    throw new Error("Solicitud inválida: acepto debe ser boolean");
  }

  return { // <--- Retorno copia normalizada
    id,
    nombre: nombre.trim(),
    edad,
    rol: rol.trim().toLowerCase(),
    permisos: [...permisos],
    estado: estado.trim().toLowerCase(),
    acepto,
  };
}

// -----------------------------
// 2) Análisis lógico
// -----------------------------

export function analizarSolicitud21(s) { // <--- Función para análisis lógico
  if (!s.acepto) { // <--- Regla: no aceptó condiciones
    return { puedeContinuar: false, motivo: "No aceptó las condiciones del sistema" };
  }
  if (s.rol === "admin" && !s.permisos.includes("gestion")) { // <--- Regla: rol admin requiere permiso gestión
    return { puedeContinuar: false, motivo: "Rol admin sin permiso de gestión" };
  }
  if (s.rol === "usuario" && s.permisos.includes("configuracion")) { // <--- Regla: usuario no puede pedir configuración
    return { puedeContinuar: false, motivo: "Rol usuario con permisos no permitidos" };
  }
  return { puedeContinuar: true, motivo: "Solicitud válida para continuar" }; // <--- Caso normal
}

// -----------------------------
// 3) Asincronía
// -----------------------------

// Callback: validación básica
export function validarConCallback21(solicitud, callback) {
  setTimeout(() => {
    try {
      if (solicitud.edad < 21 && solicitud.rol === "admin") {
        return callback(new Error("Callback: edad insuficiente para rol admin"), null);
      }
      return callback(null, { ok: true, detalle: "Validación básica completada" });
    } catch (err) {
      return callback(err, null);
    }
  }, 200);
}

// Promesa: validación externa
export function validarConPromesa21(solicitud) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        if (solicitud.permisos.includes("root")) {
          return resolve({ ok: false, detalle: "Promesa: permiso root no permitido" });
        }
        return resolve({ ok: true, detalle: "Validación externa aprobada" });
      } catch (err) {
        return reject(err);
      }
    }, 300);
  });
}

// Async/Await: resolución final
export async function resolverConAsync21(solicitud) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (solicitud.rol === "moderador" && solicitud.permisos.length < 2) {
        return reject(new Error("Async/Await: moderador con permisos insuficientes"));
      }
      return resolve({ ok: true, detalle: "Resolución final completada con async/await" });
    }, 400);
  });
}

// -----------------------------
// 4) Flujo principal
// -----------------------------

export async function procesarSolicitudesAcceso21(solicitudes) {
  const validas = [];
  const invalidas = [];
  const procesadas = [];

  for (const s of solicitudes) {
    try {
      const v = validarSolicitud21(s);
      validas.push(v);
    } catch (err) {
      invalidas.push({ id: s?.id ?? null, motivo: err.message });
    }
  }

  for (const s of validas) {
    const salida = {
      id: s.id,
      nombre: s.nombre,
      rol: s.rol,
      estadoFinal: "revision",
      motivo: "",
      pasos: [],
      errores: [],
    };

    try {
      const analisis = analizarSolicitud21(s);
      if (!analisis.puedeContinuar) {
        salida.estadoFinal = "rechazada";
        salida.motivo = analisis.motivo;
        procesadas.push(salida);
        continue;
      }

      const resultadoCallback = await new Promise((resolve) => {
        validarConCallback21(s, (err, info) => {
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
        salida.motivo = "Fallo en validación básica";
        procesadas.push(salida);
        continue;
      }

      let resultadoPromesa;
      try {
        resultadoPromesa = await validarConPromesa21(s);
        salida.pasos.push(resultadoPromesa.detalle);
      } catch (err) {
        salida.errores.push(err.message);
        salida.estadoFinal = "rechazada";
        salida.motivo = "Error en validación externa";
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
        const resultadoAsync = await resolverConAsync21(s);
        salida.pasos.push(resultadoAsync.detalle);
        salida.estadoFinal = "aprobada";
        salida.motivo = "Solicitud aprobada y acceso concedido";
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
    revision: procesadas.filter((p) => p.estadoFinal === "revision").length,
    invalidas: invalidas.length,
  };

  return { resumen, invalidas, procesadas };
}
