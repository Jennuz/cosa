const canvas = document.getElementById("boletaCanvas");
const ctx = canvas.getContext("2d");

const FONT_FAMILY = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const FONT_MONTO_CANCELADO = '"Open Runde", system-ui, -apple-system, sans-serif';

const inputs = {
  idTransaccion: document.getElementById("idTransaccion"),
  codigoTransaccion: document.getElementById("codigoTransaccion"),
  fecha: document.getElementById("fecha"),
  hora: document.getElementById("hora"),
  numeroOrden: document.getElementById("numeroOrden"),
  monto: document.getElementById("monto"),
  cuentaCliente: document.getElementById("cuentaCliente"),
  rut: document.getElementById("rut"),
  correo: document.getElementById("correo")
};

// Posiciones relativas (porcentaje de ancho y alto de boleta3.png / boleta3.jpg).
const POSICIONES = {
  idTransaccion:     { x: 0.30,  y: 0.479,  align: "left", escala: 0.022, peso: 500, color: "#111827" },
  codigoTransaccion: { x: 0.30,  y: 0.525,  align: "left", escala: 0.022, peso: 500, color: "#111827" },
  fecha:             { x: 0.30,  y: 0.567,  align: "left", escala: 0.022, peso: 500, color: "#111827" },
  hora:              { x: 0.30,  y: 0.609,  align: "left", escala: 0.022, peso: 500, color: "#111827" },
  numeroOrden:       { x: 0.30,  y: 0.653,  align: "left", escala: 0.022, peso: 500, color: "#111827" },
  monto:             { x: 0.30,  y: 0.695,  align: "left", escala: 0.022, peso: 500, color: "#111827" },
  cuentaCliente:     { x: 0.865, y: 0.653,  align: "left", escala: 0.022, peso: 500, color: "#111827" },
  rut:               { x: 0.865, y: 0.695,  align: "left", escala: 0.022, peso: 500, color: "#111827" },
  montoCancelado:    { x: 0.455, y: 0.7842, align: "left", escala: 0.043, peso: 700, color: "#E60000", fuente: FONT_MONTO_CANCELADO },
  correoEnviadoA:    { x: 0.502, y: 0.9163,  align: "left", escala: 0.021, peso: 500, color: "#375dbd" }
};

const fondo = new Image();
const CANDIDATAS_FONDO = ["./boleta3.png", "./boleta3.jpg"];
let idxFondo = 0;

function digitosAleatorios(largo) {
  let out = "";
  for (let i = 0; i < largo; i++) {
    out += String(Math.floor(Math.random() * 10));
  }
  return out;
}

