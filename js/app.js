// 🧠 1️⃣ Función para obtener la API Key desde tu endpoint MockAPI
async function getApiKey() {
  try {
    // 📡 Hacemos una solicitud GET al endpoint que devuelve el JSON con la API Key
    const res = await fetch("https://690a3d7d1a446bb9cc21e87b.mockapi.io/apiKeyOpenAI");

    // ⚠️ Verificamos que la respuesta sea exitosa
    if (!res.ok) {
      throw new Error("Error al obtener la API Key del servidor");
    }

    // 📦 Convertimos la respuesta a JSON
    const data = await res.json();

    // 🗝️ El MockAPI devuelve un arreglo con objetos, tomamos el primero y accedemos a su campo "apikey"
    const apiKey = Array.isArray(data) ? data[0].apikey : data.apikey;

    console.log("🔑 API Key obtenida desde MockAPI:", apiKey);

    // Retornamos la clave
    return apiKey;

  } catch (error) {
    console.error("❌ No se pudo obtener la API Key:", error);
    throw error;
  }
}

// 🧩 2️⃣ Obtenemos los elementos del DOM
const btnEvaluate = document.getElementById("btnEvaluate");
const btnClear = document.getElementById("btnClear");
const operationInput = document.getElementById("operationInput");
const statusMessage = document.getElementById("statusMessage");
const resultValue = document.getElementById("resultValue");
const resultLatex = document.getElementById("resultLatex");

// 🧮 3️⃣ Evento principal de “Evaluar”
btnEvaluate.addEventListener("click", async () => {
  const operation = operationInput.value.trim();

  if (!operation) {
    statusMessage.textContent = "Escribe una operación primero.";
    statusMessage.classList.remove("text-muted");
    statusMessage.classList.add("text-danger");
    return;
  }

  // Mensaje temporal mientras se procesa
  statusMessage.textContent = "Consultando OpenAI...";
  statusMessage.classList.remove("text-danger");
  statusMessage.classList.add("text-muted");

  resultValue.innerHTML = '<span class="text-muted">Calculando…</span>';
  resultLatex.innerHTML = '<span class="text-muted">Calculando…</span>';

  try {
    // 🔐 Obtenemos la API key desde tu API antes de llamar a OpenAI
    const OPENAI_API_KEY = await getApiKey();

    // 📡 Llamada a la API de OpenAI usando la API key dinámica
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: `
          Eres una calculadora matemática.
          Debes evaluar la siguiente operación de manera precisa.
          Responde SOLO este JSON:
          {
            "resultado": number,
            "latex": string
          }
          Operación: ${operation}
        `,
        temperature: 0,
      }),
    });

    if (!response.ok) {
      throw new Error(`Error HTTP ${response.status}`);
    }

    const data = await response.json();
    console.log("📩 Respuesta de OpenAI:", data);

    let rawText = data.output_text || data.output?.[0]?.content?.[0]?.text || "";
    if (!rawText) throw new Error("No se encontró texto en la respuesta.");

    rawText = rawText.trim().replace(/^```json|```$/g, "");
    const parsed = JSON.parse(rawText);

    resultValue.textContent = parsed.resultado;
    resultLatex.innerHTML = `$$${parsed.latex}$$`;

    if (window.MathJax?.typesetPromise) {
      window.MathJax.typesetPromise();
    }

    statusMessage.textContent = "Operación evaluada correctamente ✅";
    statusMessage.classList.remove("text-danger");
    statusMessage.classList.add("text-success");

  } catch (err) {
    console.error(err);
    statusMessage.textContent = "Ocurrió un error al consultar la API.";
    statusMessage.classList.remove("text-success", "text-muted");
    statusMessage.classList.add("text-danger");

    resultValue.innerHTML = '<span class="text-muted">Sin resultado…</span>';
    resultLatex.innerHTML = '<span class="text-muted">Sin resultado…</span>';
  }
});

// 🧹 4️⃣ Botón para limpiar campos
btnClear.addEventListener("click", () => {
  operationInput.value = "";
  statusMessage.textContent = "";
  resultValue.innerHTML = '<span class="text-muted">Sin resultado aún…</span>';
  resultLatex.innerHTML = '<span class="text-muted">Sin resultado aún…</span>';
});
