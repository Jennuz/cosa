const imagen = new Image();
const CANDIDATAS_IMAGEN = ["./boleta.png", "./boleta2.png"];
let indiceImagen = 0;

const lienzo = document.getElementById("lienzo");
const ctx = lienzo.getContext("2d");

const FONT_FAMILY = '"Montserrat", system-ui, -apple-system, sans-serif';

const campos = {
  precio: document.getElementById("precio"),
  correo: document.getElementById("correo"),
  rut:    document.getElementById("rut"),
  fecha:  document.getElementById("fecha"),
  hora:   document.getElementById("hora"),
};

// Posiciones relativas a la imagen (fracción del ancho/alto).
const posiciones = {
  precio: { x: 0.412, y: 0.532 },               // al lado del "$"
  correo: { x: 0.50, y: 0.448, centro: true },  // bajo "Enviaremos el comprobante de pago a"
  rut:    { x: 0.5178, y: 0.590 },              // al lado de "Rut Cliente:"
  fecha:  { x: 0.55, y: 0.6385 },               // al lado de "Fecha de pago:"
  hora:   { x: 0.50, y: 0.663, centro: true },  // ajusta y / x según dónde vaya la hora
};

// Control rápido de tamaño (escala respecto al ancho W) y grosor (peso)
const estilos = {
  precio: { escala: 0.062, peso: 600, color: "#076682", trazo: 1.5 }, // más grande y grueso
  correo: { escala: 0.032, peso: 600, color: "#4a4a4a", trazo: 0 },
  rut:    { escala: 0.038, peso: 600, color: "#4a4a4a", trazo: 0 },
  fecha:  { escala: 0.038, peso: 600, color: "#4a4a4a", trazo: 0 },
  hora:   { escala: 0.038, peso: 600, color: "#4a4a4a", trazo: 0 },
};

// Hora aleatoria con segundos fija para la prueba actual (cambia al recargar o pulsar el botón)
let horaPrueba = horaAleatoriaConSegundos();

function horaAleatoriaConSegundos() {
  const rand = (max) => String(Math.floor(Math.random() * max)).padStart(2, "0");
  return `${rand(24)}:${rand(60)}:${rand(60)}`;
}

// Fuerza escritura como DD-MM-AAAA mientras se teclea
function formatearFechaDDMMAAAA(valor) {
  const digitos = (valor ?? "").replace(/\D/g, "").slice(0, 8);
  const dd = digitos.slice(0, 2);
  const mm = digitos.slice(2, 4);
  const aaaa = digitos.slice(4, 8);

  if (digitos.length <= 2) return dd;
  if (digitos.length <= 4) return `${dd}-${mm}`;
  return `${dd}-${mm}-${aaaa}`;
}

// Normaliza al salir del campo o al dibujar (ej. 21/03/26 -> 21-03-2026)
function normalizarFechaCompleta(valor) {
  const partes = (valor ?? "").trim().split(/[-/.]/).filter(Boolean);
  if (partes.length !== 3) return formatearFechaDDMMAAAA(valor);

  let [dd, mm, aaaa] = partes;
  dd = dd.padStart(2, "0").slice(-2);
  mm = mm.padStart(2, "0").slice(-2);

  if (aaaa.length === 2) {
    const num = Number(aaaa);
    aaaa = (num >= 70 ? "19" : "20") + aaaa;
  } else {
    aaaa = aaaa.slice(0, 4).padEnd(4, "0");
  }

  const diaNum = Number(dd);
  const mesNum = Number(mm);
  if (diaNum < 1 || diaNum > 31 || mesNum < 1 || mesNum > 12) {
    return formatearFechaDDMMAAAA(valor);
  }

  return `${dd}-${mm}-${aaaa}`;
}

// Normaliza hora (ej. "1914" -> "19:14", "08:14:52" -> "08:14:52")
function formatearHora(valor) {
  const limpio = (valor ?? "").trim();
  if (!limpio) return "";

  if (/^\d{1,2}:\d{1,2}(:\d{1,2})?$/.test(limpio)) {
    const [hh, mm, ss] = limpio.split(":");
    const h = hh.padStart(2, "0").slice(-2);
    const m = mm.padStart(2, "0").slice(-2);
    return ss ? `${h}:${m}:${ss.padStart(2, "0").slice(-2)}` : `${h}:${m}`;
  }

  const digitos = limpio.replace(/\D/g, "");
  if (digitos.length === 3 || digitos.length === 4) {
    const h = digitos.slice(0, digitos.length - 2).padStart(2, "0");
    const m = digitos.slice(-2);
    return `${h}:${m}`;
  }

  return limpio;
}

