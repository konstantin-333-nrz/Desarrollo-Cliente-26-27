// ===== PixelStore · Práctica UD8 =====

// ---------- Datos de partida ----------
const productosIniciales = [
  { nombre: "Teclado mecánico", precio: 79, stock: 5 },
  { nombre: "Ratón gaming", precio: 39, stock: 10 },
  { nombre: "Auriculares inalámbricos", precio: 99, stock: 3 },
  { nombre: "Monitor 4K", precio: 249, stock: 0 },
];

// Si hay datos guardados se usan; si no, los de partida
let productos = JSON.parse(localStorage.getItem("pixelstore-productos")) ?? productosIniciales;
let pedidos = JSON.parse(localStorage.getItem("pixelstore-pedidos")) ?? [];

// ---------- Elementos de la página ----------
const formulario = document.querySelector("#formulario");
const selectProducto = document.querySelector("#producto");
const inputCantidad = document.querySelector("#cantidad");
const inputDireccion = document.querySelector("#direccion");
const btnComprar = document.querySelector("#btnComprar");
const btnReintentar = document.querySelector("#btnReintentar");
const resultado = document.querySelector("#resultado");
const listaHistorial = document.querySelector("#historial");

// Pedido cuyo envío ha fallado (para la mejora de reintentar)
let pedidoPendiente = null;

// ---------- Utilidades ----------
function esperar(ms) {
  return new Promise((resolver) => setTimeout(resolver, ms));
}

function guardar() {
  localStorage.setItem("pixelstore-productos", JSON.stringify(productos));
  localStorage.setItem("pixelstore-pedidos", JSON.stringify(pedidos));
}

// ---------- Apartado 1: formulario ----------
function mostrarProductos() {
  const seleccionado = selectProducto.value;
  selectProducto.textContent = "";

  productos.forEach((producto, indice) => {
    const opcion = document.createElement("option");
    opcion.value = indice;
    opcion.textContent = `${producto.nombre} · ${producto.precio} € (${producto.stock} en stock)`;
    selectProducto.append(opcion);
  });

  if (seleccionado !== "") {
    selectProducto.value = seleccionado; // mantiene la elección tras actualizar
  }
}

// ---------- Apartado 2: los pasos (cada uno devuelve una promesa) ----------
function comprobarStock(producto, cantidad) {
  return new Promise((resolver, rechazar) => {
    setTimeout(() => {
      if (producto.stock >= cantidad) {
        resolver("Hay stock");
      } else {
        rechazar(new Error(`No hay stock suficiente de ${producto.nombre}`));
      }
    }, 1000);
  });
}

function calcularGastosEnvio(direccion, importe) {
  return new Promise((resolver, rechazar) => {
    setTimeout(() => {
      if (direccion === "") {
        rechazar(new Error("Falta la dirección de envío"));
      } else if (importe > 100) {
        resolver(0);
      } else {
        resolver(5);
      }
    }, 1500);
  });
}

function procesarPago(total) {
  return esperar(1500).then(() => `Pago de ${total} € realizado`);
}

function enviarPedido(direccion) {
  return new Promise((resolver, rechazar) => {
    setTimeout(() => {
      if (Math.random() < 0.2) {
        rechazar(new Error("Error durante el envío, inténtelo de nuevo"));
      } else {
        resolver(`Pedido enviado a ${direccion}`);
      }
    }, 2000);
  });
}

// ---------- Estado visual de cada paso ----------
const textosEstado = { pendiente: "Pendiente", curso: "En curso…", ok: "Completado", error: "Error" };

function marcarPaso(paso, estado) {
  const li = document.querySelector(`#pasos [data-paso="${paso}"]`);
  li.className = estado;
  li.querySelector(".estado").textContent = textosEstado[estado];
}

function reiniciarPasos() {
  ["stock", "gastos", "pago", "envio"].forEach((paso) => marcarPaso(paso, "pendiente"));
}

