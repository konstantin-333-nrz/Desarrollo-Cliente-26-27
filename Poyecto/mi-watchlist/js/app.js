/**
 * AQUI IRÁN LAS DIFERENTES CLASES QUE SE VAYAN A UTILIZAR
 */

class ElementoLista{
    //Cpnstructor principal
    constructor(datos){
        this.id = datos.id;
        this.tmdbId = datos.tmdbId;
        this.titulo = datos.titulo;
        this.tipo = datos.tipo;
        this.poster = datos.poster;
        this.estado = datos.estado;
        this.puntuacion = datos.puntuacion;
        this.resena = datos.resena;
        this.fechaAnadido = datos.fechaAnadido;
    }

    //Metodo de la clase
    urlPoster() {
        let url = "img/sin-foto.png"

        if(this.poster === null){
            url = `https://miweb.com/fotos${this.p}`
        }
    }
}

//************************************************************* */
//Funcion de la peticion JSON
async function peticion(url, opciones){
    const respuesta = await fetch(url, opciones); 

    if(!respuesta.ok){
        throw new Error (`Error HTTP : ${respuesta.status}`);
    }

    return respuesta.json();
}

function mostrarSeccion(seccion){
    if(seccion.hidden === true){
        seccion.hidden = false;
    }else{
        seccion.hidden = true;
    }
}

// Tu código
const API_KEY = "6a2995fd5cf667c741e9c08862cfc6e6";
const TMDB = "https://api.themoviedb.org/3";

const url = `${TMDB}/trending/all/week?api_key=${API_KEY}&language=es-ES`;


//Variables que vamos a utilizar en cuanto el apartado de los botones

//Capturamos las diferentes zonas
const exploracion = document.querySelector("#explorar");
const listaUsuario = document.querySelector("#mi-lista");
const fichaPelicula = document.querySelector("#ficha");

//Capturar diferentes botones de la app
const btnExplorar = document.querySelector("#btn-explorar");
const btnLista = document.querySelector("#btn-lista");
const btnTema = document.querySelector("#btn-tema");


btnExplorar.addEventListener("click",()=>{mostrarSeccion(exploracion)});
btnLista.addEventListener("click",()=>{ mostrarSeccion(listaUsuario)});
