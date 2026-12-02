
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

