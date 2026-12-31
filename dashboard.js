const links = document.querySelectorAll("nav a");
const contenido = document.querySelector(".contenido");
const modal = document.querySelector("#modal-proveedor");

links.forEach(function (link) {
    link.addEventListener("click", function (e) {
        if (link.getAttribute("href") !== "#") return;
        e.preventDefault();
        const seccion = link.textContent;

        if (seccion.includes("Proveedores")) {
            contenido.innerHTML = `
                <div class="seccion-header">
                    <h1>📦 Proveedores</h1>
                    <button class="btn-crear">+ Crear proveedor</button>
                </div>
                <input type="text" class="buscador" placeholder="Buscar proveedor o producto...">
                <div class="lista-proveedores">
                    <p>No hay proveedores registrados aún.</p>
                </div>
            `;
        } else {
            contenido.innerHTML = "<h1>" + seccion + "</h1><p>Sección en construcción...</p>";
        }
    });
});

document.addEventListener("click", function (e) {
    if (e.target.closest(".btn-crear, [data-abrir='proveedor']")) {
        modal.showModal();
    }
    if (e.target.closest(".btn-cancelar")) {
        modal.close();
    }
});