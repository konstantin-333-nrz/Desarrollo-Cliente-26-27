function esperar(ms){
    return new Promise((resolver)=>{
        setTimeout(resolver,ms);
    });
}

function ponerEstado(id, clase, texto){
    const paso = document.querySelector(id);
    paso.className = clase;
    paso.querySelector(".estado").textContent = texto;
}

async function comprobarStock(producto,cantidad) {
    await esperar(1000);
    if(cantidad > producto.stock){
        throw new Error(`No hay stock suficiente de ${producto.nombre}`);
    }
}

async function calcularGastos(total, direccion) {
    await esperar(1500);
    let gastos=5;
    if(direccion === ""){
        throw new Error("Falta la direccion de envío")
    }
    if(total > 100){
        gastos = 0;
    }
    return gastos;
}

async function procesarPago(importe){
    await esperar(1500);
    return `Pago de ${importe} € realizado`
}

async function enviarPedido(direccion){
    await esperar(2000);

    if(Math.random() < 0.2){
        throw new Error("Error durante el envio, intentelo de nuevo");
    }
    return `Pedido enviado a ${direccion}`;
}

//Productos datos iniciales
const productos = [
    { nombre: "Teclado mecánico", precio: 79, stock: 5 },
    { nombre: "Ratón gaming", precio: 39, stock: 10 },
    { nombre: "Auriculares inalámbricos", precio: 99, stock: 3 },
    { nombre: "Monitor 4K", precio: 249, stock: 0 },
];

//Capturamos el desplegable
const desplegable = document.querySelector("#producto");
//Creamos una funcion para pintar los productos.
function pintarProductos(){
    desplegable.innerHTML="";
    productos.forEach((p,i)=>{
        const op = document.createElement("option");
        op.value = i;
        op.textContent = `${p.nombre} (${p.stock} en stock)`;
        desplegable.append(op);
    });
}

pintarProductos();

const pedidos = [];
const listaPedidos = document.querySelector("#lista-pedidos");

function pintarPedidos() {
    listaPedidos.innerHTML = "";
    pedidos.forEach((p) => {
        const li = document.createElement("li");

        const fecha = document.createElement("span");
        fecha.className = "fecha";
        fecha.textContent = p.fecha;

        const prod = document.createElement("span");
        prod.className = "producto";
        prod.textContent = `${p.producto} × ${p.cantidad}`;

        const dir = document.createElement("span");
        dir.className = "direccion";
        dir.textContent = p.direccion;

        li.append(fecha, prod, dir);
        listaPedidos.append(li);
    });
}

const formulario = document.querySelector("#formulario");
const botonCompra = document.querySelector("#btn-comprar");
const mensaje = document.querySelector("#mensaje");

formulario.addEventListener("submit", async (e) => {
    e.preventDefault();
    const indice = desplegable.value;
    const producto = productos[indice];
    const cantidad = Number(document.querySelector("#cantidad").value);
    const direccion = document.querySelector("#direccion").value.trim();
    const total = producto.precio * cantidad;

    botonCompra.disabled = true;
    botonCompra.textContent = "Procesando...";
    mensaje.textContent = "";
    mensaje.className = "";
    ponerEstado("#paso-stock", "en-curso", "En curso...");
    ponerEstado("#paso-gastos", "en-curso", "En curso...");
    ponerEstado("#paso-pago", "pendiente", "Pendiente");
    ponerEstado("#paso-envio", "pendiente", "Pendiente");

    try {
        const [, gastos] = await Promise.all([
            comprobarStock(producto, cantidad),
            calcularGastos(total, direccion)
        ]);
        ponerEstado("#paso-stock", "completado", "Completado");
        ponerEstado("#paso-gastos", "completado", "Completado");

        ponerEstado("#paso-pago", "en-curso", "En curso...");
        const textoPago = await procesarPago(total + gastos);
        ponerEstado("#paso-pago", "completado", "Completado");
        mensaje.textContent = textoPago;

        ponerEstado("#paso-envio", "en-curso", "En curso...");
        const textoEnvio = await enviarPedido(direccion);
        ponerEstado("#paso-envio", "completado", "Completado");
        mensaje.className = "ok";
        mensaje.textContent = textoEnvio;

        producto.stock -= cantidad;
        pintarProductos();
        desplegable.value = indice;

        const ahora = new Date();
        pedidos.unshift({
            fecha: ahora.toLocaleDateString("es-ES") + " " + ahora.toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }),
            producto: producto.nombre,
            cantidad: cantidad,
            direccion: direccion
        });
        
        pintarPedidos();

    } catch (error) {
        document.querySelectorAll("#pasos li.en-curso").forEach((li) => {
            ponerEstado("#" + li.id, "error", "Error");
        });
        mensaje.className = "fallo";
        mensaje.textContent = error.message;
    } finally {
        botonCompra.disabled = false;
        botonCompra.textContent = "Realizar compra";
    }
});