// Marca el paso como "en curso", espera la promesa y lo marca como
// completado o con error. Si hay error, lo vuelve a lanzar para que
// lo recoja el try…catch de realizarCompra.
async function ejecutarPaso(paso, promesa) {
  marcarPaso(paso, "curso");
  try {
    const valor = await promesa;
    marcarPaso(paso, "ok");
    return valor;
  } catch (error) {
    marcarPaso(paso, "error");
    throw error;
  }
}

function mostrarResultado(texto, tipo) {
  resultado.textContent = texto;
  resultado.className = tipo;
}

// ---------- El proceso completo ----------
async function realizarCompra(event) {
  event.preventDefault();

  const producto = productos[selectProducto.value];
  const cantidad = Number(inputCantidad.value);
  const direccion = inputDireccion.value.trim();

  if (!Number.isInteger(cantidad) || cantidad < 1) {
    mostrarResultado("La cantidad debe ser un número entero mayor que 0", "error");
    return;
  }

  const importe = producto.precio * cantidad;

  reiniciarPasos();
  mostrarResultado("Procesando pedido…", "");
  btnComprar.disabled = true;
  btnReintentar.hidden = true;
  pedidoPendiente = null;

  try {
    // Paso 1: stock y gastos no dependen entre sí → a la vez
    const [, gastos] = await Promise.all([
      ejecutarPaso("stock", comprobarStock(producto, cantidad)),
      ejecutarPaso("gastos", calcularGastosEnvio(direccion, importe)),
    ]);

    // Paso 2: el pago necesita los gastos → después
    const total = importe + gastos;
    await ejecutarPaso("pago", procesarPago(total));

    // A partir de aquí el pedido está pagado: si falla el envío se puede reintentar
    pedidoPendiente = { producto, cantidad, direccion, total };

    // Paso 3: el envío
    await enviar();
  } catch (error) {
    mostrarResultado(error.message, "error");
  } finally {
    btnComprar.disabled = false;
  }
}

// Paso 3 por separado, para poder repetirlo desde "Reintentar envío"
async function enviar() {
  btnReintentar.hidden = true;
  try {
    const mensaje = await ejecutarPaso("envio", enviarPedido(pedidoPendiente.direccion));
    completarPedido(pedidoPendiente);
    pedidoPendiente = null;
    mostrarResultado(mensaje, "ok");
  } catch (error) {
    btnReintentar.hidden = false;
    throw error;
  }
}

async function reintentarEnvio() {
  btnComprar.disabled = true;
  mostrarResultado("Reintentando el envío…", "");
  try {
    await enviar();
  } catch (error) {
    mostrarResultado(error.message, "error");
  } finally {
    btnComprar.disabled = false;
  }
}

// ---------- Apartado 3: stock e historial ----------
function completarPedido(pedido) {
  pedido.producto.stock -= pedido.cantidad;
  pedidos.unshift({
    fecha: new Date().toLocaleString("es-ES"),
    producto: pedido.producto.nombre,
    cantidad: pedido.cantidad,
    direccion: pedido.direccion,
  });
  guardar();
  mostrarProductos();
  mostrarHistorial();
}

function mostrarHistorial() {
  listaHistorial.textContent = "";

  if (pedidos.length === 0) {
    const li = document.createElement("li");
    li.textContent = "Todavía no has hecho ningún pedido.";
    listaHistorial.append(li);
    return;
  }

  pedidos.forEach((pedido) => {
    const li = document.createElement("li");

    const fecha = document.createElement("span");
    fecha.className = "fecha";
    fecha.textContent = pedido.fecha;

    const descripcion = document.createElement("span");
    descripcion.textContent = `${pedido.producto} × ${pedido.cantidad}`;

    const direccion = document.createElement("span");
    direccion.className = "direccion";
    direccion.textContent = pedido.direccion;

    li.append(fecha, descripcion, direccion);
    listaHistorial.append(li);
  });
}

// ---------- Inicio ----------
formulario.addEventListener("submit", realizarCompra);
btnReintentar.addEventListener("click", reintentarEnvio);

mostrarProductos();
mostrarHistorial();
