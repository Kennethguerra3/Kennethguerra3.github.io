// Caso Riesgos: el mapa de sismos con línea de tiempo, filtro de magnitud y detalle por zona.
// main.js lo carga al acercarse a él. Hasta entonces se ve el SVG, que es el mismo mapa en 2026.
// Los datos salen de media/inicio/portada.json; su formato está en _herramientas/sismos_portada.py.
(() => {
  const raiz = document.querySelector(".js-mapa-sismos");
  if (!raiz || raiz.dataset.lista) return;
  raiz.dataset.lista = "1";
  const $ = (s) => raiz.querySelector(s);
  const mapa = $(".mapa"), [lienzo, encima] = raiz.querySelectorAll("canvas"), control = $(".js-anio"), boton = $(".js-play");
  const ctx = lienzo.getContext("2d"), aro = encima.getContext("2d"); // puntos; anillos y selección
  if (!ctx || !aro) return;

  const CAJA = { x: -44, y: -6, ancho: 648, alto: 792 }; // viewBox del SVG
  const DURACION = 8;      // segundos para recorrer todos los años
  const SUAVE = 0.09;      // segundos que tarda un punto en acercarse a su tamaño
  const SUAVE_CIFRA = 0.045;
  const PULSO = 1.1;       // segundos que dura el anillo
  const CORTES = [0, 5, 6, 7];
  const entero = new Intl.NumberFormat("es-PE", { useGrouping: "always" });
  const miles = (n) => entero.format(n).replace(/[,.\s]/g, " ");
  const decimal = (n) => (n / 10).toFixed(1).replace(".", ",");
  const cuantos = (n, uno, varios) => `${miles(n)} ${n === 1 ? uno : varios}`;

  // Grosor del punto según los sismos acumulados; pasa por los mismos tamaños del SVG
  const TALLAS = [[0, 4], [3, 6.2], [4.9, 8.9], [6.32, 12], [8.3, 13.6]]; // [log2(sismos), grosor]
  const talla = (n) => {
    if (n <= 0) return 3.2;
    const l = Math.log2(n);
    for (let i = 1; i < TALLAS.length; i++) {
      const [a, ga] = TALLAS[i - 1], [b, gb] = TALLAS[i];
      if (l <= b) return ga + ((gb - ga) * (l - a)) / (b - a);
    }
    return TALLAS.at(-1)[1];
  };

  const montar = (datos) => {
    const { desde, hasta, lugares } = datos;
    const TRAMO = hasta - desde + 1;

    // Registros planos -> acumulado por año para cada corte de magnitud, y el mayor hasta cada año
    const abrir = (plano) => {
      const acum = CORTES.map(() => new Uint16Array(TRAMO + 1));
      const mayores = [];
      const grandes = [];
      let anio = 0, mayor = 0;
      for (let k = 0; k < plano.length;) {
        anio += plano[k++];
        const total = plano[k++], mag = plano[k++];
        const partes = mag >= 50 ? [total, plano[k++], plano[k++], plano[k++]] : [total, 0, 0, 0];
        partes.forEach((v, c) => { acum[c][anio + 1] = v; });
        if (mag > mayor) mayores.push([anio, (mayor = mag)]);
        if (mag >= 70) grandes.push(anio);
      }
      for (const a of acum) for (let i = 1; i <= TRAMO; i++) a[i] += a[i - 1];
      return { acum, mayores, grandes };
    };
    const celdas = datos.celdas.map(([x, y, lugar, plano]) => ({ x, y, mar: lugar < 0, lugar: Math.abs(lugar), ...abrir(plano), w: 0, e: 0, a: 0 }));
    const resto = abrir(datos.resto);
    const todo = CORTES.map((_, c) => {
      const s = new Uint32Array(TRAMO + 1);
      for (const { acum } of [...celdas, resto]) for (let i = 0; i <= TRAMO; i++) s[i] += acum[c][i];
      return s;
    });

    // ---------- Estado ----------
    // tiempo = años completos desde 1960: 0 es el mapa vacío y TRAMO, el de hoy
    let tiempo = TRAMO, corte = 0, andando = false;
    let antes = 0, pedido = 0, visible = true, elegida = -1, escala = 1;
    let vistos = todo[0][TRAMO], vistosGrandes = todo[3][TRAMO];
    let pulsos = [];
    let espera = false; // le toca arrancar, o seguir, en cuanto el mapa esté a la vista
    let color = {};

    const entre = (serie, t) => {
      const i = Math.min(TRAMO, Math.floor(t));
      return i >= TRAMO ? serie[TRAMO] : serie[i] + (serie[i + 1] - serie[i]) * (t - i);
    };
    const indice = () => Math.min(TRAMO - 1, Math.max(0, Math.ceil(tiempo) - 1));

    // ---------- Colores: salen de las variables del tema ----------
    const sonda = document.createElement("span");
    sonda.hidden = true;
    mapa.append(sonda);
    const colores = () => {
      const leer = (v) => { sonda.style.color = `var(${v})`; return getComputedStyle(sonda).color; };
      color = { base: leer("--control"), tierra: leer("--cian"), mar: leer("--cian-2"), alerta: leer("--naranja"), texto: leer("--texto") };
      repintar();
    };

    // ---------- Dibujo ----------
    const tallas = Float32Array.from({ length: Math.max(...celdas.map((c) => c.acum[0][TRAMO])) + 2 }, (_, n) => talla(n));
    let fino = 1, limpio = true; // píxeles reales por unidad del SVG; si la capa de arriba está vacía
    const medir = () => {
      const densidad = Math.min(devicePixelRatio || 1, 2);
      const ancho = lienzo.clientWidth;
      const alto = Math.round(lienzo.clientHeight * densidad);
      if (!ancho || (lienzo.width === Math.round(ancho * densidad) && lienzo.height === alto)) return; // mismo tamaño
      escala = ancho / CAJA.ancho;
      fino = escala * densidad;
      for (const l of [lienzo, encima]) { l.width = Math.round(ancho * densidad); l.height = alto; }
      repintar();
      dibujar(0);
    };
    const repintar = () => { for (const c of celdas) c.visto = -1; pedir(); };
    const disco = (c, d, tono, alfa) => {
      ctx.globalAlpha = alfa;
      ctx.fillStyle = tono;
      ctx.beginPath();
      ctx.arc((c.x - CAJA.x) * fino, (c.y - CAJA.y) * fino, d / 2, 0, 6.2832);
      ctx.fill();
    };

    // Los puntos no se pisan entre sí: en cada cuadro solo se borran y dibujan los que cambiaron a la vista.
    // Con todos a la vez, un celular lento baja de 60 a 20 cuadros por segundo.
    // Devuelve si todavía hay algo moviéndose.
    const dibujar = (paso) => {
      const k = paso ? 1 - Math.exp(-paso / SUAVE) : 1;
      let mueve = false;
      const ir = (c, llave, meta) => {
        const d = meta - c[llave];
        if (Math.abs(d) < 0.01) c[llave] = meta; else { c[llave] += d * k; mueve = true; }
      };
      const hueco = 14 * fino;
      for (const c of celdas) {
        const n = entre(c.acum[corte], tiempo);
        const alerta = c.grandes.length > 0 && tiempo > c.grandes[0];
        const base = Math.floor(n), w = tallas[base] + (tallas[base + 1] - tallas[base]) * (n - base);
        ir(c, "w", alerta ? Math.max(12.5, w) : w);
        ir(c, "e", Math.min(1, n));
        ir(c, "a", alerta ? 1 : 0);
        const d = Math.max(1, Math.round(c.w * fino * 2) / 2), e = Math.round(c.e * 10), a = Math.round(c.a * 10);
        const estado = d * 1000 + e * 20 + a;
        if (estado === c.visto) continue;
        c.visto = estado;
        ctx.clearRect((c.x - CAJA.x) * fino - hueco / 2, (c.y - CAJA.y) * fino - hueco / 2, hueco, hueco);
        if (e < 10) disco(c, 3.2 * fino, color.base, 1);
        if (e && a < 10) disco(c, d, c.mar ? color.mar : color.tierra, a ? 1 : e / 10);
        if (a) disco(c, d, color.alerta, a / 10);
      }

      pulsos = pulsos.filter((p) => (p.t += paso) < PULSO);
      if (!limpio) { aro.setTransform(1, 0, 0, 1, 0, 0); aro.clearRect(0, 0, encima.width, encima.height); }
      limpio = !pulsos.length && elegida < 0;
      if (limpio) return mueve;
      aro.setTransform(fino, 0, 0, fino, -CAJA.x * fino, -CAJA.y * fino);
      aro.strokeStyle = color.alerta;
      for (const { c, t } of pulsos) {
        const f = 1 - (1 - t / PULSO) ** 3;
        aro.globalAlpha = 1 - t / PULSO;
        aro.lineWidth = 3.5 - 2 * f;
        aro.beginPath();
        aro.arc(c.x, c.y, 7 + 34 * f, 0, 6.2832);
        aro.stroke();
      }
      aro.globalAlpha = 1;
      if (elegida >= 0) {
        const c = celdas[elegida];
        aro.strokeStyle = color.texto;
        aro.lineWidth = 2 / escala;
        aro.beginPath();
        aro.arc(c.x, c.y, Math.max(c.w, 8) / 2 + 3 / escala, 0, 6.2832);
        aro.stroke();
      }
      return mueve || pulsos.length > 0;
    };

    // ---------- Textos ----------
    // Cambia el texto sin reemplazar el nodo: así el navegador no recalcula los estilos de la página
    const poner = (el, texto) => {
      const nodo = el.firstChild ?? el.appendChild(document.createTextNode(""));
      if (nodo.data !== texto) nodo.data = texto;
    };
    const salidas = { anio: $(".js-lee-anio"), total: $(".js-lee-total"), que: $(".js-lee-que"), grandes: $(".js-lee-grandes"), tam: $(".js-lee-tam") };
    const deMagnitud = () => (corte ? ` de magnitud ${CORTES[corte]} o más` : "");

    let vez = 0;
    const contar = (paso) => {
      const k = paso ? 1 - Math.exp(-paso / SUAVE_CIFRA) : 1;
      const meta = entre(todo[corte], tiempo), metaGrandes = entre(todo[3], tiempo);
      vistos = Math.abs(meta - vistos) < 0.5 ? meta : vistos + (meta - vistos) * k;
      vistosGrandes = Math.abs(metaGrandes - vistosGrandes) < 0.5 ? metaGrandes : vistosGrandes + (metaGrandes - vistosGrandes) * k;
      // Las cifras se escriben cada tres cuadros: el ojo no nota la diferencia y el celular sí
      vez = (vez + 1) % 3;
      const quieto = vistos === meta && vistosGrandes === metaGrandes;
      if (vez && !quieto) return true;
      const anio = String(desde + indice());
      poner(salidas.anio, anio);
      poner(salidas.total, miles(Math.round(vistos)));
      poner(salidas.grandes, miles(Math.floor(vistosGrandes + 0.001)));
      return !quieto;
    };
    // El deslizador se lee con el dato del año completo, no con el de la animación
    const anunciar = () => {
      const i = indice();
      control.value = desde + i;
      control.style.setProperty("--avance", i / (TRAMO - 1));
      control.setAttribute("aria-valuetext", `${desde + i}: ${cuantos(todo[corte][i + 1], "sismo acumulado", "sismos acumulados")}${deMagnitud()}`);
    };

    // ---------- Detalle de una zona ----------
    const nota = $(".js-nota");
    const detalle = (i) => {
      const c = celdas[i], a = indice();
      const n = c.acum[corte][a + 1];
      const nombre = lugares[c.lugar];
      const titulo = !nombre ? "Fuera del Perú" : c.mar ? `Frente a ${nombre}` : nombre;
      const mayor = c.mayores.filter(([y]) => y <= a).at(-1);
      return [
        titulo,
        n ? `${cuantos(n, "sismo", "sismos")}${deMagnitud()} hasta ${desde + a}` : `Sin sismos${deMagnitud()} hasta ${desde + a}`,
        n && mayor ? `El mayor: magnitud ${decimal(mayor[1])} en ${desde + mayor[0]}` : "",
      ];
    };
    const ubicar = () => {
      if (elegida < 0) return;
      const textos = detalle(elegida);
      [...nota.children].forEach((el, k) => { poner(el, textos[k]); el.hidden = !textos[k]; });
      const c = celdas[elegida];
      const px = (c.x - CAJA.x) * escala, py = (c.y - CAJA.y) * escala;
      const tope = mapa.clientWidth, w = nota.offsetWidth, h = nota.offsetHeight, aire = 14;
      const x = Math.min(tope - w, Math.max(0, px - w / 2));
      const y = py - h - aire < -20 ? py + aire : py - h - aire;
      nota.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
    };
    const elegir = (i) => {
      if (i === elegida) return;
      elegida = i;
      nota.hidden = i < 0;
      ubicar();
      pedir();
    };
    const cercana = (e, alcance) => {
      const r = lienzo.getBoundingClientRect();
      const x = (e.clientX - r.left) / escala + CAJA.x, y = (e.clientY - r.top) / escala + CAJA.y;
      let mejor = -1, d = (alcance / escala) ** 2;
      celdas.forEach((c, i) => {
        if (!c.acum[corte][indice() + 1]) return;
        const q = (c.x - x) ** 2 + (c.y - y) ** 2;
        if (q < d) { d = q; mejor = i; }
      });
      return mejor;
    };
    lienzo.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") elegir(cercana(e, 14)); });
    lienzo.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") elegir(-1); });
    lienzo.addEventListener("click", (e) => elegir(cercana(e, 24)));
    document.addEventListener("pointerdown", (e) => { if (elegida >= 0 && !mapa.contains(e.target)) elegir(-1); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") elegir(-1); });

    // Con teclado: una parada de tabulador y las flechas recorren, por fecha, las zonas con magnitud 7 o más
    const destacadas = celdas.map((c, i) => i).filter((i) => celdas[i].grandes.length).sort((a, b) => celdas[a].grandes[0] - celdas[b].grandes[0]);
    const puntos = $(".js-puntos");
    const botones = destacadas.map((i, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.tabIndex = k ? -1 : 0;
      b.style.left = `${((celdas[i].x - CAJA.x) / CAJA.ancho) * 100}%`;
      b.style.top = `${((celdas[i].y - CAJA.y) / CAJA.alto) * 100}%`;
      b.addEventListener("focus", () => elegir(i));
      b.addEventListener("click", () => elegir(i));
      b.addEventListener("blur", () => elegir(-1));
      return b;
    });
    puntos.replaceChildren(...botones);
    puntos.addEventListener("keydown", (e) => {
      const k = botones.indexOf(document.activeElement), n = botones.length;
      const a = { ArrowRight: k + 1, ArrowDown: k + 1, ArrowLeft: k - 1, ArrowUp: k - 1, Home: 0, End: n - 1 }[e.key];
      if (k < 0 || a === undefined) return;
      e.preventDefault();
      const b = botones[(a + n) % n];
      botones[k].tabIndex = -1;
      b.tabIndex = 0;
      b.focus({ preventScroll: true });
    });
    const nombrar = () => botones.forEach((b, k) => b.setAttribute("aria-label", detalle(destacadas[k]).filter(Boolean).join(". ")));

    // ---------- Reloj ----------
    const golpes = (de, a) => {
      // Anillo en cada zona que tuvo un sismo de magnitud 7 o más en los años recorridos
      for (const i of destacadas) if (celdas[i].grandes.some((y) => y >= de && y < a)) pulsos.push({ c: celdas[i], t: 0 });
    };
    const cuadro = (ahora) => {
      pedido = 0;
      const paso = Math.min(0.05, Math.max(0.001, (ahora - antes) / 1000));
      antes = ahora;
      if (andando) {
        const previo = tiempo;
        tiempo = Math.min(TRAMO, tiempo + (paso * TRAMO) / DURACION);
        if (Math.ceil(tiempo) > Math.ceil(previo)) { golpes(Math.ceil(previo), Math.ceil(tiempo)); anunciar(); }
        if (tiempo >= TRAMO) pausar();
      }
      const a = dibujar(paso), b = contar(paso);
      ubicar();
      if (andando || a || b) pedir(true);
    };
    function pedir(sigue) {
      if (pedido || !visible) return;
      if (!sigue) antes = performance.now();
      pedido = requestAnimationFrame(cuadro);
    }

    const rotular = () => {
      boton.setAttribute("aria-pressed", String(andando));
      poner(boton.querySelector(".js-play-texto"), andando ? "Pausar" : "Reproducir");
    };
    function pausar() {
      andando = false;
      tiempo = Math.max(1, Math.ceil(tiempo)); // el año en pantalla siempre queda completo
      rotular();
      anunciar();
      nombrar();
    }
    const reproducir = () => {
      if (tiempo >= TRAMO) { tiempo = 0; pulsos = []; }
      andando = true;
      rotular();
      pedir();
    };

    boton.addEventListener("click", () => { espera = false; andando ? pausar() : reproducir(); pedir(); });
    control.addEventListener("input", () => {
      espera = false;
      const previo = Math.ceil(tiempo), nuevo = +control.value - desde + 1;
      tiempo = nuevo;
      // Al avanzar, pulsan los años recorridos; en un salto largo, solo el de llegada
      if (nuevo > previo) golpes(nuevo - previo > 6 ? nuevo - 1 : previo, nuevo);
      pausar();
      pedir();
    });
    raiz.querySelectorAll(".js-magnitud").forEach((r) => r.addEventListener("change", () => {
      corte = CORTES.indexOf(+r.value);
      poner(salidas.que, corte ? `acumulados de ${CORTES[corte]} o más` : "sismos acumulados");
      poner(salidas.tam, corte ? `Más grande, más sismos de ${CORTES[corte]} o más` : "Más grande, más sismos en la zona");
      if (elegida >= 0 && !celdas[elegida].acum[corte][indice() + 1]) elegir(-1);
      anunciar();
      nombrar();
      pedir();
    }));

    // Marcas en la pista: los años con un sismo de magnitud 7 o más
    const marcas = $(".js-marcas");
    const conGrandes = new Set([...celdas, resto].flatMap((c) => c.grandes));
    marcas.replaceChildren(...[...conGrandes].sort((a, b) => a - b).map((y) => {
      const i = document.createElement("i");
      i.style.setProperty("--en", y / (TRAMO - 1));
      return i;
    }));

    // ---------- Arranque ----------
    const listo = () => {
      colores();
      medir();
      mapa.classList.add("is-viva");
      for (const el of raiz.querySelectorAll("[disabled]")) el.disabled = false;
      raiz.querySelector("fieldset").disabled = false;
      anunciar();
      nombrar();

      new ResizeObserver(() => { medir(); ubicar(); }).observe(lienzo);
      new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) pedir(); }).observe(lienzo);
      new MutationObserver(colores).observe(document.querySelector('meta[name="color-scheme"]'), { attributes: true });
      matchMedia("(prefers-color-scheme: dark)").addEventListener("change", colores);

      // Se reproduce sola una vez, de 1960 a 2026, con la mitad del mapa a la vista. Al salir se pausa y al volver sigue.
      // Con las animaciones pausadas espera a que la persona pulse el botón.
      espera = document.documentElement.dataset.mov !== "no";
      document.addEventListener("movimiento", ({ detail: { activar } }) => { if (!activar) { espera = false; if (andando) pausar(); } });
      let primera = true;
      new IntersectionObserver((entradas) => {
        const visto = entradas.at(-1).intersectionRatio >= 0.5;
        // Todavía fuera de la vista: parte del mapa vacío para no mostrarlo lleno y luego vaciarlo
        if (primera && espera && !entradas.at(-1).isIntersecting) { tiempo = 0; dibujar(0); contar(0); anunciar(); }
        primera = false;
        if (visto && espera) { espera = false; reproducir(); }
        else if (!visto && andando) { pausar(); espera = true; }
      }, { threshold: [0, 0.5] }).observe(mapa);
    };
    setTimeout(listo); // en una tarea aparte, para no juntar la lectura de los datos con el primer dibujo
  };

  fetch(raiz.dataset.datos)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(montar)
    .catch((e) => console.warn("Mapa de sismos sin cargar:", e.message));
})();
