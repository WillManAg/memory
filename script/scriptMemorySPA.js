
// los elementos del html
const btnInicio = document.querySelector("#btnInicio");
const inputColumnas = document.querySelector("#numColumnas");
const inputFilas = document.querySelector("#numFilas");
const formFilasColumnas = document.querySelector("#formFilasColumnas");
const formParejas = document.querySelector("#formParejas");
const galeria = document.querySelector(".galeria");
const sonidoFallo = new Audio("../resources/audio/fallo.mp3");
const sonidoAplausos = new Audio("../resources/audio/aplausos.mp3");

// var globales

let nF = 0;
let nC = 0;
let parejas = [];
let nImagenesDescargadas = 0;
let partidaEnCurso = false;
let imagenesJuego = [];
let cartasDescubiertas = 0;
let primeraCartaJuego = null;
let segundaCartaJuego = null;
let parejasEncontradas = 0;

// esconder el botón de iniciar
document.addEventListener("DOMContentLoaded", function () {

    btnInicio.style.visibility = "hidden";

});

// evitan que recarge la página al enviar los form con un enter que es exactamente lo que va a pulsar el 99% de los usuarios al rellenar
formFilasColumnas.addEventListener("submit", function (evento) {

    evento.preventDefault();

});

formParejas.addEventListener("submit", function (evento) {

    evento.preventDefault();

});

inputFilas.addEventListener("change", function () {

    let valorNuevo = inputFilas.value;

    // comprobacion de numero 1-6 y evitar vacios
    if (isNaN(valorNuevo) || valorNuevo === "" || Number(valorNuevo) < 1 || Number(valorNuevo) > 6) {

        alert("El número de filas debe ser un número entre 1 y 6");

        inputFilas.value = nF;

        return;

    }

    valorNuevo = Number(valorNuevo);

    if (nC !== 0 && (valorNuevo * nC) % 2 !== 0) {

        alert("Necesitamos parejas para jugar, " + valorNuevo + " filas y " + nC + " columnas no nos dan un número par de cartas");

        inputFilas.value = nF;

        return;

    }

    nF = valorNuevo;

    if (nF !== 0 && nC !== 0) {

        crearElementosFormParejas();
    }

});

inputColumnas.addEventListener("change", function () {

    let valorNuevo = inputColumnas.value;

    if (isNaN(valorNuevo) || valorNuevo === "" ||
        Number(valorNuevo) < 1 || Number(valorNuevo) > 6) {

        alert("El número de columnas debe ser un número entre 1 y 6");

        inputColumnas.value = nC;

        return;
    }

    valorNuevo = Number(valorNuevo);


    if (nF !== 0 && (nF * valorNuevo) % 2 !== 0) {

        alert(
            "Necesitamos parejas para jugar, " +
            nF + " filas y " +
            valorNuevo + " columnas no nos dan un número par de cartas"
        );

        inputColumnas.value = nC;

        return;
    }


    nC = valorNuevo;


    if (nF !== 0 && nC !== 0) {

        crearElementosFormParejas();

    }

});

