// Variables del html
const btnInicio = document.querySelector("#btnInicio");
const inputColumnas = document.querySelector("#numColumnas");
const inputFilas = document.querySelector("#numFilas");
const formFilasColumnas = document.querySelector("#formFilasColumnas");
const formParejas = document.querySelector("#formParejas");
const galeria = document.querySelector(".galeria");


// Variables principales
let nF = "";
let nC = "";
let parejas = [];
let nImagenesDescargadas = 0;
let partidaEnCurso = false;


// Variables para el juego
let imagenesJuego = [];
let cartasDescubiertas = 0;
let primeraCartaJuego = null;
let segundaCartaJuego = null;
let parejasEncontradas = 0;


// = EXTRA SONIDOS=

const sonidoFallo =
    new Audio("../resources/audio/fallo.mp3");

const sonidoAplausos =
    new Audio("../resources/audio/aplausos.mp3");



// = PASO 2 / INICIALIZACIONES =



// PASO 2.1
// Ocultar el botón de jugar al cargar la página

document.addEventListener("DOMContentLoaded", function () {

    btnInicio.style.visibility = "hidden";

});


// PASO 2.2
// Evitar que los formularios recarguen la página cuando se da al enter

formFilasColumnas.addEventListener("submit", function (evento) {

    evento.preventDefault();

});


formParejas.addEventListener("submit", function (evento) {

    evento.preventDefault();

});


// = PASO 3 / EVENTOS CHANGE DE FILAS Y COLUMNAS =
// - FILAS -

inputFilas.addEventListener("change", function () {

    let valorNuevo = inputFilas.value;


    // Comprobacón de que el número esté entre 1 y 6

    if (
        isNaN(valorNuevo) ||
        valorNuevo === "" ||
        Number(valorNuevo) < 1 ||
        Number(valorNuevo) > 6
    ) {

        alert(
            "El número de filas debe estar entre 1 y 6"
        );

        // Guarda el último valor aceptado
        inputFilas.value = nF;

        return;

    }


    valorNuevo = Number(valorNuevo);


    // Cuando ya tenemos los 2 números, comprobamos que hay pares de cartas

    if (
        nC !== "" &&
        (valorNuevo * nC) % 2 !== 0
    ) {

        alert(
            "Todas las cartas deben tener pareja!! Filas x Columnas debe ser par"
        );

        inputFilas.value = nF;

        return;

    }


    // Guarda el último valor aceptado

    nF = valorNuevo;

    // Crea los inputs de las parejas

    if (nF !== "" && nC !== "") {

        crearElementosFormParejas();

    }

});


// - COLUMNAS -

inputColumnas.addEventListener("change", function () {

    let valorNuevo = inputColumnas.value;


    if (
        isNaN(valorNuevo) ||
        valorNuevo === "" ||
        Number(valorNuevo) < 1 ||
        Number(valorNuevo) > 6
    ) {

        alert(
            "El número de columnas debe estar entre 1 y 6"
        );

        inputColumnas.value = nC;

        return;

    }


    valorNuevo = Number(valorNuevo);


    if (
        nF !== "" &&
        (nF * valorNuevo) % 2 !== 0
    ) {

        alert(
            "Todas las cartas deben tener pareja!! Filas x Columnas debe ser par"
        );

        inputColumnas.value = nC;

        return;

    }


    nC = valorNuevo;


    if (nF !== "" && nC !== "") {

        crearElementosFormParejas();

    }

});

// = PASO 4 / CREAR ELEMENTOS DEL FORMULARIO DE PAREJAS =

function crearElementosFormParejas() {

    let numeroParejas = (nF * nC) / 2;

    // Añade los inputs que hagan falta

    while (parejas.length < numeroParejas) {

        let numero = parejas.length + 1;

        // Crea el label

        const etiqueta =
            document.createElement("label");

        etiqueta.textContent =
            "Pareja Imagen " + numero;

        etiqueta.id =
            "labelPareja" + numero;


        // Crea el input

        const input =
            document.createElement("input");

        input.type = "text";

        input.id =
            "idPareja" + numero;

        input.placeholder =
            "Imagen para la pareja " + numero;


        // Cada input ejecuta buscarPalabra cuando cambia

        input.addEventListener(
            "change",
            buscarPalabra
        );


        // Añade los elementos al formulario

        formParejas.appendChild(etiqueta);

        formParejas.appendChild(input);


        // Crear la posición que le toca en el array parejas[]

        parejas.push({

            palabra: "",

            imgDescargada: null,

            urlImagenDescargada: null

        });

    }

    // Elimina los inputs si sobran al modificar

    while (parejas.length > numeroParejas) {

        let numero = parejas.length;


        let inputEliminar =
            document.getElementById(
                "idPareja" + numero
            );

        let labelEliminar =
            document.getElementById(
                "labelPareja" + numero
            );


        // Reduce el contador si esta pareja ya tiene la imagen descargada para evitar que JUGAR se quede visibleee

        if (
            parejas[parejas.length - 1]
                .imgDescargada !== null
        ) {

            nImagenesDescargadas--;

        }


        // Pone a null el blob y la URL

        parejas[parejas.length - 1]
            .imgDescargada = null;

        parejas[parejas.length - 1]
            .urlImagenDescargada = null;


        // Elimina elementos del DOM

        inputEliminar.remove();

        labelEliminar.remove();


        // Eliminar última posición del array

        parejas.pop();

    }

    // Si al cambiar filas/columnas ya no están todas las imágenes preparadas, ocultamos JUGAR

    if (
        nImagenesDescargadas === parejas.length &&
        parejas.length > 0
    ) {

        btnInicio.style.visibility = "visible";

    } else {

        btnInicio.style.visibility = "hidden";

    }

}

