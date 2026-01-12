// app.js
// Menú principal con PromptSync y conexión a los ejercicios 1 y 2

import PromptSync from "prompt-sync";
const prompt = PromptSync();

import { procesarSolicitudesSoporte, procesarSolicitudesAcceso, procesarSolicitudesServicio, procesarSolicitudesAcademicas, procesarOperaciones,
procesarSolicitudesAccesoV2, procesarTransacciones, procesarInventario, procesarOrdenes, procesarSoporteTecnico, procesarTransaccionesBancarias, 
procesarSolicitudesSoporteV2, 
 } from "./modulos/index.js";

async function menu() {
  console.log(" MENÚ PRINCIPAL ");
console.log("1. Ejercicio 1 - ");
console.log("2. Ejercicio 2 - ");
console.log("3. Ejercicio 3 - ");
console.log("4. Ejercicio 4 - ");
console.log("5. Ejercicio 5 - ");
console.log("6. Ejercicio 6 - ");
console.log("7. Ejercicio 7 - ");
console.log("8. Ejercicio 8 - ");
console.log("9. Ejercicio 9 - ");
console.log("10. Ejercicio 10 - ");
console.log("11. Ejercicio 11 - ");
console.log("12. Ejercicio 12 - ");
console.log("13. Ejercicio 13 - ");
console.log("14. Ejercicio 14 - ");
console.log("15. Ejercicio 15 - ");
console.log("16. Ejercicio 16 - ");
console.log("17. Ejercicio 17 - ");
console.log("18. Ejercicio 18 - ");
console.log("19. Ejercicio 19 - ");
console.log("20. Ejercicio 20 - ");
console.log("21. Ejercicio 21 - ");
console.log("22. Ejercicio 22 - ");
console.log("23. Ejercicio 23 - ");
console.log("24. Ejercicio 24 - ");
console.log("25. Salir");
console.log(" ");


  const opcion = parseInt(prompt("Seleccione una opción: "));
  console.log(" ");

  switch (opcion) {
    case 1: {
      // Ejercicio 1 - Sistema de Gestión de Solicitudes de Soporte
      let solicitudes = [];
      let cantidadSolicitudes = parseInt(prompt("¿Cuántas solicitudes desea ingresar? "));

      for (let i = 0; i < cantidadSolicitudes; i++) {
        console.log(`\n--- Solicitud ${i + 1} ---`);
        let id = parseInt(prompt("Ingrese el ID de la solicitud (entero positivo): "));
        let area = prompt('Ingrese el área ("infraestructura"/"desarrollo"/"administración"): ');
        let nivelUrgencia = parseInt(prompt("Ingrese el nivel de urgencia (1 a 5): "));
        let descripcion = prompt("Ingrese la descripción: ");
        let reportadoPorSistema = prompt("¿Fue reportado por sistema? (true/false): ") === "true";
        let intentosPrevios = parseInt(prompt("Ingrese el número de intentos previos (>=0): "));

        solicitudes.push({ id, area, nivelUrgencia, descripcion, reportadoPorSistema, intentosPrevios });
      }

      const resultados = await procesarSolicitudesSoporte(solicitudes);

      console.log("\n--- Resultados finales (Ejercicio 1) ---");
      resultados.forEach((r) => {
        console.log(`\nSolicitud id: ${r.id}`);
        console.log(`Estado: ${r.estado}`);
        console.log(`Vía: ${r.via}`);
        console.log("Mensajes:");
        r.mensajes.forEach((m) => console.log(` - ${m}`));
        if (r.errores.length > 0) {
          console.log("Errores:");
          r.errores.forEach((e) => console.log(` - ${e}`));
        }
      });

      console.log("\nGarantía: el programa no se bloqueó y todos los caminos produjeron salida controlada.");
      break;
    }

    case 2: {
      // Ejercicio 2 - Sistema de Validación y Procesamiento de Solicitudes de Acceso
      let solicitudes = [];
      let cantidad = parseInt(prompt("¿Cuántas solicitudes desea ingresar? "));

      for (let i = 0; i < cantidad; i++) {
        console.log(`\n--- Solicitud ${i + 1} ---`);
        let id = parseInt(prompt("ID (entero positivo): "));
        let nombre = prompt("Nombre (string no vacío): ");
        let rol = prompt('Rol (ej.: "admin", "usuario", "invitado"): ');
        let nivelAccesoSolicitado = parseInt(prompt("Nivel de acceso solicitado (>=1): "));
        let activo = prompt("¿Activo? (true/false): ") === "true";
        let intentosPrevios = parseInt(prompt("Intentos previos (>=0): "));

        solicitudes.push({ id, nombre, rol, nivelAccesoSolicitado, activo, intentosPrevios });
      }

      const { resultados, resumen } = await procesarSolicitudesAcceso(solicitudes);

      console.log("\n--- Resultados por solicitud (Ejercicio 2) ---");
      resultados.forEach((r) => {
        console.log(`Solicitud id: ${r.id}`);
        console.log(`Resultado: ${r.resultado}`);
        console.log(`Motivo: ${r.motivo}`);
        if (r.errores.length > 0) {
          console.log("Errores:");
          r.errores.forEach((e) => console.log(` - ${e}`));
        }
        console.log(" ");
      });

      console.log("\n--- Resumen general ---");
      console.log(`Total: ${resumen.total}`);
      console.log(`Aprobadas: ${resumen.aprobadas}`);
      console.log(`Rechazadas: ${resumen.rechazadas}`);
      console.log(`Errores de datos: ${resumen.erroresDatos}`);
      break;
    }

case 3: {
  // Ejercicio 3 - Sistema de Gestión Asíncrona de Solicitudes de Servicio
  let solicitudes = [];
  let cantidad = parseInt(prompt("¿Cuántas solicitudes desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Solicitud ${i + 1} ---`);
    let id = parseInt(prompt("ID (entero positivo): "));
    let usuario = prompt("Usuario (string no vacío): ");
    let tipo = prompt('Tipo ("software" o "hardware"): ');
    let prioridad = parseInt(prompt("Prioridad (1 a 5): "));
    let descripcion = prompt("Descripción: ");
    let estado = "pendiente"; // siempre inicia como pendiente

    solicitudes.push({ id, usuario, tipo, prioridad, descripcion, estado });
  }

  const resultados = await procesarSolicitudesServicio(solicitudes);

  console.log("\n--- Resultados por solicitud (Ejercicio 3) ---");
  resultados.forEach((r) => {
    if (r.estado === "Atendida") {
      console.log(`✔ Solicitud ${r.id} procesada correctamente (${r.motivo})`);
    } else {
      console.log(`✖ Solicitud ${r.id} rechazada: ${r.motivo}`);
    }
  });
  break;
}


case 4: {
  // Ejercicio 4 - Sistema de Validación y Procesamiento de Solicitudes Académicas
  let solicitudes = [];
  let cantidad = parseInt(prompt("¿Cuántas solicitudes desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Solicitud ${i + 1} ---`);
    let id = parseInt(prompt("ID (entero positivo): "));
    let nombre = prompt("Nombre del solicitante: ");
    let tipo = prompt("Tipo de solicitud (string): ");
    let prioridad = parseInt(prompt("Prioridad (1 a 5): "));
    let estado = prompt("Estado inicial (true/false): ") === "true";
    let requisitosCantidad = parseInt(prompt("¿Cuántos requisitos tiene esta solicitud?: "));
    let requisitos = [];
    for (let j = 0; j < requisitosCantidad; j++) {
      let req = prompt(`Requisito ${j + 1} cumplido? (true/false): `) === "true";
      requisitos.push(req);
    }

    solicitudes.push({ id, nombre, tipo, prioridad, estado, requisitos });
  }

  const resultados = await procesarSolicitudesAcademicas(solicitudes);

  console.log("\n--- Resultados por solicitud (Ejercicio 4) ---");
  resultados.forEach((r) => {
    if (r.estado === "Aprobada") {
      console.log(`✔ Solicitud ${r.id} procesada correctamente (${r.motivo})`);
    } else {
      console.log(`✖ Solicitud ${r.id} rechazada: ${r.motivo}`);
    }
  });
  break;
}


case 5: {
  // Ejercicio 5 - Sistema de Procesos y Validación de Operaciones
  let solicitudes = [];
  let cantidad = parseInt(prompt("¿Cuántas solicitudes operativas desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Solicitud ${i + 1} ---`);
    let id = parseInt(prompt("ID (entero positivo): "));
    let tipo = prompt('Tipo de operación (ej.: "debito", "credito", "consulta"): ');
    let valor = parseFloat(prompt("Valor asociado (>= 0): "));
    let estado = prompt('Estado inicial (true/false o "pendiente"/"activo"/"inactivo"): ');
    // Normalizo estado: si escribe "true"/"false" lo convierto a boolean; si no, dejo string
    if (estado === "true") estado = true;
    else if (estado === "false") estado = false;
    let prioridad = parseInt(prompt("Prioridad (1 a 5): "));

    solicitudes.push({ id, tipo, valor, estado, prioridad });
  }

  const { resultados, resumen } = await procesarOperaciones(solicitudes);

  console.log("\n--- Resultados por solicitud (Ejercicio 5) ---");
  resultados.forEach((r) => {
    console.log(`Solicitud ${r.id} → Estado: ${r.estado}`);
    console.log(`Motivo: ${r.motivo}`);
    if (r.mensajes.length > 0) {
      console.log("Mensajes:");
      r.mensajes.forEach((m) => console.log(` - ${m}`));
    }
    if (r.errores.length > 0) {
      console.log("Errores:");
      r.errores.forEach((e) => console.log(` - ${e}`));
    }
    console.log(" ");
  });

  console.log("\n--- Resumen general ---");
  console.log(`Total: ${resumen.total}`);
  console.log(`Aprobadas: ${resumen.aprobadas}`);
  console.log(`Rechazadas: ${resumen.rechazadas}`);
  console.log(`Inválidas: ${resumen.invalidas}`);
  break;
}


case 6: {
  // Ejercicio 6 - Sistema de Gestión y Validación de Solicitudes de Acceso (V2)
  let solicitudes = [];
  let cantidad = parseInt(prompt("¿Cuántas solicitudes de acceso desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Solicitud ${i + 1} ---`);
    let id = parseInt(prompt("ID (entero positivo): "));
    let nombre = prompt("Nombre del solicitante: ");
    let edad = parseInt(prompt("Edad (>= 18): "));
    let rol = prompt('Rol solicitado (admin/usuario/invitado): ');
    let permisosCantidad = parseInt(prompt("¿Cuántos permisos solicita?: "));
    let permisos = [];
    for (let j = 0; j < permisosCantidad; j++) {
      let p = prompt(`Permiso ${j + 1} (ej.: leer, escribir, configurar): `);
      permisos.push(p);
    }
    let estado = prompt('Estado actual ("pendiente", "revision", "nuevo"): ');
    let aceptoCondiciones = prompt("¿Aceptó condiciones? (true/false): ") === "true";

    solicitudes.push({ id, nombre, edad, rol, permisos, estado, aceptoCondiciones });
  }

  const { resultados, resumen } = await procesarSolicitudesAccesoV2(solicitudes);

  console.log("\n--- Resultados por solicitud (Ejercicio 6) ---");
  resultados.forEach((r) => {
    console.log(`Solicitud ${r.id} → Estado: ${r.estadoFinal}`);
    console.log(`Motivo: ${r.motivo}`);
    if (r.mensajes.length > 0) {
      console.log("Mensajes:");
      r.mensajes.forEach((m) => console.log(` - ${m}`));
    }
    if (r.errores.length > 0) {
      console.log("Errores:");
      r.errores.forEach((e) => console.log(` - ${e}`));
    }
    console.log(" ");
  });

  console.log("\n--- Resumen general ---");
  console.log(`Total: ${resumen.total}`);
  console.log(`Aprobadas: ${resumen.aprobadas}`);
  console.log(`Rechazadas: ${resumen.rechazadas}`);
  console.log(`En revisión: ${resumen.enRevision}`);
  break;
}


case 7: {
  // Ejercicio 7 - Sistemas de Gestión y Validación de Transacciones Financieras
  let transacciones = [];
  let cantidad = parseInt(prompt("¿Cuántas transacciones desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Transacción ${i + 1} ---`);
    let idUsuario = parseInt(prompt("ID de usuario (entero positivo): "));
    let tipo = prompt('Tipo ("ingreso" o "egreso"): ');
    let monto = parseFloat(prompt("Monto (> 0): "));
    let categoria = prompt('Categoría (ej.: "nomina", "venta", "compra", "transferencia"): ');
    let fecha = prompt("Fecha (string): ");

    transacciones.push({ idUsuario, tipo, monto, categoria, fecha });
  }

  const { saldosFinales, invalidas, mensajes, errores } = await procesarTransacciones(transacciones);

  console.log("\n--- Saldos finales por usuario (Ejercicio 7) ---");
  saldosFinales.forEach((u) => {
    const estado = u.negativo ? "NEGATIVO" : "OK";
    console.log(`Usuario ${u.idUsuario} → Saldo: ${u.saldo} (${estado})`);
  });

  if (invalidas.length > 0) {
    console.log("\n--- Transacciones inválidas ---");
    invalidas.forEach((t) => console.log(`Usuario ${t.idUsuario} → Motivo: ${t.motivo}`));
  }

  if (mensajes.length > 0) {
    console.log("\n--- Mensajes informativos ---");
    mensajes.forEach((m) => console.log(`- ${m}`));
  }

  if (errores.length > 0) {
    console.log("\n--- Errores controlados ---");
    errores.forEach((e) => console.log(`- ${e}`));
  }
  break;
}


case 8: {
  // Ejercicio 8 - Sistema de Análisis y Control de Inventario por Lotes
  let movimientos = [];
  let cantidad = parseInt(prompt("¿Cuántos movimientos de inventario desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Movimiento ${i + 1} ---`);
    let idProducto = parseInt(prompt("ID del producto (entero positivo): "));
    let nombreProducto = prompt("Nombre del producto: ");
    let tipoMovimiento = prompt('Tipo de movimiento ("entrada" o "salida"): ');
    let cantidadMov = parseInt(prompt("Cantidad (> 0): "));
    let lote = prompt("Lote: ");
    let activo = prompt("¿Producto activo? (true/false): ") === "true";

    movimientos.push({ idProducto, nombreProducto, tipoMovimiento, cantidad: cantidadMov, lote, activo });
  }

  const { estadoFinal, rechazados, mensajes } = await procesarInventario(movimientos);

  console.log("\n--- Estado final del inventario ---");
  estadoFinal.forEach((p) => console.log(`Producto ${p.idProducto} → Cantidad: ${p.cantidad}`));

  if (rechazados.length > 0) {
    console.log("\n--- Movimientos rechazados ---");
    rechazados.forEach((r) => console.log(`Producto ${r.idProducto} → Motivo: ${r.motivo}`));
  }

  if (mensajes.length > 0) {
    console.log("\n--- Mensajes informativos ---");
    mensajes.forEach((m) => console.log(`- ${m}`));
  }
  break;
}

case 9: {
  // Ejercicio 9 - Sistema de Gestión y Validación de Órdenes de Servicio
  let ordenes = [];
  let cantidad = parseInt(prompt("¿Cuántas órdenes de servicio desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Orden ${i + 1} ---`);
    let id = parseInt(prompt("ID (entero positivo): "));
    let cliente = prompt("Nombre del cliente: ");
    let tipoServicio = prompt('Tipo de servicio ("mantenimiento", "instalacion", "soporte"): ');
    let horas = parseInt(prompt("Número de horas (> 0): "));
    let pagado = prompt("¿Pagado? (true/false): ") === "true";

    ordenes.push({ id, cliente, tipoServicio, horas, pagado });
  }

  const resultados = await procesarOrdenes(ordenes);

  console.log("\n--- Resultados por orden (Ejercicio 9) ---");
  resultados.forEach((r) => {
    if (r.estado === "Procesada") {
      console.log(`✔ Orden ${r.id} procesada correctamente.`);
      console.log(`Cliente: ${r.cliente}`);
      console.log(`Servicio: ${r.servicio}`);
      console.log(`Costo total: $${r.costo}`);
    } else {
      console.log(`✖ Error en la orden ${r.id}: ${r.errores.join(", ")}`);
    }
    console.log("Mensajes:");
    r.mensajes.forEach((m) => console.log(` - ${m}`));
    console.log(" ");
  });
  break;
}


case 10: {
  // Ejercicio 10 - Sistema de Gestión y Validación de Solicitudes de Soporte Técnico
  let solicitudes = [];
  let cantidad = parseInt(prompt("¿Cuántas solicitudes de soporte desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Solicitud ${i + 1} ---`);
    let id = parseInt(prompt("ID (entero positivo): "));
    let usuario = prompt("Usuario: ");
    let tipo = prompt('Tipo ("hardware", "software", "red"): ');
    let prioridad = parseInt(prompt("Prioridad (1 a 5): "));
    let descripcion = prompt("Descripción (>= 10 caracteres): ");
    let activo = prompt("¿Usuario activo? (true/false): ") === "true";

    solicitudes.push({ id, usuario, tipo, prioridad, descripcion, activo });
  }

  const { resumen, invalidas, procesadas } = await procesarSoporteTecnico(solicitudes);

  console.log("\n--- Resumen general ---");
  console.log(`Total recibidas: ${resumen.total}`);
  console.log(`Total válidas: ${resumen.validas}`);
  console.log(`Total inválidas: ${resumen.invalidas}`);

  if (invalidas.length > 0) {
    console.log("\n--- Solicitudes inválidas ---");
    invalidas.forEach((s) => console.log(`Solicitud ${s.id} → Motivo: ${s.motivo}`));
  }

  console.log("\n--- Solicitudes procesadas ---");
  procesadas.forEach((p) => {
    console.log(`ID: ${p.id} | Tipo: ${p.tipo} | Prioridad: ${p.prioridad} | Estado: ${p.estado}`);
    console.log(`Detalle: ${p.detalle}`);
    if (p.pasos.length > 0) {
      console.log("Pasos:");
      p.pasos.forEach((m) => console.log(` - ${m}`));
    }
    if (p.errores.length > 0) {
      console.log("Errores:");
      p.errores.forEach((e) => console.log(` - ${e}`));
    }
    console.log(" ");
  });
  break;
}


case 11: {
  // Ejercicio 11 - Sistema de Análisis y Validación de Transacciones Bancarias
  let transacciones = [];
  let cantidad = parseInt(prompt("¿Cuántas transacciones desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Transacción ${i + 1} ---`);
    let id = parseInt(prompt("ID (entero positivo): "));
    let cliente = prompt("Nombre del cliente: ");
    let tipo = prompt('Tipo ("deposito" | "retiro" | "transferencia"): ');
    let monto = parseFloat(prompt("Monto (> 0): "));
    let autorizado = prompt("¿Autorizado? (true/false): ") === "true";

    transacciones.push({ id, cliente, tipo, monto, autorizado });
  }

  const resultados = await procesarTransaccionesBancarias(transacciones);

  console.log("\n--- Resumen general ---");
  console.log(`Transacciones procesadas: ${transacciones.length}`);
  console.log(`Transacciones válidas: ${resultados.validas.length}`);
  console.log(`Transacciones rechazadas: ${resultados.invalidas.length}`);

  if (resultados.invalidas.length > 0) {
    console.log("\n--- Transacciones inválidas ---");
    resultados.invalidas.forEach((t) => console.log(`ID ${t.id} → Motivo: ${t.motivo}`));
  }

  console.log("\n--- Totales por tipo ---");
  console.log(`Total en depósitos: $${resultados.totales.depositos}`);
  console.log(`Total en retiros: $${resultados.totales.retiros}`);
  console.log(`Total en transferencias: $${resultados.totales.transferencias}`);
  break;
}


case 12: {
  // Ejercicio 12 - Sistema de Gestión y Validación de Solicitudes de Soporte Técnico (V2)
  let solicitudes = [];
  let cantidad = parseInt(prompt("¿Cuántas solicitudes desea ingresar? "));

  for (let i = 0; i < cantidad; i++) {
    console.log(`\n--- Solicitud ${i + 1} ---`);
    let id = parseInt(prompt("ID (entero positivo): "));
    let usuario = prompt("Usuario: ");
    let tipo = prompt('Tipo ("hardware", "software", "red"): ');
    let nivel = parseInt(prompt("Nivel de urgencia (1 a 5): "));
    let activo = prompt("¿Solicitud activa? (true/false): ") === "true";

    solicitudes.push({ id, usuario, tipo, nivel, activo });
  }

  const { validas, invalidas, procesadas } = await procesarSolicitudesSoporteV2(solicitudes);

  console.log("\n--- Solicitudes inválidas ---");
  invalidas.forEach((s) => console.log(`Solicitud ${s.id} → Motivo: ${s.motivo}`));

  console.log("\n--- Solicitudes procesadas ---");
  procesadas.forEach((p) => {
    console.log(`ID: ${p.id} | Usuario: ${p.usuario} | Tipo: ${p.tipo} | Prioridad: ${p.prioridad} | Estado: ${p.estado}`);
    console.log(`Detalle: ${p.detalle}`);
    if (p.pasos.length > 0) {
      console.log("Pasos:");
      p.pasos.forEach((m) => console.log(` - ${m}`));
    }
    if (p.errores.length > 0) {
      console.log("Errores:");
      p.errores.forEach((e) => console.log(` - ${e}`));
    }
    console.log(" ");
  });

  console.log("\nProceso finalizado sin bloqueos.");
  break;
}



    case 13:
    break

    case 14:
    break

    case 15:
    break
    case 25:
      console.log("Saliendo del programa...");
      break;

    default:
      console.log("Opción inválida");
  }
}

menu();
