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

    const avatar = crearAvatar(persona);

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
    validarFechas();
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

function crearSeccion([titulo, filas]) {
    const lista = document.createElement("dl");
    lista.className = "expediente";
    for (const [nombre, valor] of filas) {
        // ?? y la comparación conservan el 0 (menos de un año en la empresa)
        lista.append(crearElemento("dt", nombre), crearElemento("dd", valor === "" ? "—" : valor ?? "—"));
    }
    return [crearElemento("h3", titulo), lista];
}

function abrirExpediente(persona) {
    const { fechaNacimiento, fechaIngreso, fechaSalida } = persona;
    const secciones = [
        ["Datos personales", [
            ["Cédula", persona.cedula],
            ["Fecha de nacimiento", formatearFecha(fechaNacimiento)],
            ["Edad", fechaNacimiento ? calcularAnios(fechaNacimiento) + " años" : ""],
            ["Estado civil", persona.estadoCivil],
            ["Dirección", persona.direccion]
        ]],
        ["Contacto", [
            ["Celular", persona.celular],
            ["Correo", persona.correo],
            ["Emergencia", persona.emergenciaNombre],
            ["Teléfono de emergencia", persona.emergenciaTelefono]
        ]],
        ["Información médica", [
            ["Tipo de sangre", persona.tipoSangre],
            ["Condiciones o alergias", persona.alergias]
        ]],
        ["Datos laborales", [
            ["Cargo", persona.cargo],
            ["Estado", fechaSalida ? "Inactivo" : "Activo"],
            ["Ingreso", formatearFecha(fechaIngreso)],
            ["Años en la empresa", fechaIngreso ? calcularAnios(fechaIngreso, fechaSalida) : ""],
            ["Salida", formatearFecha(fechaSalida)]
        ]]
    ];

    document.querySelector("#exp-nombre").textContent = persona.nombre;
    document.querySelector("#exp-datos").replaceChildren(...secciones.flatMap(crearSeccion));
    seleccionado = persona;
    document.querySelector("#btn-estado").textContent =
        persona.fechaSalida ? "Reactivar" : "Marcar inactivo";
        formPago.reset();
    mostrarPagos(persona);
    mostrarFoto(persona);
        modalExpediente.showModal();
}

document.querySelector("#btn-cerrar").addEventListener("click", () => modalExpediente.close());
document.querySelector("#btn-editar").addEventListener("click", () => {
    editando = seleccionado;
    for (const campo of formulario.querySelectorAll("[name]")) {
        campo.value = editando[campo.name] || "";
    }
    validarFechas();
    document.querySelector("#titulo-colaborador").textContent = "Editar colaborador";
    modalExpediente.close();
    modal.showModal();
});

document.querySelector("#btn-estado").addEventListener("click", () => {
    const estaActivo = !seleccionado.fechaSalida;
    const accion = estaActivo ? "Marcar como inactivo" : "Reactivar";
    const hoy = new Date().toLocaleDateString("en-CA");
    if (estaActivo && seleccionado.fechaIngreso > hoy) {
        alert("La fecha de ingreso es futura. Corrígela antes de marcarlo como inactivo.");
        return;
    }
    if (!confirm(`¿${accion} a ${seleccionado.nombre}?`)) return;

    seleccionado.fechaSalida = estaActivo ? hoy : "";
    guardarColaboradores();
    mostrarColaboradores();
    modalExpediente.close();
});
const formPago = document.querySelector("#form-pago");

function crearFilaPago(persona, pago) {
    const [dia, hora] = pago.fecha.split("T");
    const texto = `$${pago.monto.toFixed(2)} · ${formatearFecha(dia)} ${hora}`;
    const fila = document.createElement("li");

    if (pago.anulado) {
        fila.append(crearElemento("s", texto), ` Anulado el ${formatearFecha(pago.anulado)}`);
        return fila;
    }

    const boton = crearElemento("button", "Anular");
    boton.type = "button";
    boton.className = "btn-cancelar";
    boton.addEventListener("click", () => {
        if (!confirm(`¿Anular el pago ${texto}?`)) return;
        pago.anulado = new Date().toLocaleDateString("en-CA");
        guardarColaboradores();
        mostrarPagos(persona);
    });
    fila.append(texto + " ", boton);
    return fila;
}

function mostrarPagos(persona) {
    const pagos = [...(persona.pagos || [])].sort((a, b) => b.fecha.localeCompare(a.fecha));

    const filas = pagos.map(pago => crearFilaPago(persona, pago));
    const vigente = pagos.findIndex(pago => !pago.anulado);

    if (vigente >= 0) filas[vigente].className = "ultimo-pago";
    if (!filas.length) filas.push(crearElemento("li", "Sin pagos registrados"));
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

function crearAvatar(persona) {
    const avatar = persona.foto
        ? document.createElement("img")
        : crearElemento("span", obtenerIniciales(persona.nombre));
    if (persona.foto) {
        avatar.src = persona.foto;
        avatar.alt = "";
    }
    avatar.className = "avatar";
    return avatar;
}

function mostrarFoto(persona) {
    document.querySelector("#exp-foto").replaceChildren(crearAvatar(persona));
}

// Recorta un cuadrado al centro y lo reduce a 200x200
async function reducirFoto(archivo) {
    const imagen = await createImageBitmap(archivo);
    const lado = Math.min(imagen.width, imagen.height);
    const lienzo = document.createElement("canvas");
    lienzo.width = lienzo.height = 200;
    lienzo.getContext("2d").drawImage(imagen,
        (imagen.width - lado) / 2, (imagen.height - lado) / 2, lado, lado,
        0, 0, 200, 200);
    return lienzo.toDataURL("image/jpeg", 0.8);
}

const inputFoto = document.querySelector("#foto");

inputFoto.addEventListener("change", async () => {
    const archivo = inputFoto.files[0];
    if (!archivo) return;
    const persona = seleccionado;

    try {
        persona.foto = await reducirFoto(archivo);
    } catch {
        alert("Ese archivo no es una imagen válida");
        return;
    }
    guardarColaboradores();
    mostrarColaboradores();
    mostrarFoto(persona);
    inputFoto.value = "";
});

const campoIngreso = document.querySelector("#fecha-ingreso");
const campoSalida = document.querySelector("#fecha-salida");

function validarFechas() {
    const esAnterior = campoIngreso.value && campoSalida.value && campoSalida.value < campoIngreso.value;
    campoSalida.setCustomValidity(esAnterior ? "La salida no puede ser anterior al ingreso" : "");
}

campoIngreso.addEventListener("input", validarFechas);
campoSalida.addEventListener("input", validarFechas);