// = PASO 5 / BUSCAR PALABRA =

async function buscarPalabra() {


    // this es el último change que se activó

    let inputActual = this;

    let numeroPareja =
        Number(
            inputActual.id.replace(
                "idPareja",
                ""
            )
        );


    // Como los arrays empiezan por 0, se resta 1 al número para que se iguale al indice en parejas[]

    let indice = numeroPareja - 1;

    // Palabra introducida

    let palabraNueva =
        inputActual.value;


    // Se almacena la palabra anterior para recuperarla si falla la api

    let palabraAnterior =
        parejas[indice].palabra;


    // Llamada a la API

    let imagenBlob =
        await apiBusqueda(palabraNueva);


    // Si la API no encuentra imagen

    if (imagenBlob === null) {

        alert(
            "No se encontró imagen para: " +
            palabraNueva
        );


        // recupera la que estaba

        inputActual.value =
            palabraAnterior;


        return;

    }



    // = EXTRA FIX =
    // Si this ya tenía una imagen, no se debe incrementar otra vez nImagenesDescargadas
    // El error era que al cambiar "gato" por "perro" contaba como dos imágenes aunque siga siendo una sola pareja.

    let yaTeniaImagen = parejas[indice].imgDescargada !== null;

    // Guardamos los datos en parejas[]

    parejas[indice].palabra =
        palabraNueva;

    parejas[indice].imgDescargada =
        imagenBlob;

    parejas[indice].urlImagenDescargada =
        URL.createObjectURL(imagenBlob);

    // = EXTRA FIX =

    if (yaTeniaImagen === false) {

        nImagenesDescargadas++;

    }

    // Cuando todas las imágenes estén descargadas mostramos JUGAR

    if (
        nImagenesDescargadas === parejas.length
    ) {

        btnInicio.style.visibility = "visible";

    }

}

// = PASO 6 / API ARASAAC =

async function apiBusqueda(palabra) {

    // Busca el pictograma pedido con la api

    let resultado = await fetch(

        "https://api.arasaac.org/api/pictograms/es/search/" +
        palabra

    );


    if (!resultado.ok) {

        return null;

    }

    // Convierte el resultado en JSON

    let datos =
        await resultado.json();


    // Control de si no existen resultados

    if (datos.length === 0) {

        return null;

    }


    // Guardamos el primer resultado devuelto por ARASAAC

    let idImagen =
        datos[0]._id;


    // URL de la imagen

    let urlImagen =
        "https://api.arasaac.org/api/pictograms/" +
        idImagen;


    // Descarga imagen

    let respuestaImagen =
        await fetch(urlImagen);


    if (!respuestaImagen.ok) {

        return null;

    }

    // Convierte la imagen a Blob

    let imagenBlob =
        await respuestaImagen.blob();


    // devuelve el Blob o null

    return imagenBlob;

}

// =PASO 7 / EVENTO CLICK DE JUGAR =