function formatearFechaActual() {
  const ahora = new Date();
  const dd = String(ahora.getDate()).padStart(2, "0");
  const mm = String(ahora.getMonth() + 1).padStart(2, "0");
  const yyyy = ahora.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatearFechaDDMMAAAA(valor) {
  const d = (valor ?? "").replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

function horaAleatoria() {
  const rand = (max) => String(Math.floor(Math.random() * max)).padStart(2, "0");
  return `${rand(24)}:${rand(60)}:${rand(60)}`;
}

function normalizarMonto(valor) {
  const limpio = (valor ?? "").trim();
  if (!limpio) return "";
  return limpio.startsWith("$") ? limpio : `$${limpio}`;
}

function regenerarCodigos() {
  inputs.idTransaccion.value = digitosAleatorios(18);
  inputs.codigoTransaccion.value = digitosAleatorios(14);
  inputs.numeroOrden.value = digitosAleatorios(9);
  inputs.cuentaCliente.value = digitosAleatorios(9);
}

async function asegurarOpenRunde() {
  if (!document.fonts) return;
  try {
    await document.fonts.load(`700 48px ${FONT_MONTO_CANCELADO}`);
    await document.fonts.ready;
  } catch (_) {}
}

function dibujarCampo(texto, cfg) {
  if (!texto || !cfg) return;
  const fontSize = Math.round(canvas.width * cfg.escala);
  const familia = cfg.fuente || FONT_FAMILY;
  ctx.save();
  ctx.fillStyle = cfg.color;
  ctx.font = `${cfg.peso} ${fontSize}px ${familia}`;
  ctx.textAlign = cfg.align;
  ctx.textBaseline = "middle";
  ctx.fillText(texto, canvas.width * cfg.x, canvas.height * cfg.y);
  ctx.restore();
}

function renderBoleta() {
  if (!fondo.complete || fondo.naturalWidth === 0) return;

  canvas.width = fondo.naturalWidth;
  canvas.height = fondo.naturalHeight;

  ctx.drawImage(fondo, 0, 0, canvas.width, canvas.height);

  const montoFormateado = normalizarMonto(inputs.monto.value);

  dibujarCampo(inputs.idTransaccion.value.trim(), POSICIONES.idTransaccion);
  dibujarCampo(inputs.codigoTransaccion.value.trim(), POSICIONES.codigoTransaccion);
  dibujarCampo(inputs.fecha.value.trim(), POSICIONES.fecha);
  dibujarCampo(inputs.hora.value.trim(), POSICIONES.hora);
  dibujarCampo(inputs.numeroOrden.value.trim(), POSICIONES.numeroOrden);
  dibujarCampo(montoFormateado, POSICIONES.monto);
  dibujarCampo(inputs.cuentaCliente.value.trim(), POSICIONES.cuentaCliente);
  dibujarCampo(inputs.rut.value.trim(), POSICIONES.rut);

  // Monto cancelado con OpenRunde-Bold.otf (al lado del "$" rojo ya impreso en la plantilla)
  const montoSinSigno = montoFormateado.replace(/^\$\s*/, "");
  dibujarCampo(montoSinSigno, POSICIONES.montoCancelado);

  // Correo al final ("Este correo electrónico ha sido enviado a ...")
  dibujarCampo(inputs.correo.value.trim(), POSICIONES.correoEnviadoA);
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
  await asegurarOpenRunde();
  renderBoleta();
  const nombreArchivo = "comprobante-claro.png";
  const blob = await canvasToBlobAsync(canvas, "image/png");
  if (!blob) return;

  const archivo = new File([blob], nombreArchivo, { type: "image/png" });

  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [archivo] }))) {
    try {
      await navigator.share({
        files: [archivo],
        title: "Comprobante Claro"
      });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }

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
regenerarCodigos();
inputs.fecha.value = formatearFechaActual();
inputs.hora.value = horaAleatoria();

// Eventos
inputs.fecha.addEventListener("input", () => {
  inputs.fecha.value = formatearFechaDDMMAAAA(inputs.fecha.value);
  renderBoleta();
});

["monto", "hora", "rut", "correo"].forEach((key) => {
  inputs[key].addEventListener("input", renderBoleta);
});

document.getElementById("btn-regenerar").addEventListener("click", () => {
  regenerarCodigos();
  renderBoleta();
});

document.getElementById("btn-hora").addEventListener("click", () => {
  inputs.hora.value = horaAleatoria();
  renderBoleta();
});

document.getElementById("btn-descargar").addEventListener("click", descargarPNG);

async function iniciarClaro() {
  renderBoleta();
  await asegurarOpenRunde();
  renderBoleta();
}

function pintarErrorFondo() {
  canvas.width = 600;
  canvas.height = 300;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#b91c1c";
  ctx.font = "600 18px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("No cargó boleta3.png ni boleta3.jpg en esta carpeta", canvas.width / 2, canvas.height / 2);
}

function cargarFondo() {
  fondo.onload = iniciarClaro;
  fondo.onerror = () => {
    idxFondo += 1;
    if (idxFondo < CANDIDATAS_FONDO.length) {
      fondo.src = CANDIDATAS_FONDO[idxFondo];
    } else {
      console.error("No cargó la imagen de fondo:", CANDIDATAS_FONDO);
      pintarErrorFondo();
    }
  };
  fondo.src = CANDIDATAS_FONDO[0];
}

cargarFondo();
if (fondo.complete && fondo.naturalWidth > 0) {
  iniciarClaro();
}
