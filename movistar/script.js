const canvas = document.getElementById("boletaCanvas");
const ctx = canvas.getContext("2d");

const FONT_FAMILY = '"Heebo", sans-serif';

const inputs = {
  monto: document.getElementById("monto"),
  cliente: document.getElementById("cliente"),
  hora: document.getElementById("hora"),
  dia: document.getElementById("dia"),
  mes: document.getElementById("mes"),
  idPago: document.getElementById("idPago")
};

// Posiciones relativas (porcentaje de ancho y alto de boleta4.png).
const POSICIONES = {
  monto:   { x: 0.281,  y: 0.395, align: "left",   escala: 0.0395, peso: 700, color: "#0B2739" },
  cliente: { x: 0.745,  y: 0.395, align: "left",   escala: 0.0395, peso: 700, color: "#111827" },
  hora:    { x: 0.1355, y: 0.4227, align: "left",   escala: 0.0395, peso: 700, color: "#111827" },
  fecha:   { x: 0.245,  y: 0.4227, align: "left",   escala: 0.039,  peso: 700, color: "#111827" },
  idPago:  { x: 0.725,   y: 0.905,  align: "center", escala: 0.0395,  peso: 450, color: "#111827" }
};

const fondo = new Image();
const CANDIDATAS_FONDO = ["./boleta4.png", "./boleta4.jpg"];
let idxFondo = 0;
let urlFondoLocal = null;

function digitosAleatorios(largo) {
  let out = "";
  for (let i = 0; i < largo; i++) {
    out += String(Math.floor(Math.random() * 10));
  }
  return out;
}

// 18 caracteres: 17 dígitos (0-9) + 1 letra mayúscula (A-Z) al final
function generarIdPago() {
  const letras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const letraFinal = letras[Math.floor(Math.random() * letras.length)];
  return `${digitosAleatorios(17)}${letraFinal}`;
}

function normalizarMonto5Digitos(valor) {
  const digitos = (valor ?? "").replace(/\D/g, "").slice(0, 5);
  if (!digitos) return "";
  const numero = Number(digitos);
  return `${new Intl.NumberFormat("es-CL").format(numero)}`;
}

function formatearHoraHHMM(valor) {
  const limpio = (valor ?? "").trim();
  if (!limpio) return "";

  if (/^\d{1,2}:\d{1,2}$/.test(limpio)) {
    const [hh, mm] = limpio.split(":");
    return `${hh.padStart(2, "0").slice(-2)}:${mm.padStart(2, "0").slice(-2)}`;
  }

  const d = limpio.replace(/\D/g, "").slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, 2)}:${d.slice(2)}`;
}

function horaAleatoriaHHMM() {
  const rand = (max) => String(Math.floor(Math.random() * max)).padStart(2, "0");
  return `${rand(24)}:${rand(60)}`;
}

function construirTextoFecha() {
  const diaLimpio = (inputs.dia.value ?? "").replace(/\D/g, "").slice(0, 2);
  const diaNum = Number(diaLimpio);
  const diaTexto = diaLimpio ? String(Math.min(Math.max(diaNum, 1), 31)) : "15";
  const mesTexto = inputs.mes.value || "diciembre";
  return `del ${diaTexto} de ${mesTexto} del 2027,`;
}

async function asegurarFuentes() {
  if (!document.fonts) return;
  try {
    const sizeMonto = Math.max(24, Math.round((canvas.width || 1000) * POSICIONES.monto.escala));
    const sizeTexto = Math.max(18, Math.round((canvas.width || 1000) * POSICIONES.idPago.escala));
    await Promise.all([
      document.fonts.load(`600 ${sizeTexto}px "Heebo"`),
      document.fonts.load(`700 ${sizeMonto}px "Heebo"`)
    ]);
    await document.fonts.ready;
  } catch (_) {}
}

function dibujarCampo(texto, cfg) {
  if (!texto || !cfg) return;
  const fontSize = Math.round(canvas.width * cfg.escala);
  ctx.save();
  ctx.fillStyle = cfg.color;
  ctx.font = `${cfg.peso} ${fontSize}px ${FONT_FAMILY}`;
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

  dibujarCampo(normalizarMonto5Digitos(inputs.monto.value), POSICIONES.monto);
  dibujarCampo((inputs.cliente.value ?? "").trim(), POSICIONES.cliente);
  dibujarCampo(formatearHoraHHMM(inputs.hora.value), POSICIONES.hora);
  dibujarCampo(construirTextoFecha(), POSICIONES.fecha);
  dibujarCampo((inputs.idPago.value ?? "").trim(), POSICIONES.idPago);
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
  await asegurarFuentes();
  renderBoleta();
  const nombreArchivo = "comprobante-movistar.png";
  const blob = await canvasToBlobAsync(canvas, "image/png");
  if (!blob) return;

  const archivo = new File([blob], nombreArchivo, { type: "image/png" });

  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [archivo] }))) {
    try {
      await navigator.share({
        files: [archivo],
        title: "Comprobante Movistar"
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
inputs.idPago.value = generarIdPago();
inputs.hora.value = horaAleatoriaHHMM();

// Selector de imagen local (para revisar posiciones sin servidor)
const inputFondo = document.getElementById("archivo-fondo");
if (inputFondo) {
  inputFondo.addEventListener("change", (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    if (urlFondoLocal) URL.revokeObjectURL(urlFondoLocal);
    urlFondoLocal = URL.createObjectURL(archivo);
    fondo.onload = iniciarMovistar;
    fondo.src = urlFondoLocal;
  });
}

// Eventos
inputs.monto.addEventListener("input", () => {
  const digitos = (inputs.monto.value ?? "").replace(/\D/g, "").slice(0, 5);
  if (inputs.monto.value !== digitos) {
    inputs.monto.value = digitos;
  }
  renderBoleta();
});

inputs.monto.addEventListener("blur", () => {
  inputs.monto.value = normalizarMonto5Digitos(inputs.monto.value);
  renderBoleta();
});

inputs.hora.addEventListener("input", () => {
  inputs.hora.value = formatearHoraHHMM(inputs.hora.value);
  renderBoleta();
});

inputs.dia.addEventListener("input", () => {
  inputs.dia.value = inputs.dia.value.replace(/\D/g, "").slice(0, 2);
  renderBoleta();
});

inputs.mes.addEventListener("change", renderBoleta);
inputs.cliente.addEventListener("input", renderBoleta);

document.getElementById("btn-regenerar").addEventListener("click", () => {
  inputs.idPago.value = generarIdPago();
  renderBoleta();
});

document.getElementById("btn-hora").addEventListener("click", () => {
  inputs.hora.value = horaAleatoriaHHMM();
  renderBoleta();
});

document.getElementById("btn-descargar").addEventListener("click", descargarPNG);

async function iniciarMovistar() {
  renderBoleta();
  await asegurarFuentes();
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
  ctx.fillText("No cargó boleta4.png (usa el selector local arriba)", canvas.width / 2, canvas.height / 2);
}

function cargarFondo() {
  fondo.onload = iniciarMovistar;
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
  iniciarMovistar();
}