btnInicio.addEventListener("click", function () {

    // Control de si hay partida en curso o no

    if (partidaEnCurso === true) {


        let reiniciar = confirm(

            "Ya ha comenzado la partida. " +
            "¿Quieres iniciar otra?"

        );


        // Puede pulsar cancelar para continuar con la partida actual

        if (reiniciar === false) {

            return;

        }


        // Si decide iniciar otra elimina las cartas actuales

        let cartas =
            galeria.querySelectorAll("img");


        cartas.forEach(function (carta) {

            carta.remove();

        });


        // Vacia el array de imágenes

        imagenesJuego = [];

    }

    // Empezar la partida

    partidaEnCurso = true;


    imagenesJuego = [];


    // Duplica la URL para tener parejas

    for ( let i = 0; i < parejas.length; i++) {

        imagenesJuego.push(
            parejas[i].urlImagenDescargada
        );

        imagenesJuego.push(
            parejas[i].urlImagenDescargada
        );

    }

    // Mezcla el array para que las parejas sean aleatorias siempre

    for (let i = imagenesJuego.length - 1;i > 0;i--) {

        let posicionAleatoria =
            Math.floor(
                Math.random() * (i + 1)
            );


        let auxiliar =
            imagenesJuego[i];


        imagenesJuego[i] =
            imagenesJuego[posicionAleatoria];


        imagenesJuego[posicionAleatoria] =
            auxiliar;

    }

    // INICIALIZAR VARIABLES DEL JUEGO

    cartasDescubiertas = 0;

    primeraCartaJuego = null;

    segundaCartaJuego = null;

    parejasEncontradas = 0;

    // Adaptación del grid del css para que se coloquen bien las cartas

    galeria.style.gridTemplateColumns =
        "repeat(" + nC + ", 1fr)";

    // Crea las cartas

    for ( let i = 0; i < imagenesJuego.length; i++) {

        const carta =
            document.createElement("img");


        // Carta boca abajo

        carta.src =
            "../resources/img/reverse.png";


        // almacena la URL de la imagen real en un dataset para poder compararlas después

        carta.dataset.imagen =
            imagenesJuego[i];


        // Eventode hacer clic en la carta

        carta.addEventListener(
            "click",
            juegoMemory
        );


        // mostrar la carta en la galería

        galeria.appendChild(carta);

    }

});

// = PASO 7 / FUNCIÓN juegoMemory() =


function juegoMemory() {


    // Mientras dos cartas descubiertas se ignoran los clics

    if (cartasDescubiertas === 2) {

        return;

    }



    // = EXTRA =
    // Evitar que una misma carta se compare consigo misma si se da clic de nuevo en la misma

    if (this === primeraCartaJuego) {

        return;

    }

    // Muestra la imagen (la gira)

    this.src =
        this.dataset.imagen;

    // Primera carta descubierta

    if (cartasDescubiertas === 0) {

        primeraCartaJuego = this;

        cartasDescubiertas = 1;

        return;

    }

    // Segunda carta descubierta


    segundaCartaJuego = this;

    cartasDescubiertas = 2;

    // La comprobación de si son iguales

    if (
        primeraCartaJuego.dataset.imagen ===
        segundaCartaJuego.dataset.imagen
    ) {


        let carta1 =
            primeraCartaJuego;

        let carta2 =
            segundaCartaJuego;



        // = EXTRA =
        // Como la segunda carta se gira muy rápido, esta función retarda un poco el ocultarlas para que de tiempo a verla

        setTimeout(function () {

            carta1.style.visibility =
                "hidden";

            carta2.style.visibility =
                "hidden";


            parejasEncontradas++;


            cartasDescubiertas = 0;

            primeraCartaJuego = null;

            segundaCartaJuego = null;



            // = EXTRA FIX =
            // Como el formulario sigue activo durante la partida, aquí uso el length de ESTA partida no el el length actual de parejas[]

            if (
                parejasEncontradas ===
                imagenesJuego.length / 2
            ) {


                // = EXTRA =
                // Sonido de la victoooria

                sonidoAplausos.currentTime = 0;

                sonidoAplausos.play();

                // Elimina cartas creadas al acabar

                let cartas =
                    galeria.querySelectorAll("img");


                cartas.forEach(function (carta) {

                    carta.remove();

                });


                // Vacia array de imágenes

                imagenesJuego = [];


                partidaEnCurso = false;



                // = EXTRA =
                // Mensaje final y posibilidad de jugar otra partida

                let jugarOtra = confirm(
                    "¡GANAAAAASTE! QUIERES JUGAR OTRA?"
                );


                if (jugarOtra === true) {

                    btnInicio.click();

                }

            }


        }, 500);

    } else {


        // = EXTRA =
        // Sonido de fallo

        sonidoFallo.currentTime = 0;

        sonidoFallo.play();

        let carta1 =
            primeraCartaJuego;

        let carta2 =
            segundaCartaJuego;



        // = EXTRA =
        // Deja las cartas visibles antes de taparlas por un segundo

        setTimeout(function () {


            carta1.src =
                "../resources/img/reverse.png";

            carta2.src =
                "../resources/img/reverse.png";


            cartasDescubiertas = 0;

            primeraCartaJuego = null;

            segundaCartaJuego = null;


        }, 1000);

    }

}