const canvas = document.getElementById("boletaCanvas");
const ctx = canvas.getContext("2d");

const FONT_FAMILY = '"HarmonyOS Sans", system-ui, -apple-system, sans-serif';

const inputs = {
  rut: document.getElementById("rut"),
  fecha: document.getElementById("fecha"),
  monto: document.getElementById("monto"),
  transferencia: document.getElementById("transferencia")
};

// Posiciones relativas (porcentaje de ancho y alto de boleta2.png)
const POSICIONES = {
  rut:           { x: 0.160, y: 0.380, align: "left" },
  fecha:         { x: 0.434, y: 0.380, align: "left" },
  monto:         { x: 0.6955, y: 0.380, align: "left" },
  transferencia: { x: 0.160, y: 0.514, align: "left" }
};

const fondo = new Image();
fondo.src = "./boleta2.png";

function formatearFechaActual() {
  const ahora = new Date();
  const dd = String(ahora.getDate()).padStart(2, "0");
  const mm = String(ahora.getMonth() + 1).padStart(2, "0");
  const yyyy = ahora.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function horaAleatoria() {
  const h = String(Math.floor(Math.random() * 24)).padStart(2, "0");
  const m = String(Math.floor(Math.random() * 60)).padStart(2, "0");
  return `${h}:${m}`;
}

// 15 caracteres combinando mayúsculas, minúsculas y números
function generarNumeroTransaccion(largo = 15) {
  const caracteres = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let resultado = "";
  for (let i = 0; i < largo; i++) {
    resultado += caracteres[Math.floor(Math.random() * caracteres.length)];
  }
  return resultado;
}

async function cargarFuentes() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load(`100 32px ${FONT_FAMILY}`),
      document.fonts.load(`300 32px ${FONT_FAMILY}`),
      document.fonts.load(`400 32px ${FONT_FAMILY}`),
      document.fonts.load(`500 32px ${FONT_FAMILY}`),
      document.fonts.load(`700 32px ${FONT_FAMILY}`),
      document.fonts.load(`900 32px ${FONT_FAMILY}`)
    ]);
    await document.fonts.ready;
  } catch (_) {}
}

function dibujarTexto(texto, pos, fontSize, color = "#111827", peso = 500) {
  ctx.fillStyle = color;
  ctx.font = `${peso} ${fontSize}px ${FONT_FAMILY}`;
  ctx.textAlign = pos.align;
  ctx.textBaseline = "middle";
  ctx.fillText(texto || "", canvas.width * pos.x, canvas.height * pos.y);
}

function renderBoleta() {
  if (!fondo.complete || fondo.naturalWidth === 0) return;

  canvas.width = fondo.naturalWidth;
  canvas.height = fondo.naturalHeight;

  // Imagen de fondo
  ctx.drawImage(fondo, 0, 0, canvas.width, canvas.height);

  // Tamaño proporcional al ancho de la imagen
  const fontSize = Math.round(canvas.width * 0.027);

  dibujarTexto(inputs.rut.value.trim(), POSICIONES.rut, fontSize);
  dibujarTexto(inputs.fecha.value.trim(), POSICIONES.fecha, fontSize);
  dibujarTexto(inputs.monto.value.trim(), POSICIONES.monto, fontSize);
  dibujarTexto(inputs.transferencia.value.trim(), POSICIONES.transferencia, fontSize, "#111827", 500);
}

function canvasToBlobAsync(canvasEl, type = "image/png") {
  return new Promise((resolve) => {
    if (canvasEl.toBlob) {
      canvasEl.toBlob((blob) => resolve(blob), type);
      return;
    }
    try {
      const dataUrl = canvasEl.toDataURL(type);
      const [meta, b64] = dataUrl.split(",");
      const mime = meta.match(/:(.*?);/)?.[1] || type;
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      resolve(new Blob([bytes], { type: mime }));
    } catch (_) {
      resolve(null);
    }
  });
}

async function descargarPNG() {
  renderBoleta();
  const nombreArchivo = "comprobante-entel.png";
  const blob = await canvasToBlobAsync(canvas, "image/png");
  if (!blob) return;

  const archivo = new File([blob], nombreArchivo, { type: "image/png" });

  // En iPhone/móviles compatibles: abre el sheet nativo con "Guardar imagen" (a Fotos)
  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [archivo] }))) {
    try {
      await navigator.share({
        files: [archivo],
        title: "Comprobante Entel"
      });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }

  // Respaldo para escritorio o navegadores sin Web Share de archivos
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// Valores iniciales
inputs.fecha.value = formatearFechaActual();
inputs.transferencia.value = generarNumeroTransaccion(15);

// Eventos
Object.values(inputs).forEach((el) => el.addEventListener("input", renderBoleta));

document.getElementById("btn-generar-tx").addEventListener("click", () => {
  inputs.transferencia.value = generarNumeroTransaccion(15);
  renderBoleta();
});

document.getElementById("btn-hora").addEventListener("click", () => {
  inputs.fecha.value = `${formatearFechaActual()} ${horaAleatoria()}`;
  renderBoleta();
});

document.getElementById("btn-descargar").addEventListener("click", descargarPNG);

// Dibujar cuando carguen la imagen y las fuentes locales
async function iniciarBoleta() {
  renderBoleta();
  await cargarFuentes();
  renderBoleta();
}

fondo.onload = iniciarBoleta;
fondo.onerror = () => {
  console.error("No cargó ./boleta2.png");
};

if (fondo.complete && fondo.naturalWidth > 0) {
  iniciarBoleta();
}
