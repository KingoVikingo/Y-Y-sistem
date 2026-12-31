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

let seleccionado = null; // persona del expediente abierto
let editando = null;     // null significa que es alguien nuevo

formulario.addEventListener("submit", () => {
    const datos = Object.fromEntries(new FormData(formulario));
    datos.nombre = datos.nombre.trim();
    datos.cargo = datos.cargo.trim();

    if (editando) {
        Object.assign(editando, datos);
    } else {
        colaboradores.push(datos);
    }
    guardarColaboradores();
    mostrarColaboradores();
});

modal.addEventListener("close", () => {
    editando = null;
    formulario.reset();
    document.querySelector("#titulo-colaborador").textContent = "Nuevo colaborador";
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
                ["Correo", persona.correo || "—"],
        ["Emergencia", persona.emergenciaNombre || "—"],
        ["Teléfono de emergencia", persona.emergenciaTelefono || "—"],
        ["Estado civil", persona.estadoCivil || "—"],
        ["Dirección", persona.direccion || "—"],
                ["Tipo de sangre", persona.tipoSangre || "—"],
        ["Condiciones o alergias", persona.alergias || "—"],
        ["Cargo", persona.cargo],
        ["Ingreso", formatearFecha(fechaIngreso)],
        ["Años en la empresa", fechaIngreso ? calcularAnios(fechaIngreso, fechaSalida) : "—"],
        ["Salida", formatearFecha(fechaSalida)]
    ];

    document.querySelector("#exp-nombre").textContent = persona.nombre;
    document.querySelector("#exp-datos").replaceChildren(
        ...filas.flatMap(([titulo, valor]) => [crearElemento("dt", titulo), crearElemento("dd", valor)])
    );
    seleccionado = persona;
    document.querySelector("#btn-estado").textContent =
        persona.fechaSalida ? "Reactivar" : "Marcar inactivo";
        formPago.reset();
    mostrarPagos(persona);
        modalExpediente.showModal();
}

document.querySelector("#btn-cerrar").addEventListener("click", () => modalExpediente.close());
document.querySelector("#btn-editar").addEventListener("click", () => {
    editando = seleccionado;
    for (const campo of formulario.querySelectorAll("[name]")) {
        campo.value = editando[campo.name] || "";
    }
    document.querySelector("#titulo-colaborador").textContent = "Editar colaborador";
    modalExpediente.close();
    modal.showModal();
});

document.querySelector("#btn-estado").addEventListener("click", () => {
    const estaActivo = !seleccionado.fechaSalida;
    const accion = estaActivo ? "Marcar como inactivo" : "Reactivar";
    if (!confirm(`¿${accion} a ${seleccionado.nombre}?`)) return;

    seleccionado.fechaSalida = estaActivo ? new Date().toLocaleDateString("en-CA") : "";
    guardarColaboradores();
    mostrarColaboradores();
    modalExpediente.close();
});
const formPago = document.querySelector("#form-pago");

function mostrarPagos(persona) {
    const pagos = [...(persona.pagos || [])].sort((a, b) => b.fecha.localeCompare(a.fecha));

    const filas = pagos.map(pago => {
        const [dia, hora] = pago.fecha.split("T");
        return crearElemento("li", `$${pago.monto.toFixed(2)} · ${formatearFecha(dia)} ${hora}`);
    });

    if (filas.length) {
        filas[0].className = "ultimo-pago";
    } else {
        filas.push(crearElemento("li", "Sin pagos registrados"));
    }
    document.querySelector("#lista-pagos").replaceChildren(...filas);

    // Propone la fecha y hora actuales
    document.querySelector("#fecha-pago").value =
        new Date().toLocaleString("sv-SE").slice(0, 16).replace(" ", "T");
}

formPago.addEventListener("submit", (e) => {
    e.preventDefault(); // la ventana se queda abierta
    const datos = new FormData(formPago);

    seleccionado.pagos = seleccionado.pagos || [];
    seleccionado.pagos.push({ monto: Number(datos.get("monto")), fecha: datos.get("fecha") });

    guardarColaboradores();
    formPago.reset();
    mostrarPagos(seleccionado);
});