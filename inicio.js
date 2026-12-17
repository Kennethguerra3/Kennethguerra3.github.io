// Inicio (/ y /en/): portada por sector, secuencia de la hoja al tablero y diagnóstico. Se carga después de main.js, del que usa medir().
// Los textos y las cifras de ejemplo llegan en el HTML, desde _data/sectores.json, hoja.json y diagnostico.json. Sin librerías.
(() => {
  const raiz = document.documentElement;
  const uno = (s, en = document) => en.querySelector(s);
  const todos = (s, en = document) => [...en.querySelectorAll(s)];
  const crear = (etiqueta, clase, texto) => {
    const el = document.createElement(etiqueta);
    if (clase) el.className = clase;
    if (texto !== undefined) el.textContent = texto;
    return el;
  };
  let alElegirSector = () => {};

  // ---------- 1. Portada por sector ----------
  // Los puntos del mapa viajan y se ordenan como equipos, tiendas, productos o rutas. Los dibuja un canvas encima de los paneles.
  (() => {
    const tablero = uno(".js-sectores");
    if (!tablero) return;
    const datos = JSON.parse(uno(".js-sectores-datos", tablero).textContent);
    const pestanas = todos('[role="tab"]', tablero), paneles = todos('[role="tabpanel"]', tablero);
    const mapa = paneles[0], svg = uno("svg.mapa-comercios", mapa), lienzo = uno(".js-viaje", tablero), tinta = lienzo.getContext("2d");
    const entrada = uno(".js-entrada"), boton = uno(".js-diagnosticar"), casos = uno(".js-casos");
    const PUNTOS = 240, VIAJE = 560, RETRASO = 240;
    let actual = 0, puntos = [], cuadro = 0;

    // Los 230 puntos del mapa, de norte a sur. Se repiten diez para llegar a 240, que es lo que usan retail y distribución
    const ciudades = todos(".dep__puntos", svg).flatMap((p) => [...p.getAttribute("d").matchAll(/M(-?[\d.]+)[ ,](-?[\d.]+)/g)].map(([, x, y]) => [+x, +y]));
    ciudades.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    const grosor = parseFloat(getComputedStyle(svg).getPropertyValue("--grosor")) || 10;

    // El navegador resuelve aquí el color del tema activo
    const color = (variable) => { lienzo.style.color = `var(${variable})`; const c = getComputedStyle(lienzo).color; lienzo.style.color = ""; return c; };
    let cian, naranja, linea;
    const colores = () => { cian = color("--cian"); naranja = color("--naranja"); linea = color("--control"); };

    const enMapa = () => {
      const base = lienzo.getBoundingClientRect(), caja = svg.getBoundingClientRect(), v = svg.viewBox.baseVal;
      const k = Math.min(caja.width / v.width, caja.height / v.height);
      const x0 = caja.left - base.left + (caja.width - v.width * k) / 2 - v.x * k, y0 = caja.top - base.top + (caja.height - v.height * k) / 2 - v.y * k;
      return Array.from({ length: PUNTOS }, (_, i) => {
        const [x, y] = ciudades[Math.floor((i * ciudades.length) / PUNTOS)];
        return { x: x0 + x * k, y: y0 + y * k, r: (grosor * k) / 2, tipo: 0 };
      });
    };

    // Qué puntos van en naranja: repartidos, siempre los mismos
    const marcados = (n, cuantos) => {
      const orden = Array.from({ length: n }, (_, i) => i);
      let semilla = 7;
      for (let i = n - 1; i > 0; i--) { semilla = (semilla * 48271) % 2147483647; const j = semilla % (i + 1); [orden[i], orden[j]] = [orden[j], orden[i]]; }
      return new Set(orden.slice(0, cuantos));
    };

    // Dónde va cada punto dentro del panel de un sector
    const enPanel = (s, panel) => {
      const base = lienzo.getBoundingClientRect(), caja = uno(".js-malla", panel).getBoundingClientRect();
      const x0 = caja.left - base.left, y0 = caja.top - base.top;
      let lugares;
      if (s.rutas) {
        const filas = s.rutas / s.columnas, paradas = s.puntos / s.rutas, hueco = 28;
        const ancho = (caja.width - hueco * (s.columnas - 1)) / s.columnas, alto = Math.min(caja.height / filas, 34), paso = ancho / paradas, r = Math.min(paso * 0.3, alto * 0.3, 6);
        lugares = Array.from({ length: s.puntos }, (_, i) => {
          const ruta = Math.floor(i / paradas), parada = i % paradas, columna = Math.floor(ruta / filas), hechas = s.incompletas[ruta];
          const x = x0 + columna * (ancho + hueco) + (parada + 0.5) * paso, y = y0 + (ruta % filas + 0.5) * alto;
          return { x, y, r, tipo: hechas === undefined ? 0 : parada < hechas ? 1 : 2, une: parada ? paso : 0 };
        });
      } else {
        const filas = Math.ceil(s.puntos / s.columnas), paso = Math.min(caja.width / s.columnas, caja.height / filas, 40), r = paso * 0.34, naranjas = marcados(s.puntos, s.marcados);
        lugares = Array.from({ length: s.puntos }, (_, i) => ({ x: x0 + (i % s.columnas + 0.5) * paso, y: y0 + (Math.floor(i / s.columnas) + 0.5) * paso, r, tipo: naranjas.has(i) ? 1 : 0 }));
      }
      // De arriba abajo, como el mapa: cada punto viaja lo justo
      lugares.sort((a, b) => a.y - b.y || a.x - b.x);
      return Array.from({ length: PUNTOS }, (_, i) => lugares[Math.floor((i * lugares.length) / PUNTOS)]);
    };

    const medir2 = () => {
      const { width, height } = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(width * d), h = Math.round(height * d);
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      tinta.setTransform(d, 0, 0, d, 0, 0);
      tinta.clearRect(0, 0, width, height);
    };
    const pintar = (lista, conRutas) => {
      medir2();
      if (conRutas) {
        tinta.strokeStyle = linea; tinta.lineWidth = 1;
        tinta.beginPath();
        lista.forEach((p) => { if (p.une) { tinta.moveTo(p.x - p.une, p.y); tinta.lineTo(p.x, p.y); } });
        tinta.stroke();
      }
      for (const tipo of [0, 1, 2]) {
        tinta.beginPath();
        lista.forEach((p) => { if (p.tipo === tipo) { const r = tipo === 2 ? Math.max(1, p.r - 0.75) : p.r; tinta.moveTo(p.x + r, p.y); tinta.arc(p.x, p.y, r, 0, 7); } });
        // Visita que falta: aro naranja con el fondo del panel por dentro
        if (tipo === 2) { tinta.fillStyle = getComputedStyle(document.body).backgroundColor; tinta.fill(); tinta.strokeStyle = naranja; tinta.lineWidth = 1.5; tinta.stroke(); }
        else { tinta.fillStyle = tipo ? naranja : cian; tinta.fill(); }
      }
    };
    const limpiar = () => { medir2(); };

    const numero = (s, panel, p) => {
      const el = uno(".js-kpi", panel);
      el.textContent = p >= 1 ? s.valor : s.valor.replace(/\d+/, (n) => Math.round(n * p));
    };

    const alFinal = () => {
      const s = datos[actual];
      if (!actual) { mapa.classList.remove("esta-oculto"); limpiar(); puntos = []; return; }
      colores();
      puntos = enPanel(s, paneles[actual]);
      pintar(puntos, true);
      numero(s, paneles[actual], 1);
    };

    const viajar = (desde) => {
      cancelAnimationFrame(cuadro);
      colores();
      const s = datos[actual], hasta = actual ? enPanel(s, paneles[actual]) : enMapa();
      const origen = puntos.length ? puntos.map((p) => ({ ...p })) : desde;
      let inicio;
      const suave = (t) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
      const paso = (ahora) => {
        inicio ??= ahora;
        const t = ahora - inicio;
        puntos = hasta.map((b, i) => {
          const a = origen[i], p = suave(Math.min(1, Math.max(0, (t - (RETRASO * i) / PUNTOS) / VIAJE))), q = p > 0.5 ? b : a;
          return { x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p - Math.sin(Math.PI * p) * 14, r: a.r + (b.r - a.r) * p, tipo: q.tipo };
        });
        pintar(puntos);
        if (actual) numero(s, paneles[actual], Math.min(1, t / (VIAJE + RETRASO)));
        if (t < VIAJE + RETRASO) cuadro = requestAnimationFrame(paso); else alFinal();
      };
      if (actual) numero(s, paneles[actual], 0);
      cuadro = requestAnimationFrame(paso);
    };

    const elegir = (i, { foco = false, viaje = true, guardar = true } = {}) => {
      if (foco) pestanas[i].focus({ preventScroll: true });
      if (i === actual) return;
      const desde = actual ? null : enMapa();
      actual = i;
      const s = datos[i];
      pestanas.forEach((p, k) => { p.setAttribute("aria-selected", String(k === i)); p.tabIndex = k === i ? 0 : -1; });
      paneles.forEach((p, k) => { if (k) p.hidden = k !== i; });
      mapa.classList.add("esta-oculto");
      if (viaje) viajar(desde); else { cancelAnimationFrame(cuadro); alFinal(); }
      // La pestaña elegida queda a la vista en pantallas angostas, sin mover la página
      const fila = pestanas[0].parentElement, t = pestanas[i];
      fila.scrollTo({ left: t.offsetLeft - fila.offsetLeft - (fila.clientWidth - t.offsetWidth) / 2, behavior: viaje ? "smooth" : "instant" });
      entrada.textContent = s.entrada;
      boton.textContent = s.boton;
      const tarjetas = [...casos.children], orden = (c) => { const k = s.casos.indexOf(c.dataset.sector); return k < 0 ? 99 : k; };
      const nuevas = [...tarjetas].sort((a, b) => orden(a) - orden(b));
      if (nuevas.some((c, k) => c !== tarjetas[k])) casos.append(...nuevas);
      if (guardar) { try { i ? sessionStorage.setItem("sector", s.id) : sessionStorage.removeItem("sector"); } catch {} }
      alElegirSector(i ? s.id : undefined);
    };

    pestanas.forEach((p, i) => p.addEventListener("click", () => { elegir(i); medir("selector_sector", { sector: datos[i].id }); }));
    pestanas[0].parentElement.addEventListener("keydown", (e) => {
      const n = pestanas.length, i = { ArrowRight: actual + 1, ArrowLeft: actual - 1, Home: 0, End: n - 1 }[e.key];
      if (i === undefined) return;
      e.preventDefault();
      elegir((i + n) % n, { foco: true });
    });

    let espera;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { if (actual) { cancelAnimationFrame(cuadro); alFinal(); } }, 60); }).observe(lienzo);
    const tema = () => { if (actual) alFinal(); };
    new MutationObserver(tema).observe(uno('meta[name="color-scheme"]'), { attributes: true });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", tema);

    // /?sector=mineria abre la portada de ese sector; si no, vuelve al que se eligió en esta pestaña del navegador
    let pedido = new URLSearchParams(location.search).get("sector");
    if (!pedido) { try { pedido = sessionStorage.getItem("sector"); } catch {} }
    const k = datos.findIndex((s) => s.id === pedido);
    if (k > 0) elegir(k, { viaje: false });
  })();

  // ---------- 2. Del desorden al tablero ----------
  // Cada pieza tiene un guion: en qué punto del recorrido (0 a 1) está en la hoja, en el modelo y en el tablero.
  // Con ViewTimeline el navegador lo liga al scroll; sin él, se mueve el tiempo de las mismas animaciones. Las ventas se pintan en un lienzo.
  (() => {
    const seccion = uno(".js-estrella");
    if (!seccion || !Element.prototype.animate) return;
    const pista = uno(".js-pista", seccion), lienzo = uno(".js-lienzo", seccion), texto = uno(".js-estrella-texto", seccion), cuerpo = uno(".js-estrella-cuerpo", seccion), marco = uno(".js-escena-viva", seccion);
    const original = uno(".js-escena", marco).cloneNode(true);
    const conLinea = "ViewTimeline" in window;
    const CURVA = "cubic-bezier(0.77, 0, 0.175, 1)", SALE = "cubic-bezier(0.5, 0, 0.8, 0.5)", LLEGA = "cubic-bezier(0.2, 0.5, 0.4, 1)";

    // Medidas de la escena: ancha (900 x 540) y angosta (360 x 440)
    const ANCHA = {
      w: 900, h: 540, fila: 34, num: 44, cabe: 30, letra: 26, cols: [44, 194, 364, 564, 734, 900], archivos: [[0, 190], [190, 240], [430, 240]], nota: [744, 146, 8],
      calendario: [40, 60, 190, 170], zona: [670, 60, 190, 140], producto: [670, 330, 190, 110], ventas: [318, 150, 264, 218], titulo: 34,
      celda: (z, se) => [330 + z * 82, 200 + se * 40], celdaW: 80, celdaH: 34,
      lazos: "M230 150H274V230H318M670 130H626V220H582M670 385H626V340H582", nudos: [[318, 230], [582, 220], [582, 340]],
      tarjeta: (i) => [i * 308, 0, 284, 104], base: 492, barra: (se) => 26 + se * 229, barraW: 160, escala: 0.1, semana: 502, semanaW: 200, cifra: 2,
    };
    const ANGOSTA = {
      w: 360, h: 440, fila: 28, num: 22, cabe: 26, letra: 20, cols: [22, 96, 182, 270, 360], archivos: [[0, 104], [104, 170], [274, 86]],
      calendario: [0, 0, 172, 124], zona: [188, 0, 172, 124], producto: [94, 356, 172, 82], ventas: [64, 150, 232, 180], titulo: 26,
      celda: (z, se) => [72 + z * 73, 186 + se * 35], celdaW: 70, celdaH: 29,
      lazos: "M86 124V137H130V150M274 124V137H230V150M180 356V330", nudos: [[130, 150], [230, 150], [180, 330]],
      tarjeta: (i) => [i * 160, 0, i ? 200 : 148, 78], base: 408, barra: (se) => 14 + se * 90, barraW: 62, escala: 0.093, semana: 416, semanaW: 88, cifra: 1.55,
    };

    // Estados de una pieza -> tramos en los que se mueve. Cada estado: [punto, x, y, {sx, sy, r, o, curva, ver}].
    // Entre dos estados iguales no hay animación: así el navegador solo recalcula lo que cambia en ese momento.
    const tramos = (estados) => {
      const lista = estados.map(([p, x, y, { sx = 1, sy = 1, r = 0, o = 1, curva = CURVA, ver } = {}]) => ({
        p, opacity: o, easing: curva, transform: `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sx}, ${sy})`, ...(ver && { visibility: ver }),
      }));
      const igual = (a, b) => a.opacity === b.opacity && a.transform === b.transform && a.visibility === b.visibility;
      const partes = [];
      for (let i = 1, abierto = false; i < lista.length; i++) {
        if (igual(lista[i - 1], lista[i])) { abierto = false; continue; }
        if (!abierto) partes.push([lista[i - 1]]);
        partes.at(-1).push(lista[i]);
        abierto = true;
      }
      return partes.map((t) => {
        const a = t[0].p, b = t.at(-1).p;
        return { a, b, claves: t.map(({ p, ...c }) => ({ ...c, offset: (p - a) / (b - a) })) };
      });
    };
    // El primer tramo también vale antes de empezar; los demás, solo desde que empiezan
    const animar = (el, partes, opciones) => partes.map((t, i) => el.animate(t.claves, { fill: i ? "forwards" : "both", ...opciones(t) }));
    // Para el lienzo: la misma curva, calculada aquí. Devuelve [x, y, sx, sy, giro, opacidad] en el punto p
    const curvas = { linear: (u) => u };
    const curvaDe = (texto) => (curvas[texto] ??= (() => {
      const [x1, y1, x2, y2] = texto.match(/-?[\d.]+/g).map(Number), en = (t, a, b) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
      return (u) => { let a = 0, b = 1, t = u; for (let i = 0; i < 14; i++) { en(t, x1, x2) < u ? (a = t) : (b = t); t = (a + b) / 2; } return en(t, y1, y2); };
    })());
    const curso = (...estados) => {
      const E = estados.map(([p, x, y, { sx = 1, sy = 1, r = 0, o = 1, curva = CURVA } = {}]) => ({ p, v: [x, y, sx, sy, r, o], curva: curvaDe(curva) }));
      return (p) => {
        if (p <= E[0].p) return E[0].v;
        const i = E.findIndex((e) => p < e.p);
        if (i < 0) return E.at(-1).v;
        const a = E[i - 1], b = E[i], u = a.curva((p - a.p) / (b.p - a.p));
        return a.v.map((x, n) => x + (b.v[n] - x) * u);
      };
    };
    const porTiempo = ({ a, b }) => ({ delay: a * 1000, duration: (b - a) * 1000 });

    // Coloca las piezas de una escena. Devuelve el guion, [pieza, tramos], y cómo pintar las ventas
    const guion = (escena, M, letra, k) => {
      const pieza = (n) => todos(`[data-p="${n}"]`, escena);
      const mide = (el, w, h) => { el.style.width = `${w}px`; el.style.height = `${h}px`; };
      const G = [], va = (el, ...estados) => G.push([el, tramos(estados)]);
      const fijo = (el, x, y, w, h) => { mide(el, w, h); el.style.transform = `translate(${x}px, ${y}px)`; };
      const arriba = M.cabe + M.letra, renglon = (i) => arriba + i * M.fila;
      escena.classList.toggle("es-angosta", M === ANGOSTA);

      // La hoja
      escena.style.setProperty("--fila", `${M.fila}px`);
      fijo(uno(".hoja__papel", escena), 0, arriba, M.w, M.fila * 14);
      pieza("archivo").forEach((el, i) => fijo(el, M.archivos[i][0], 0, M.archivos[i][1], M.cabe));
      pieza("letra").forEach((el, i) => { if (i < M.cols.length - 1) fijo(el, M.cols[i], M.cabe, M.cols[i + 1] - M.cols[i], M.letra); else el.hidden = true; });
      pieza("numero").forEach((el, i) => fijo(el, 0, renglon(i), M.num, M.fila));
      pieza("cabeza").forEach((el, i) => fijo(el, M.cols[i], renglon(0), M.cols[i + 1] - M.cols[i], M.fila));
      fijo(pieza("total-nombre")[0], M.cols[2], renglon(13), M.cols[3] - M.cols[2], M.fila);
      const nota = pieza("nota")[0];
      if (M.nota) { mide(nota, M.nota[1], M.fila); nota.style.transform = `translate(${M.nota[0]}px, ${renglon(M.nota[2])}px) rotate(-3deg)`; } else nota.hidden = true;
      // Cada escena termina de irse antes de que entre la siguiente: nunca se ven dos tablas encimadas
      va(pieza("hoja")[0], [0.12, 0, 0], [0.19, 0, 0, { o: 0 }]);

      // El modelo
      const lazos = pieza("lazos")[0];
      lazos.setAttribute("viewBox", `0 0 ${M.w} ${M.h}`);
      uno("path", lazos).setAttribute("d", M.lazos);
      todos("circle", lazos).forEach((c, i) => { c.setAttribute("cx", M.nudos[i][0]); c.setAttribute("cy", M.nudos[i][1]); });
      // La tabla Ventas recibe las cifras; las otras tres entran cuando la columna de la hoja ya quedó vacía
      for (const n of ["calendario", "zona", "producto", "ventas"]) {
        const [x, y, w, h] = M[n], el = pieza(`tabla-${n}`)[0], entra = n === "ventas" ? 0.19 : 0.38;
        mide(el, w, h);
        va(el, [entra, x, y, { o: 0, curva: "linear" }], [entra + 0.06, x, y], [0.51, x, y, { curva: "linear" }], [0.555, x, y, { o: 0 }]);
      }
      va(lazos, [0.4, 0, 0, { o: 0, curva: "linear" }], [0.46, 0, 0], [0.51, 0, 0, { curva: "linear" }], [0.555, 0, 0, { o: 0 }]);

      // El tablero
      const tarjetas = pieza("kpi");
      tarjetas.forEach((el, i) => {
        const [x, y, w, h] = M.tarjeta(i);
        mide(el, w, h);
        if (i && x + w > M.w) { el.hidden = true; return; }
        if (i) va(el, [0.8, x, y + 10, { o: 0, curva: LLEGA }], [0.86, x, y]);
        else el.style.transform = `translate(${x}px, ${y}px)`;
      });
      fijo(pieza("eje")[0], M.barra(0) - 8, M.base, M.barra(3) + M.barraW + 16 - M.barra(0), 1);
      pieza("semana").forEach((el, i) => fijo(el, M.barra(i) + (M.barraW - M.semanaW) / 2, M.semana, M.semanaW, 20));
      va(pieza("panel")[0], [0.56, 0, 0, { o: 0, curva: "linear" }], [0.62, 0, 0]);

      // Las doce ventas: fila de la hoja, celda del modelo, tramo de barra. Cada una se encoge para viajar y crece al llegar, así no
      // se tapan entre ellas. Son muchas piezas a la vez, así que van en un lienzo: como elementos, el navegador crearía una capa por cada una
      const lona = pieza("vuelo")[0], filas = JSON.parse(lona.dataset.filas), tinta = lona.getContext("2d");
      const color = (v) => { lona.style.color = `var(${v})`; const c = getComputedStyle(lona).color; lona.style.color = ""; return c; };
      const naranja = color("--naranja"), texto = color("--texto"), rojo = color("--error"), oscuro = color("--sobre-boton"), zonaColor = [1, 2, 3].map((n) => color(`--zona-${n}`));
      const familia = (v) => getComputedStyle(lona).getPropertyValue(v), normal = `${letra}px ${familia("--letra")}`, fuerte = `600 ${normal}`, mono = `600 ${letra}px ${familia("--mono")}`;
      const densidad = k * Math.min(devicePixelRatio || 1, 2);
      lona.width = M.w * densidad; lona.height = M.h * densidad;
      mide(lona, M.w, M.h);
      const zonas = pieza("nombre-zona"), pila = [0, 0, 0, 0], sueltas = [], ventas = [], ancho = M.cols[4] - M.cols[3];
      const MINI = M === ANCHA ? { sx: 40, sy: 18 } : { sx: 28, sy: 13 };
      filas.forEach(([fecha, zona, producto, antes, despues], i) => {
        const se = Math.floor(i / 3), z = i % 3, venta = Number(despues.replace(/\D/g, "")), seguido = i === 0;
        const ax = M.cols[3], ay = renglon(i + 1), [bx, by] = M.celda(z, se);
        const alto = venta * M.escala - 2, cx = M.barra(se), cy = M.base - (pila[se] + venta) * M.escala;
        pila[se] += venta;
        // Centros: celda de la hoja, celda de Ventas y tramo de barra
        const A = [ax + ancho / 2, ay + M.fila / 2], B = [bx + M.celdaW / 2, by + M.celdaH / 2], C = [cx + M.barraW / 2, cy + alto / 2];
        const a = 0.21 + (0.1 * i) / 11, b = a + 0.1, c = 0.55 + (0.03 * i) / 11, d = c + 0.15, celda = { sx: M.celdaW, sy: M.celdaH };
        ventas.push({
          antes, despues, seguido, ax, ay, fondo: seguido ? naranja : zonaColor[z], mal: antes === lona.dataset.error,
          // x, y del centro, ancho, alto, giro y opacidad
          ficha: curso([a, ...A, { sx: ancho * 0.6, sy: M.fila - 8, o: 0, curva: "linear" }], [a + 0.02, ...A, { sx: ancho * 0.6, sy: M.fila - 8 }], [a + 0.04, ...A, { ...MINI, curva: CURVA }],
            [b - 0.02, ...B, { ...MINI, curva: LLEGA }], [b, ...B, celda], [c, ...B, celda], [c + 0.03, ...B, { ...MINI, curva: CURVA }],
            [d - 0.04, ...C, { ...MINI, curva: LLEGA }], [d, ...C, { sx: M.barraW, sy: alto }]),
          marca: curso([0.12, 0, 0], [0.19, 0, 0, { o: 0 }]),
          sucio: curso([a, 0, 0, { curva: "linear" }], [a + 0.015, 0, 0, { o: 0 }]),
          cifra: curso([b - 0.01, 0, 0, { o: 0, curva: "linear" }], [b, 0, 0], [c, 0, 0, { curva: "linear" }], [c + 0.01, 0, 0, { o: 0 }], [d - 0.01, 0, 0, { o: 0, curva: "linear" }], [d, 0, 0, { o: seguido ? 1 : 0 }]),
        });

        // Fecha, zona y producto salen hacia su tabla y se apagan antes de que ella aparezca, ya con el nombre limpio
        const hacia = (tabla) => { const [x, y, w, h] = M[tabla]; return [x + w / 4, y + h / 2]; };
        [[fecha, "calendario"], [zona, "zona"], [producto, "producto"]].forEach(([nombre, tabla], col) => {
          const sx = M.cols[col], [x, y] = hacia(tabla), q = 0.12 + (0.03 * i) / 11;
          sueltas.push({ nombre, sitio: curso([q, sx, ay, { curva: SALE }], [q + 0.06, sx + (x - sx) * 0.2, ay + (y - ay) * 0.2, { o: 0 }]) });
        });

        // El nombre de cada zona queda escrito en las barras de la última semana
        if (se === 3) { mide(zonas[z], M.barraW, alto); va(zonas[z], [0.73, cx, cy, { o: 0, curva: "linear" }], [0.77, cx, cy]); }
      });

      // Dibuja las ventas como están en el punto p del recorrido
      const medio = (f, alto) => { tinta.font = f; const m = tinta.measureText("0"); return (alto + m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2; };
      const enFila = medio(normal, M.fila), enCelda = medio(mono, 0), margen = 0.45 * letra;
      const pintar = (p) => {
        tinta.setTransform(1, 0, 0, 1, 0, 0);
        tinta.clearRect(0, 0, lona.width, lona.height);
        tinta.font = normal; tinta.textAlign = "left"; tinta.fillStyle = texto;
        for (const s of sueltas) {
          const [x, y, , , , o] = s.sitio(p);
          if (!o) continue;
          tinta.setTransform(densidad, 0, 0, densidad, x * densidad, y * densidad);
          tinta.globalAlpha = o;
          tinta.fillText(s.nombre, margen, enFila);
        }
        for (const v of ventas) {
          const [x, y, w, h, , o] = v.ficha(p), sucio = v.sucio(p)[5], cifra = v.cifra(p)[5], marca = v.seguido && v.marca(p)[5];
          // La cifra original se queda en su fila hasta que su ficha sale
          tinta.setTransform(densidad, 0, 0, densidad, v.ax * densidad, v.ay * densidad);
          if (marca) { tinta.globalAlpha = marca; tinta.strokeStyle = naranja; tinta.lineWidth = 2; tinta.strokeRect(1, 1, ancho - 2, M.fila - 2); }
          if (sucio) { tinta.globalAlpha = sucio; tinta.font = v.mal ? fuerte : normal; tinta.textAlign = "right"; tinta.fillStyle = v.mal ? rojo : texto; tinta.fillText(v.antes, ancho - margen, enFila); }
          tinta.setTransform(densidad, 0, 0, densidad, x * densidad, y * densidad);
          if (o) {
            tinta.globalAlpha = o; tinta.fillStyle = v.fondo;
            tinta.beginPath();
            tinta.roundRect ? tinta.roundRect(-w / 2, -h / 2, w, h, 2) : tinta.rect(-w / 2, -h / 2, w, h);
            tinta.fill();
          }
          if (cifra) { tinta.globalAlpha = cifra; tinta.font = mono; tinta.textAlign = "center"; tinta.fillStyle = oscuro; tinta.fillText(v.despues, 0, enCelda); }
        }
        tinta.globalAlpha = 1;
      };

      // El total: "#¡REF!" se va con la hoja y la cifra correcta sale una sola vez, en su tarjeta, cuando las barras ya están
      const suma = pieza("suma")[0], [error, total] = suma.children, [, , , th] = M.tarjeta(0);
      mide(error, M.cols[4] - M.cols[3], M.fila);
      const kx = 0.8 * letra, ky = th - (0.75 + M.cifra) * letra;
      error.style.transform = `translate(${M.cols[3]}px, ${renglon(13)}px)`;
      va(error, [0.12, M.cols[3], renglon(13)], [0.19, M.cols[3], renglon(13), { o: 0 }]);
      va(total, [0.73, kx, ky + 8, { o: 0, curva: LLEGA }], [0.79, kx, ky]);
      return { partes: G, pintar };
    };

    // Ajusta la escena a su sitio. Sin alto, manda el ancho
    const reservar = (caja, ancho, alto = Infinity) => {
      const M = ancho < 620 ? ANGOSTA : ANCHA, k = Math.min(ancho / M.w, alto / M.h, 1.25);
      caja.style.width = `${M.w * k}px`;
      caja.style.height = `${M.h * k}px`;
      return [M, k];
    };
    const encajar = (caja, escena, ancho, alto) => {
      const [M, k] = reservar(caja, ancho, alto);
      escena.style.setProperty("--k", k);
      escena.classList.toggle("es-angosta", M === ANGOSTA);
      return guion(escena, M, parseFloat(getComputedStyle(escena).fontSize), k);
    };

    const pasos = todos(".js-paso", texto);
    const guionTextos = () => [
      [pasos[0], tramos([[0.14, 0, 0, { curva: "linear" }], [0.19, 0, -10, { o: 0 }]])],
      [pasos[1], tramos([[0.2, 0, 10, { o: 0, curva: "linear" }], [0.25, 0, 0], [0.52, 0, 0, { curva: "linear" }], [0.57, 0, -10, { o: 0 }]])],
      [pasos[2], tramos([[0.58, 0, 10, { o: 0, curva: "linear" }], [0.63, 0, 0], [0.84, 0, 0, { curva: "linear" }], [0.88, 0, -10, { o: 0 }]])],
      // Oculta, para que sus botones no reciban el foco antes de verse
      [pasos[3], tramos([[0.88, 0, 12, { o: 0, curva: "linear", ver: "hidden" }], [0.885, 0, 12, { o: 0, curva: "linear", ver: "visible" }], [0.94, 0, 0, { ver: "visible" }]])],
    ];

    let animaciones = [], medida = "", pintarViva, ultimo;
    const soltar = () => { animaciones.forEach((a) => a.cancel()); animaciones = []; pintarViva = ultimo = undefined; };

    const avance = () => {
      const { top, height } = pista.getBoundingClientRect(), recorrido = height - lienzo.offsetHeight;
      return Math.min(1, Math.max(0, -top / recorrido));
    };
    let pedido = 0;
    const mover = () => {
      pedido = 0;
      const p = avance();
      if (p === ultimo || !pintarViva) return;
      ultimo = p;
      pintarViva(p);
      if (!conLinea) animaciones.forEach((a) => { a.currentTime = p * 1000; });
    };
    const alBajar = () => { if (!pedido && pintarViva) pedido = requestAnimationFrame(mover); };

    // Arma la escena por partes y entre ellas suelta el procesador: así un celular lento no se traba durante la carga.
    // Si cambia el tamaño a mitad de camino, el armado nuevo deja sin efecto al anterior (turno)
    const ceder = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((sigue) => setTimeout(sigue)));
    let turno = 0;
    const montarViva = async () => {
      raiz.dataset.sec = "si"; // head.html la quita si este código tardó en llegar
      const ancho = cuerpo.clientWidth, alto = lienzo.clientHeight, clave = `${innerWidth}x${alto}`;
      if (clave === medida) return;
      medida = clave;
      const mio = ++turno;
      soltar();
      marco.classList.remove("esta-lista");
      marco.style.width = marco.style.height = "";
      const escena = original.cloneNode(true);
      uno(".js-escena", marco).replaceWith(escena);
      await ceder();
      if (mio !== turno) return;
      const lado = innerWidth >= 1200, relleno = parseFloat(getComputedStyle(lienzo).paddingTop), PIE = 32;
      const libreW = lado ? marco.clientWidth : ancho, libreH = alto - relleno - PIE - (lado ? 48 : texto.offsetHeight + 32);
      const escenario = encajar(marco, escena, libreW, libreH), partes = [...escenario.partes, ...guionTextos()];
      // Sin "inset", el navegador descuenta el scroll-padding y la secuencia acaba antes de llegar al final
      const timeline = conLinea && new ViewTimeline({ subject: pista, axis: "block", inset: [CSS.px(0), CSS.px(0)] });
      const opciones = conLinea ? ({ a, b }) => ({ timeline, rangeStart: `contain ${a * 100}%`, rangeEnd: `contain ${b * 100}%` }) : porTiempo;
      for (let i = 0; i < partes.length; i += 10) {
        await ceder();
        if (mio !== turno) return;
        const nuevas = partes.slice(i, i + 10).flatMap(([el, t]) => animar(el, t, opciones));
        if (!conLinea) nuevas.forEach((a) => a.pause());
        animaciones.push(...nuevas);
      }
      pintarViva = escenario.pintar;
      mover();
      marco.classList.add("esta-lista");
    };

    addEventListener("scroll", alBajar, { passive: true });
    let espera;
    addEventListener("resize", () => { clearTimeout(espera); espera = setTimeout(montarViva, 120); });
    // Con la página ya abierta, o antes si la persona baja rápido
    const ojo = new IntersectionObserver(([e]) => { if (e.isIntersecting) montarViva(); }, { rootMargin: "400px 0px" });
    ojo.observe(seccion);
    const libre = () => ("requestIdleCallback" in window ? requestIdleCallback(montarViva, { timeout: 2500 }) : setTimeout(montarViva, 400));
    document.readyState === "complete" ? libre() : addEventListener("load", libre, { once: true });
    // La letra de la marca cambia medidas al llegar
    document.fonts?.ready.then(() => { if (medida) { medida = ""; montarViva(); } });
  })();

  // ---------- 3. Diagnóstico ----------
  // Diez pasos. Las respuestas viven solo en esta página: no se guardan ni se miden, y salen si la persona envía el WhatsApp.
  (() => {
    const seccion = uno(".js-diag");
    if (!seccion) return;
    const D = JSON.parse(uno(".js-diag-datos", seccion).textContent), R = D.resultado, total = D.preguntas.length;
    const ES = JSON.parse(uno(".js-diag-es", seccion)?.textContent ?? "null") ?? D; // el mensaje de WhatsApp va siempre en español
    const intro = uno(".js-diag-intro", seccion), zona = uno(".js-diag-pregunta", seccion), caja = uno(".js-diag-caja", seccion), salida = uno(".js-diag-resultado", seccion);
    const paso = uno(".js-diag-paso", seccion), barra = todos(".diag__barra i", seccion), atras = uno(".js-diag-atras", seccion);
    // Por id de pregunta: el índice elegido. "tipos" es la lista de fuentes; nombre, empresa y cargo, el texto escrito
    const resp = { tipos: new Set(), pedidos: false, nombre: "", empresa: "", cargo: "" };
    let n = 0, empezo = false, comprobar = () => "";
    const poner = (plantilla, datos) => plantilla.replace(/\{(\w+)\}/g, (_, k) => datos[k]);
    const pregunta = (id, en = D) => en.preguntas.find((p) => p.id === id);
    const elegida = (id, en = D) => pregunta(id, en).opciones[resp[id]];
    // La pregunta del paso 9 que toca según el sector: reparto, SUNAT o ninguna
    const segun = (en = D) => pregunta("operacion", en).segun.find((s) => s.sectores.includes(elegida("sector")?.sector));

    const grupo = (opciones, marcada, etiqueta, alElegir, { clase = "", quitar = false } = {}) => {
      const g = crear("div", `diag__opciones ${clase}`.trim());
      g.setAttribute("role", "group");
      g.setAttribute("aria-labelledby", etiqueta);
      opciones.forEach((o, i) => {
        const b = crear("button", "", o.texto);
        b.type = "button";
        b.setAttribute("aria-pressed", String(i === marcada));
        b.addEventListener("click", (e) => {
          if (e.detail > 1) return; // un doble clic no responde también la pregunta siguiente
          const suelta = quitar && b.getAttribute("aria-pressed") === "true";
          [...g.children].forEach((x) => x.setAttribute("aria-pressed", String(x === b && !suelta)));
          empezar();
          alElegir(suelta ? undefined : i);
        });
        g.append(b);
      });
      return g;
    };
    const casilla = (texto, marcada, alCambiar) => {
      const l = crear("label", "diag__casilla"), c = crear("input");
      c.type = "checkbox";
      c.checked = marcada;
      c.addEventListener("change", () => { empezar(); alCambiar(c.checked); });
      l.append(c, crear("span", "", texto));
      return l;
    };
    const subtitulo = (texto, id) => { const s = crear("p", "diag__sub", texto); s.id = id; return s; };
    const empezar = () => { if (!empezo) { empezo = true; medir("diag_start"); } uno(".diag__error", caja)?.remove(); };

    // Al responder se ve un instante la opción marcada y pasa a la siguiente
    let cambio;
    const avanzar = (espera = 180) => {
      clearTimeout(cambio);
      medir(`diag_step_${n + 1}`);
      cambio = setTimeout(() => (n + 1 < total ? preguntar(n + 1) : mostrar()), espera);
    };

    // Pasos con más de un dato: se confirman con un botón. Cada uno devuelve sus partes y deja en "comprobar" lo que falta
    const PASOS = {
      fuentes(p) {
        const tipos = crear("div", "diag__opciones diag__opciones--fila diag__opciones--dos");
        tipos.setAttribute("role", "group");
        tipos.setAttribute("aria-labelledby", "diag-sub");
        const pinta = () => [...tipos.children].forEach((l, i) => { uno("input", l).checked = resp.tipos.has(i); });
        // "No sé" y las demás se excluyen
        tipos.append(...p.tipos.map((t, i) => casilla(t.texto, resp.tipos.has(i), (si) => {
          if (si && t.sola) resp.tipos.clear();
          if (si) { p.tipos.forEach((x, k) => { if (x.sola) resp.tipos.delete(k); }); resp.tipos.add(i); } else resp.tipos.delete(i);
          pinta();
        })));
        comprobar = () => (resp.fuentes === undefined ? p.falta : resp.tipos.size ? "" : p.falta2);
        return [grupo(p.opciones, resp.fuentes, "diag-pregunta", (k) => { resp.fuentes = k; }, { clase: "diag__opciones--fila" }), subtitulo(p.cuales, "diag-sub"), tipos];
      },
      operacion(p) {
        const s = segun(), pedidos = casilla(p.casilla, resp.pedidos, (si) => { resp.pedidos = si; });
        comprobar = () => (s && resp[s.id] === undefined ? s.falta : "");
        return [...(s ? [grupo(s.opciones, resp[s.id], "diag-pregunta", (k) => { resp[s.id] = k; })] : []), pedidos];
      },
      datos(p) {
        const campos = crear("div", "diag__campos");
        campos.append(...p.campos.map((c) => {
          const d = crear("div"), l = crear("label", "", c.texto), x = crear("input");
          x.type = "text";
          x.id = l.htmlFor = `diag-${c.id}`;
          x.name = c.id;
          x.autocomplete = c.autocompletar;
          x.maxLength = 80;
          x.value = resp[c.id];
          x.addEventListener("input", () => { empezar(); resp[c.id] = x.value; });
          d.append(l, x);
          return d;
        }));
        return [crear("p", "diag__ayuda", p.ayuda), campos, subtitulo(p.cuando, "diag-sub"), grupo(p.opciones, resp.datos, "diag-sub", (k) => { resp.datos = k; }, { clase: "diag__opciones--fila", quitar: true })];
      },
    };

    const preguntar = (i, conFoco = true) => {
      n = i;
      const p = D.preguntas[i];
      paso.textContent = poner(D.paso, { n: i + 1, total });
      barra.forEach((b, k) => b.classList.toggle("esta-hecha", k < i));
      atras.hidden = i === 0;
      const titulo = crear("h3", "", (p.tipo === "operacion" && segun()?.texto) || p.texto);
      titulo.id = "diag-pregunta";
      titulo.tabIndex = -1;
      titulo.setAttribute("aria-describedby", paso.id);
      comprobar = () => "";
      const partes = p.tipo ? PASOS[p.tipo](p) : [grupo(p.opciones, resp[p.id], titulo.id, (k) => { resp[p.id] = k; avanzar(); }, { clase: p.opciones.length > 5 ? "diag__opciones--dos" : "" })];
      // Un paso de un clic muestra el botón solo si ya llega respondido
      if (p.tipo || resp[p.id] !== undefined) {
        const b = crear("button", "btn", i + 1 < total ? D.seguir : D.terminar);
        b.type = "submit";
        partes.push(b);
      }
      caja.replaceChildren(titulo, ...partes);
      caja.classList.toggle("se-arma", conFoco);
      if (conFoco) titulo.focus({ preventScroll: true });
      // En una pantalla baja, el paso nuevo empieza a la vista
      if (conFoco && zona.getBoundingClientRect().top < 72) zona.scrollIntoView({ behavior: "instant", block: "start" });
    };
    caja.addEventListener("submit", (e) => {
      e.preventDefault();
      const falta = comprobar();
      uno(".diag__error", caja)?.remove();
      if (!falta) { empezar(); avanzar(0); return; }
      const aviso = crear("p", "diag__error", falta);
      aviso.setAttribute("role", "alert");
      uno("[type=submit]", caja).before(aviso);
    });
    atras.addEventListener("click", () => { clearTimeout(cambio); preguntar(n - 1); });

    // Horas al mes: horas por semana x 52 / 12
    const horasAlMes = (en = D) => {
      const { desde, hasta } = elegida("horas"), mes = (h) => Math.round((h * 52) / 12), a = desde && mes(desde), b = hasta && mes(hasta), T = en.resultado;
      return { a, b, texto: poner(a && b ? T.rango : b ? T.menos : T.mas, { a, b }) };
    };
    const nivelar = () => {
      const opciones = ["horas", "actualizacion", "numeros"].map((id) => elegida(id)), puntos = opciones.reduce((s, o) => s + o.puntos, 0);
      const tope = Math.min(D.niveles.length, ...opciones.map((o) => o.tope ?? Infinity));
      return { puntos, nivel: Math.min(D.niveles.findIndex((x) => puntos <= x.hasta) + 1, tope) };
    };

    const dibujoHoras = ({ a = 0, b = a }) => {
      const POR_FILA = 15, NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", `0 0 ${POR_FILA * 12} ${Math.ceil(b / POR_FILA) * 12}`);
      svg.setAttribute("class", "diag__horas");
      svg.setAttribute("aria-hidden", "true");
      for (let i = 0; i < b; i++) {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", (i % POR_FILA) * 12 + 6);
        c.setAttribute("cy", Math.floor(i / POR_FILA) * 12 + 6);
        c.setAttribute("r", i < a ? 4.2 : 3.5);
        c.setAttribute("class", i < a ? "si" : "quiza");
        svg.append(c);
      }
      return svg;
    };

    // Los valores de cada respuesta en un idioma, para la ficha y para el mensaje
    const valores = (en) => {
      const t = (id) => elegida(id, en)?.texto ?? "—", s = segun(en), op = pregunta("operacion", en), f = pregunta("fuentes", en);
      return {
        necesito: t("necesito"), sector: t("sector"), sedes: t("sedes"), horas: t("horas"), actualizacion: t("actualizacion"), numeros: t("numeros"), personas: t("personas"), plazo: t("datos"),
        fuentes: `${t("fuentes")} (${f.tipos.filter((_, i) => resp.tipos.has(i)).map((x) => x.texto).join(", ")})`,
        segun: s && [s.id, s.corta, s.opciones[resp[s.id]].texto], pedidos: resp.pedidos ? op.si : op.no,
      };
    };

    // Mensaje de WhatsApp. Claude Duet lo lee: el orden y las etiquetas son fijos. Si cambian, sube la versión (DIAG v2).
    const mensaje = (nivel) => {
      const v = valores(ES), tipo = v.segun?.[0];
      // De lo escrito a mano salen los emojis y los caracteres invisibles, que romperían el formato
      const escrito = (id) => resp[id].replace(/[\p{Extended_Pictographic}\p{Cc}\p{Cf}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}️⃣]/gu, " ").replace(/\s+/g, " ").trim() || "—";
      const fecha = new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Lima" }).format().replace(/\D/g, "");
      const azar = [...crypto.getRandomValues(new Uint8Array(4))].map((x) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[x % 32]).join("");
      return [
        "Hola, Kenneth. Hice el diagnóstico de tu página.",
        `[DIAG v2 · ID D-${fecha}-${azar}]`,
        `Nombre: ${escrito("nombre")}`,
        `Empresa: ${escrito("empresa")}`,
        `Cargo: ${escrito("cargo")}`,
        `Necesito: ${v.necesito}`,
        `Sector: ${v.sector}`,
        `Empresas o sedes: ${v.sedes}`,
        `Fuentes: ${v.fuentes}`,
        `Horas por semana: ${v.horas} (${horasAlMes(ES).texto}/mes)`,
        `Actualización: ${v.actualizacion}`,
        `Mismos números: ${v.numeros}`,
        `Personas que los usan: ${v.personas}`,
        ...(tipo === "reparto" ? [`Reparto: ${v.segun[2]}`] : []),
        ...(tipo === "sunat" ? [`Facturación SUNAT: ${v.segun[2]}`] : []),
        `Pedidos por WhatsApp: ${v.pedidos}`,
        `Plazo: ${v.plazo}`,
        `Nivel: ${nivel} de 4 (${ES.niveles[nivel - 1].nombre})`,
      ].join("\n");
    };

    const mostrar = () => {
      const horas = horasAlMes(), { puntos, nivel } = nivelar(), N = D.niveles[nivel - 1], v = valores(D), { valor } = elegida("necesito");
      medir("diag_complete");
      const bloque = (titulo, ...hijos) => { const d = crear("div"); d.append(crear("h4", "", titulo), ...hijos); return d; };

      const cabeza = crear("div", "diag__cabeza"), titulo = crear("h3", "", R.titulo), otra = crear("button", "", R.cambiar);
      titulo.tabIndex = -1;
      otra.type = "button";
      otra.addEventListener("click", () => { cerrar(); preguntar(0); seccion.scrollIntoView(); });
      cabeza.append(titulo, otra);

      const formula = crear("p", "diag__nota", `${poner(R.formula, { horas: v.horas })}. ${R.puntos}`);
      const niveles = crear("ol", "diag__niveles");
      niveles.setAttribute("aria-hidden", "true");
      D.niveles.forEach((_, i) => { const li = crear("li", i + 1 === nivel ? "esta" : i + 1 < nivel ? "va" : ""); li.style.setProperty("--n", i + 1); niveles.append(li); });
      const calculo = crear("details"), cuenta = crear("p", "diag__nota", poner(R.calculo_texto, { p: puntos }));
      calculo.append(crear("summary", "", R.calculo), cuenta);
      const ficha = crear("dl", "diag__datos");
      const pares = ["necesito", "sector", "sedes", "fuentes", "actualizacion", "numeros", "personas"].map((id) => [pregunta(id).corta, v[id]]);
      if (v.segun) pares.push(v.segun.slice(1));
      pares.push([pregunta("operacion").corta, v.pedidos]);
      if (resp.datos !== undefined) pares.push([pregunta("datos").corta, v.plazo]);
      pares.forEach(([k, x]) => { const d = crear("div"); d.append(crear("dt", "", k), crear("dd", "", x)); ficha.append(d); });

      const panel = crear("div", "diag__panel se-arma");
      panel.append(
        bloque(R.horas, crear("p", "diag__grande", horas.texto), dibujoHoras(horas), formula),
        bloque(poner(R.nivel, { n: nivel }), crear("p", "diag__grande diag__grande--texto", N.nombre), niveles, crear("p", "", N.que), calculo),
        bloque(R.respuestas, ficha),
      );
      [...panel.children].forEach((el, i) => el.style.setProperty("--i", i));

      const esApp = valor === "aplicacion";
      const primero = crear("div", "diag__primero"), acciones = crear("div", "acciones"), agendar = crear("button", "btn", R.agendar), wsp = crear("a", "btn btn--linea", R.whatsapp);
      agendar.type = "button";
      wsp.href = `https://wa.me/${seccion.dataset.whatsapp}?text=${encodeURIComponent(mensaje(nivel))}`;
      wsp.target = "_blank";
      wsp.rel = "noopener";
      // El enlace lleva las respuestas. El clic no sigue hacia el documento para que la analítica, que puede anotar los enlaces externos, no lo lea
      for (const tipo of ["click", "auxclick"]) wsp.addEventListener(tipo, (e) => { e.stopPropagation(); if (e.button < 2) medir("diag_send_whatsapp", { necesito: valor }); });
      acciones.append(agendar, wsp);
      primero.append(crear("h4", "", esApp ? R.aplicacion_titulo : R.primero), crear("p", "", esApp ? R.aplicacion : N.primero), acciones, crear("p", "diag__nota", R.privacidad), crear("p", "diag__nota", R.hora));

      // La agenda se pide solo cuando la persona la abre
      agendar.setAttribute("aria-expanded", "false");
      agendar.addEventListener("click", () => {
        let agenda = uno(".diag__agenda", salida);
        if (!agenda) {
          medir("diag_book");
          agenda = crear("div", "diag__agenda");
          const marco = crear("iframe"), nueva = crear("a", "", R.nueva);
          marco.title = R.agenda;
          marco.src = seccion.dataset.agenda;
          nueva.href = seccion.dataset.agenda;
          nueva.target = "_blank";
          nueva.rel = "noopener";
          agenda.append(nueva, marco);
          salida.append(agenda);
          agendar.setAttribute("aria-expanded", "true");
        }
        agenda.scrollIntoView({ block: "start" });
      });

      barra.forEach((b) => b.classList.add("esta-hecha"));
      intro.hidden = zona.hidden = true;
      seccion.classList.add("tiene-resultado");
      salida.replaceChildren(cabeza, panel, primero);
      salida.hidden = false;
      seccion.scrollIntoView({ behavior: "instant" });
      titulo.focus({ preventScroll: true });
    };
    const cerrar = () => { salida.hidden = true; intro.hidden = zona.hidden = false; seccion.classList.remove("tiene-resultado"); };

    // Lo que ya se eligió arriba llega marcado y se puede cambiar: el sector de la portada y, desde "Me interesa", qué necesita
    alElegirSector = (id) => {
      if (empezo) return;
      const k = pregunta("sector").opciones.findIndex((o) => o.sector === id);
      resp.sector = k < 0 ? undefined : k;
    };
    todos(".js-quiero").forEach((a) => a.addEventListener("click", () => {
      const k = pregunta("necesito").opciones.findIndex((o) => o.formato && o.formato === a.dataset.formato);
      if (k >= 0) resp.necesito = k;
      clearTimeout(cambio);
      if (!salida.hidden) cerrar();
      preguntar(0, false);
    }));
    const elegido = uno('.js-sectores [role="tab"][aria-selected="true"]')?.dataset.sector;
    if (elegido) alElegirSector(elegido);
    preguntar(0, false);
  })();

  // ---------- 4. Preguntas frecuentes ----------
  // Un enlace a otra respuesta la abre. Los navegadores nuevos lo hacen solos
  todos('.preguntas__lista a[href^="#"]').forEach((a) => a.addEventListener("click", () => { uno(a.getAttribute("href"))?.closest("details")?.setAttribute("open", ""); }));
})();
