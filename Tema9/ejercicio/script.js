//Funcion obligatoria para la obtencion del JSON
async function obtenerJSON(url) {
    const respuesta = await fetch(url);

    //Si no logra obtener los datos con fetch lanzamos una excepcion
    if(!respuesta.ok){
        throw new Error (`Error HTTP ${respuesta.status}`);
    }

    //Devolvemos la respuesta en formato JSON
    return respuesta.json();
}

//Funcion para crear las diferentes tarjetas
function crearTarjeta(user){
    //Contenedor del usuario.
        const contenedor = document.createElement("div");
        contenedor.classList.add("tarjeta");

        //Foto usuario
        const foto = document.createElement("img");
        foto.src= user.picture.medium;
        contenedor.append(foto);

        //Nombre del usuario
        const h3 = document.createElement("h3");
        h3.textContent = `${user.name.first} ${user.name.last}`;
        contenedor.append(h3);

        //Email del usuario
        const p = document.createElement("p");
        p.textContent = `Email: ${user.email}`;
        contenedor.append(p);

        //Dirección del usuario
        const p_direction = document.createElement("p");
        p_direction.textContent = `Direccion: ${user.location.street.name} ${user.location.street.number}`
        contenedor.append(p_direction);

        //Pais del usuario.
        const p_pais = document.createElement("p");
        p_pais.textContent = `Pais: ${user.location.country}`;
        contenedor.append(p_pais);

        return contenedor;
}

//Funcion para mostrar usuarios
/*
async function mostrarUsuario() {
    try{
        //datos del usuario
        let datosUsuario = await obtenerJSON(API_URL);
        datosUsuario = datosUsuario.results[0];
        crearTarjeta(datosUsuario);
    }catch(error){
        console.log(error.message);
    }
}-> ESTO ERA UNA FUNCION QUE USE PARA HACER EL APARTADO 1
*/


//Funcion para mostrar mas de un usuario
async function mostrarVariosUsuarios() {
    estado.textContent = "Cargando...";
    btnBuscar.disabled = true;

    try{
        //Guardamos la URL con los diferentes parámetros y los obtenemos en JSON
        const url_param = montarURL(cantidadForm.value, sexoForm.value, nacionalidadForm.value);
        const datos = await obtenerJSON(url_param);
        
        //Vaciamos la caja cada vez que vayamos a pintar los nuevos
        cajaDeUsuarios.innerHTML = "";

        //A los resultados de los datos de cada usuario creamos la tarjeta y lo añadimos al contenedor principal
        datos.results.forEach(usuario =>{
            cajaDeUsuarios.append(crearTarjeta(usuario));
        });
    }catch(error){
        estado.textContent = "No se han podido cargar los contactos. Inténtalo de nuevo.";
        console.log(error.message);
    }finally{
        
        btnBuscar.disabled = false;
        if (estado.textContent === "Cargando...") {
            estado.textContent = "";
        }
    }
    
}

//Funcion para crear la URL justo como pide el enunciado
function montarURL(r,g,nat){
    return `${API_URL}?results=${r}&gender=${g}&nat=${nat}`;
}

//Constantes y variables necesarias :
const API_URL = "https://randomuser.me/api/";
const cajaDeUsuarios = document.querySelector("#resultados");
const btnBuscar = document.querySelector("#boton");
const formulario = document.querySelector("#formulario");
const estado = document.querySelector("#estado");

//Valores introducidos en el formulario
const cantidadForm = document.querySelector("#cantidad");
const sexoForm = document.querySelector("#sexo");
const nacionalidadForm = document.querySelector("#nacionalidad")

formulario.addEventListener("submit", (event)=> {
    event.preventDefault();
    mostrarVariosUsuarios();
});

mostrarVariosUsuarios();