function crearElementosFormParejas() {

    let numeroParejas = (nF * nC) / 2;


    while (parejas.length < numeroParejas) {

        let numero = parejas.length + 1;

        // para el label
        const etiqueta = document.createElement("label");
        etiqueta.textContent = "Pareja Imagen " + numero;
        etiqueta.id = "labelPareja" + numero;

        // para el input
        const input = document.createElement("input");
        input.type = "text";
        input.id = "idPareja" + numero;
        input.placeholder = "Qué imagen quiere para la pareja " + numero + "?";

        // lanzador
        input.addEventListener("change", buscarPalabra);

        // añadir al formulario
        formParejas.appendChild(etiqueta);
        formParejas.appendChild(input);

        // guardar el 'objeto' palabra blob y url local del blob
        parejas.push({ palabra: "", imgDescargada: null, urlImagenDescargada: null });

    }

    // eliminar parejas si corrige
    while (parejas.length > numeroParejas) {

        let numero = parejas.length;

        let inputEliminar = document.getElementById("idPareja" + numero);

        let labelEliminar = document.getElementById("labelPareja" + numero);

        // liberar el blob anterior antes de guardar el nuevo
        if (parejas[parejas.length - 1].urlImagenDescargada !== null) {

            URL.revokeObjectURL(
                parejas[parejas.length - 1].urlImagenDescargada
            );

        }
        // encargarse de la imagen descargada si la hay

        if (parejas[parejas.length - 1].imgDescargada !== null) {

            nImagenesDescargadas--;

        }

        // libera las referencias
        parejas[parejas.length - 1].imgDescargada = null;

        parejas[parejas.length - 1].urlImagenDescargada = null;


        // elimina el html
        inputEliminar.remove();

        labelEliminar.remove();


        // eliminar la última posición del array
        parejas.pop();

    }

    if (nImagenesDescargadas === parejas.length && parejas.length > 0) {

        btnInicio.style.visibility = "visible";

    } else {

        btnInicio.style.visibility = "hidden";

    }

}

async function buscarPalabra() {

    // input que acaba de lanzar el change
    let inputActual = this;


    // idPareja3 -> 3
    let numeroPareja =
        Number(inputActual.id.replace("idPareja", ""));


    // pareja 3 corresponde a parejas[2] porque empieza en 0
    let indice = numeroPareja - 1;


    let palabraNueva = inputActual.value.trim();

    let palabraAnterior = parejas[indice].palabra;


    if (palabraNueva === "") {

        alert("Debes introducir una palabra");

        inputActual.value = palabraAnterior;

        return;
    }


    // pedir imagen a ARASAAC
    let imagenBlob = await apiBusqueda(palabraNueva);


    if (imagenBlob === null) {

        alert("No se encontró ninguna imagen para: " + palabraNueva);

        inputActual.value = palabraAnterior;

        return;
    }


    // Comprueba si esta posición ya tenía imagen
    let yaTeniaImagen =
        parejas[indice].imgDescargada !== null;


    // liberar el blob anterior antes de guardar el nuevo
    if (parejas[indice].urlImagenDescargada !== null) {

        URL.revokeObjectURL(
            parejas[indice].urlImagenDescargada
        );

    }
    // Guardar datos
    parejas[indice].palabra = palabraNueva;

    parejas[indice].imgDescargada = imagenBlob;

    parejas[indice].urlImagenDescargada =
        URL.createObjectURL(imagenBlob);


    // Solo cuenta si era una pareja nueva
    if (yaTeniaImagen === false) {

        nImagenesDescargadas++;

    }


    // Si todas tienen imagen se puede empezar
    if (nImagenesDescargadas === parejas.length) {

        btnInicio.style.visibility = "visible";

    }

}

async function apiBusqueda(palabra) {

    // busca la palabra enviada
    let resultado = await fetch(
        "https://api.arasaac.org/api/pictograms/es/search/" + palabra
    );


    if (!resultado.ok) {

        return null;

    }


    // convierte la respuesta a JSON
    let datos = await resultado.json();


    if (datos.length === 0) {

        return null;

    }

    let idImagen = datos[0]._id;

    let urlImagen =
        "https://api.arasaac.org/api/pictograms/" + idImagen;


    // descarga la imagen
    let respuestaImagen = await fetch(urlImagen);


    if (!respuestaImagen.ok) {

        return null;

    }


    // convierte la imagen descargada a Blob
    let imagenBlob = await respuestaImagen.blob();


    // devuelve el Blob a buscarPalabra()
    return imagenBlob;

}

function limpiarGaleria() {

    let cartas = galeria.querySelectorAll("img");

    cartas.forEach(function (carta) {
        carta.remove();
    });

}