async function asegurarMontserrat() {
  if (!document.fonts) return;
  try {
    await Promise.all([
      document.fonts.load(`400 32px ${FONT_FAMILY}`),
      document.fonts.load(`600 32px ${FONT_FAMILY}`),
      document.fonts.load(`700 32px ${FONT_FAMILY}`),
    ]);
    await document.fonts.ready;
  } catch (_) {
    // Si falla la carga remota, cae al fallback del sistema
  }
}

function dibujar() {
  if (!imagen.complete || imagen.naturalWidth === 0) return;

  lienzo.width = imagen.naturalWidth;
  lienzo.height = imagen.naturalHeight;
  ctx.drawImage(imagen, 0, 0);

  const W = lienzo.width;
  const H = lienzo.height;

  const escribir = (texto, clave) => {
    const limpio = (texto ?? "").trim();
    if (!limpio) return;

    const p = posiciones[clave];
    const e = estilos[clave];
    if (!p || !e) return;

    const tam = Math.round(W * e.escala);

    ctx.save();
    ctx.font = `${e.peso} ${tam}px ${FONT_FAMILY}`;
    ctx.textAlign = p.centro ? "center" : "left";
    ctx.textBaseline = "middle";

    const x = p.x * W;
    const y = p.y * H;

    if (e.trazo > 0) {
      ctx.strokeStyle = e.color;
      ctx.lineWidth = e.trazo;
      ctx.lineJoin = "round";
      ctx.strokeText(limpio, x, y);
    }

    ctx.fillStyle = e.color;
    ctx.fillText(limpio, x, y);
    ctx.restore();
  };

  // Precio en azul Mundo, junto al "$" (sin duplicar "$" si ya viene escrito)
  const monto = (campos.precio?.value ?? "").replace(/^\$\s*/, "");
  escribir(monto, "precio");

  // Resto de datos
  escribir(campos.correo?.value ?? "", "correo");
  escribir(campos.rut?.value ?? "", "rut");

  const fechaLista = normalizarFechaCompleta(campos.fecha?.value ?? "");
  escribir(fechaLista, "fecha");

  const entradaHora = (campos.hora?.value ?? "").trim();
  const horaLista = entradaHora ? formatearHora(entradaHora) : horaPrueba;
  escribir(horaLista, "hora");
}

Object.entries(campos).forEach(([clave, c]) => {
  if (!c) return;

  if (clave === "fecha") {
    c.setAttribute("inputmode", "numeric");
    c.setAttribute("maxlength", "10");
    c.setAttribute("placeholder", "DD-MM-AAAA");

    c.addEventListener("input", () => {
      c.value = formatearFechaDDMMAAAA(c.value);
      dibujar();
    });

    c.addEventListener("blur", () => {
      c.value = normalizarFechaCompleta(c.value);
      dibujar();
    });
    return;
  }

  c.addEventListener("input", dibujar);
  c.addEventListener("change", dibujar);
});

const btnNuevaHora = document.getElementById("nueva-hora");
if (btnNuevaHora) {
  btnNuevaHora.addEventListener("click", () => {
    horaPrueba = horaAleatoriaConSegundos();
    if (campos.hora) campos.hora.value = horaPrueba;
    dibujar();
  });
}

async function iniciarMundoPacifico() {
  if (campos.hora && !campos.hora.value) {
    campos.hora.value = horaPrueba;
  }
  dibujar();
  await asegurarMontserrat();
  dibujar();
}

function cargarImagenFondo() {
  imagen.onload = iniciarMundoPacifico;
  imagen.onerror = () => {
    indiceImagen += 1;
    if (indiceImagen < CANDIDATAS_IMAGEN.length) {
      imagen.src = CANDIDATAS_IMAGEN[indiceImagen];
    } else {
      console.error("No se pudo cargar la imagen de fondo en mundo pacifico/:", CANDIDATAS_IMAGEN);
    }
  };
  imagen.src = CANDIDATAS_IMAGEN[0];
}

cargarImagenFondo();
if (imagen.complete && imagen.naturalWidth > 0) {
  iniciarMundoPacifico();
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

async function exportarComprobante() {
  dibujar();
  const nombreArchivo = "comprobante-mundo-pacifico.png";
  const blob = await canvasToBlobAsync(lienzo, "image/png");
  if (!blob) return;

  const archivo = new File([blob], nombreArchivo, { type: "image/png" });

  if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [archivo] }))) {
    try {
      await navigator.share({
        files: [archivo],
        title: "Comprobante Mundo Pacífico",
      });
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.download = nombreArchivo;
  a.href = url;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

const btnDescargar = document.getElementById("descargar");
if (btnDescargar) {
  btnDescargar.addEventListener("click", exportarComprobante);
}
