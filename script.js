const imagen = new Image();
imagen.src = "boleta.png"; // o "boleta2.png" según lo que estés usando

const lienzo = document.getElementById("lienzo");
const ctx = lienzo.getContext("2d");

const campos = {
  precio: document.getElementById("precio"),
  correo: document.getElementById("correo"),
  rut:    document.getElementById("rut"),
  fecha:  document.getElementById("fecha"),
  hora:   document.getElementById("hora"),
};

// Posiciones relativas a la imagen (fracción del ancho/alto).
const posiciones = {
  precio: { x: 0.412, y: 0.532 },              // al lado del "$"
  correo: { x: 0.50, y: 0.448, centro: true }, // bajo "Enviaremos el comprobante de pago a"
  rut:    { x: 0.5178, y: 0.590 },               // al lado de "Rut Cliente:"
  fecha:  { x: 0.55, y: 0.6385 },               // al lado de "Fecha de pago:"
  hora:   { x: 0.50, y: 0.663, centro: true },                // ajusta y / x según dónde vaya la hora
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
    ctx.font = `${e.peso} ${tam}px Montserrat, sans-serif`;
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

imagen.onload = async () => {
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }
  if (campos.hora && !campos.hora.value) {
    campos.hora.value = horaPrueba;
  }
  dibujar();
};

document.getElementById("descargar").addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = "comprobante-mundo-pacifico.png";
  a.href = lienzo.toDataURL("image/png");
  a.click();
});