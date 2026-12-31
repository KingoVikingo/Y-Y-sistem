const CLAVE = "colaboradores";

// Datos de ejemplo: solo se usan si todavía no hay nada guardado.
const EJEMPLOS = [
    { nombre: "Ana Ejemplo", cargo: "Cajera", fechaSalida: "" },
    { nombre: "Luis Prueba", cargo: "Bodeguero", fechaSalida: "" },
    { nombre: "María Demo", cargo: "Vendedora", fechaSalida: "2026-03-15" }
];

function cargarColaboradores() {
    const guardado = localStorage.getItem(CLAVE);
    return guardado ? JSON.parse(guardado) : EJEMPLOS;
}

function guardarColaboradores() {
    localStorage.setItem(CLAVE, JSON.stringify(colaboradores));
}

const colaboradores = cargarColaboradores();

function obtenerIniciales(nombre) {
    return nombre.split(" ").map(palabra => palabra[0]).slice(0, 2).join("");
}

function crearElemento(etiqueta, texto) {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    return elemento;
}

function crearTarjeta(persona) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "colaborador";

    const avatar = crearElemento("span", obtenerIniciales(persona.nombre));
    avatar.className = "avatar";

    const estado = persona.fechaSalida
        ? "Salió: " + persona.fechaSalida.split("-").reverse().join("/")
        : "Activo";

    tarjeta.append(
        avatar,
        crearElemento("h3", persona.nombre),
        crearElemento("p", persona.cargo + " · " + estado)
    );
        const boton = crearElemento("button", "Ver expediente");
    boton.type = "button";
    boton.className = "btn-cancelar";
    boton.addEventListener("click", () => abrirExpediente(persona));
    tarjeta.append(boton);
    return tarjeta;
}

function mostrarColaboradores() {
    const activos = colaboradores.filter(persona => !persona.fechaSalida);
    const historial = colaboradores.filter(persona => persona.fechaSalida);

    document.querySelector("#lista-activos").replaceChildren(...activos.map(crearTarjeta));
    document.querySelector("#lista-historial").replaceChildren(...historial.map(crearTarjeta));
    document.querySelector("#contador").textContent = activos.length;
}

mostrarColaboradores();

const modal = document.querySelector("#modal-colaborador");
const formulario = document.querySelector("#form-colaborador");

document.querySelector("#btn-agregar").addEventListener("click", () => modal.showModal());
document.querySelector("#btn-cancelar").addEventListener("click", () => modal.close());

formulario.addEventListener("submit", () => {
    const datos = new FormData(formulario);

    colaboradores.push({
        nombre: datos.get("nombre").trim(),
        cedula: datos.get("cedula"),
        celular: datos.get("celular"),
        cargo: datos.get("cargo").trim(),
        fechaNacimiento: datos.get("fechaNacimiento"),
        fechaIngreso: datos.get("fechaIngreso"),
        fechaSalida: ""
    });
    guardarColaboradores();
    mostrarColaboradores();
    formulario.reset();
});

const modalExpediente = document.querySelector("#modal-expediente");

function calcularAnios(desde, hasta) {
    const inicio = new Date(desde + "T00:00");
    const fin = hasta ? new Date(hasta + "T00:00") : new Date();
    let anios = fin.getFullYear() - inicio.getFullYear();
    const faltaCumplir = fin.getMonth() < inicio.getMonth() ||
        (fin.getMonth() === inicio.getMonth() && fin.getDate() < inicio.getDate());
    return faltaCumplir ? anios - 1 : anios;
}

function formatearFecha(fecha) {
    return fecha ? fecha.split("-").reverse().join("/") : "—";
}

function abrirExpediente(persona) {
    const { fechaNacimiento, fechaIngreso, fechaSalida } = persona;
    const filas = [
        ["Cédula", persona.cedula || "—"],
        ["Fecha de nacimiento", formatearFecha(fechaNacimiento)],
        ["Edad", fechaNacimiento ? calcularAnios(fechaNacimiento) + " años" : "—"],
        ["Celular", persona.celular || "—"],
        ["Cargo", persona.cargo],
        ["Ingreso", formatearFecha(fechaIngreso)],
        ["Años en la empresa", fechaIngreso ? calcularAnios(fechaIngreso, fechaSalida) : "—"],
        ["Salida", formatearFecha(fechaSalida)]
    ];

    document.querySelector("#exp-nombre").textContent = persona.nombre;
    document.querySelector("#exp-datos").replaceChildren(
        ...filas.flatMap(([titulo, valor]) => [crearElemento("dt", titulo), crearElemento("dd", valor)])
    );
    modalExpediente.showModal();
}

document.querySelector("#btn-cerrar").addEventListener("click", () => modalExpediente.close());