btnInicio.addEventListener("click", function () {

    // preguntamos si quiere reiniciar en caso de partida en curso
    if (partidaEnCurso === true) {

        let reiniciar = confirm(
            "Ya estás jugando. ¿Quieres empezar una nueva?"
        );

        if (reiniciar === false) {
            return;
        }

        limpiarGaleria();
        liberarImagenesJuego();
    }


    partidaEnCurso = true;


    // Vacia el array de imágenes de la partida anterior
    imagenesJuego = [];


    // meter dos veces cada imagen para las parejas
    for (let i = 0; i < parejas.length; i++) {

        let urlJuego =
             URL.createObjectURL(parejas[i].imgDescargada);

        imagenesJuego.push(urlJuego);
        imagenesJuego.push(urlJuego);

    }


    // algoritmo para mezclar el array de imágenes aleatoriamente
    for (let i = imagenesJuego.length - 1; i > 0; i--) {

        let posicionAleatoria =
            Math.floor(Math.random() * (i + 1));

        let auxiliar = imagenesJuego[i];

        imagenesJuego[i] =
            imagenesJuego[posicionAleatoria];

        imagenesJuego[posicionAleatoria] =
            auxiliar;

    }


    // Rreiniciamos las variables del juego
    cartasDescubiertas = 0;
    primeraCartaJuego = null;
    segundaCartaJuego = null;
    parejasEncontradas = 0;


    // configura las columnas que eligió el player
    galeria.style.gridTemplateColumns =
        "repeat(" + nC + ", 1fr)";


    // Creador de las cartas
    for (let i = 0; i < imagenesJuego.length; i++) {

        const carta = document.createElement("img");

        // La primera imagen es la carta 'boca abajo'
        carta.src = "../resources/img/reverse.png";

        // guarda en la carta cuál es su imagen real
        carta.dataset.imagen = imagenesJuego[i];

        // Evento de click en la carta
        carta.addEventListener("click", juegoMemory);

        // añadir a la galería
        galeria.appendChild(carta);

    }

});

function juegoMemory() {

    // ignora otros clicks mientras hay 2 cartas descubiertas
    if (cartasDescubiertas === 2) {
        return;
    }


    // corrige el error de pulsar 2 veces la misma carta
    if (this === primeraCartaJuego) {
        return;
    }


    // cambia la imagen de la carta pulsada
    this.src = this.dataset.imagen;


    // primera carta
    if (cartasDescubiertas === 0) {

        primeraCartaJuego = this;

        cartasDescubiertas = 1;

        return;
    }


    // segunda carta
    segundaCartaJuego = this;

    cartasDescubiertas = 2;


    // comprobar si son parejas
    if (
        primeraCartaJuego.dataset.imagen ===
        segundaCartaJuego.dataset.imagen
    ) {

        // guarda la referencia para luego poder devolver las variables a null
        let carta1 = primeraCartaJuego;
        let carta2 = segundaCartaJuego;


        setTimeout(function () {

            // oculta las dos cartas acertadas
            carta1.style.visibility = "hidden";
            carta2.style.visibility = "hidden";


            parejasEncontradas++;


            // prepara el siguiente intento
            cartasDescubiertas = 0;
            primeraCartaJuego = null;
            segundaCartaJuego = null;


            // comprobación de si se han encontrado todas las parejas
            if (parejasEncontradas === parejas.length) {

                sonidoAplausos.currentTime = 0;
                sonidoAplausos.play();


                setTimeout(function () {

                    limpiarGaleria();

                    liberarImagenesJuego();

                    partidaEnCurso = false;

                }, 1000);

            }

        }, 500);


    } else {

        // si no son parejas reproduce el sonido y la gira

        sonidoFallo.currentTime = 0;
        sonidoFallo.play();


        let carta1 = primeraCartaJuego;
        let carta2 = segundaCartaJuego;


        setTimeout(function () {

            carta1.src = "../resources/img/reverse.png";
            carta2.src = "../resources/img/reverse.png";


            cartasDescubiertas = 0;
            primeraCartaJuego = null;
            segundaCartaJuego = null;

        }, 1000);

    }

}

// funcion para limpiar de la memoria las imagenes duplicadas
function liberarImagenesJuego() {

    for (let i = 0; i < imagenesJuego.length; i++) {

        URL.revokeObjectURL(imagenesJuego[i]);

    }

    imagenesJuego = [];

}