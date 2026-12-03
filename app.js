// Chatbot de turnos - front-end estático.
// Envía la pregunta al webhook de Make y muestra la respuesta.
const WEBHOOK_URL = "https://hook.us2.make.com/u33gs37lvkudezvaf3tpysybkyqi9qng";

const chat = document.getElementById("chat");
const formulario = document.getElementById("chatForm");
const input = document.getElementById("pregunta");

formulario.addEventListener("submit", async (e) => {
    e.preventDefault();
    const pregunta = input.value.trim();
    if (pregunta === "") return;

    agregarMensaje("usuario", pregunta);
    input.value = "";
    const cargando = agregarMensaje("bot", "⏳ Pensando...", "cargando");

    let respuesta;
    try {
        respuesta = await obtenerRespuesta(pregunta);
    } catch (error) {
        console.error(error);
        respuesta = "Ocurrió un error al contactar al servidor. Intentá de nuevo en unos segundos.";
    }
    cargando.remove();
    agregarMensaje("bot", respuesta);
});

// Usa textContent (no innerHTML) para evitar inyección de HTML/XSS.
function agregarMensaje(tipo, texto, claseExtra = "") {
    const div = document.createElement("div");
    div.className = `mensaje ${tipo} ${claseExtra}`.trim();
    div.textContent = texto;
    chat.appendChild(div);
    chat.scrollTop = chat.scrollHeight;
    return div;
}

async function obtenerRespuesta(pregunta) {
    const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pregunta })
    });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const datos = await response.json();
    return typeof datos.respuesta === "string" ? datos.respuesta : "No recibí una respuesta válida.";
}
