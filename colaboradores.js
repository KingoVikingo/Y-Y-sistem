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
        fechaSalida: ""
    });
    guardarColaboradores();
    mostrarColaboradores();
    formulario.reset();
});