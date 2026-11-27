
// los elementos del html
const btnInicio = document.querySelector("#btnInicio");
const inputColumnas = document.querySelector("#numColumnas");
const inputFilas = document.querySelector("#numFilas");
const formFilasColumnas = document.querySelector("#formFilasColumnas");
const formParejas = document.querySelector("#formParejas");
const galeria = document.querySelector(".galeria");

// var globales

let nF = 0;
let nC = 0;
let parejas = [];
let nImagenesDescargadas = 0;
let partidaEnCurso = false;

// esconder el botón de iniciar
document.addEventListener("DOMContentLoaded", function() {
    
    btnInicio.style.visibility = "hidden";

});

// evitan que recarge la página al enviar los form con un enter que es exactamente lo que va a pulsar el 99% de los usuarios al rellenar
formFilasColumnas.addEventListener("submit", function(evento) {

    evento.preventDefault();

});

formColumnas.addEventListener("submit", function(evento) {

    evento.preventDefault();

});

inputFilas.addEventListener("change", function () {

    let valorNuevo = inputFilas.value;

    // comprobacion de numero 1-6 y evitar vacios
    if (isNaN(valorNuevo) || valorNuevo === 0 || Number(valorNuevo) < 1 || Number(valorNuevo) > 6) {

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

    if (nF !== 0 && nC !== "") {
        // el futuro método crearElementosFormParejas();
    }

});



