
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



