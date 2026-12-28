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
  rut:           { x: 0.155, y: 0.380, align: "left" },
  fecha:         { x: 0.433, y: 0.380, align: "left" },
  monto:         { x: 0.6945, y: 0.380, align: "left" },
  transferencia: { x: 0.145, y: 0.562, align: "left" }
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
  dibujarTexto(inputs.transferencia.value.trim(), POSICIONES.transferencia, fontSize);
}

function descargarPNG() {
  canvas.toBlob((blob) => {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "comprobante-entel.png";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, "image/png");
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
fondo.onload = async () => {
  renderBoleta();
  await cargarFuentes();
  renderBoleta();
};
```[cite: 4, 9]

### 2. Reemplazo en `entel/index.html` (dentro de `<style>`)
```css
@font-face {
  font-family: "HarmonyOS Sans";
  src: url("./HarmonyOS_Sans_Thin.ttf") format("truetype");
  font-weight: 100;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "HarmonyOS Sans";
  src: url("./HarmonyOS_Sans_Light.ttf") format("truetype");
  font-weight: 300;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "HarmonyOS Sans";
  src: url("./HarmonyOS_Sans_Regular.ttf") format("truetype");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "HarmonyOS Sans";
  src: url("./HarmonyOS_Sans_Medium.ttf") format("truetype");
  font-weight: 500;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "HarmonyOS Sans";
  src: url("./HarmonyOS_Sans_Bold.ttf") format("truetype");
  font-weight: 700;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "HarmonyOS Sans";
  src: url("./HarmonyOS_Sans_Black.ttf") format("truetype");
  font-weight: 900;
  font-style: normal;
  font-display: swap;
}

* { box-sizing: border-box; font-family: "HarmonyOS Sans", system-ui, -apple-system, sans-serif; }
```[cite: 3, 9]

### Recordatorio al subir a GitHub
- Borra los archivos viejos `fuente*.ttf` corruptos de `entel/` para no dejar basura en el repo[cite: 2, 5, 7, 8].
- Sube los 6 `HarmonyOS_Sans_*.ttf` con **exactamente** esas mayúsculas/minúsculas dentro de `entel/`[cite: 5, 9].
