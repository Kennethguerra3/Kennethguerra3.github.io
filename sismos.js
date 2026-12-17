// Caso Riesgos del Perú: los sismos del catálogo del tablero, cada uno en su lugar y a su profundidad.
// main.js lo carga cuando la persona se acerca a la sección.
// Los datos viajan en /media/inicio/sismos.bin: cabecera (n.º de sismos, n.º de contornos),
// 10 bytes por sismo (longitud, latitud, profundidad x10, tiempo, magnitud x20, departamento) y los contornos,
// con una marca por lado: 1 si es límite entre departamentos, 0 si es frontera o costa.
(() => {
  const raiz = document.querySelector(".js-sismos");
  if (!raiz) return;
  const lienzo = raiz.querySelector("canvas");
  const control = raiz.querySelector(".js-sismos-anio");
  const boton = raiz.querySelector(".js-sismos-play");
  const barras = raiz.querySelector(".js-sismos-barras");
  const salidaAnio = raiz.querySelector(".js-sismos-rotulo");
  const salidaTexto = raiz.querySelector(".js-sismos-texto");
  const gl = lienzo.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return; // Se queda la imagen fija

  const INICIO = 1960, FIN = 2026, TRAMO = FIN - INICIO + 1, DURACION = 26;
  const [LO0, LO1, LA0, LA1] = [-84, -66, -24, 2];
  const DEPARTAMENTOS = ["", "Amazonas", "Áncash", "Apurímac", "Arequipa", "Ayacucho", "Cajamarca", "Callao", "Cusco", "Huancavelica", "Huánuco", "Ica", "Junín", "La Libertad", "Lambayeque", "Lima", "Loreto", "Madre de Dios", "Moquegua", "Pasco", "Piura", "Puno", "San Martín", "Tacna", "Tumbes", "Ucayali"];
  const CIUDADES = [["Lima", -77.04, -12.05], ["Arequipa", -71.54, -16.4], ["Iquitos", -73.25, -3.75], ["Piura", -80.63, -5.19]];
  const menosMovimiento = document.documentElement.dataset.mov === "no";
  const entero = new Intl.NumberFormat("es-PE", { useGrouping: "always" });
  const miles = (n) => entero.format(n).replace(/[,.]/g, " ");
  const decimal = (n) => n.toFixed(1).replace(".", ",");

  // Kilómetros a unidades de escena: el suelo está en z = 0 y la profundidad baja
  const COS = Math.cos((10 * Math.PI) / 180);
  const enX = (lon) => (lon + 75.2) * 0.111 * COS;
  const enY = (lat) => (lat + 9.6) * 0.111;

  const PROYECTA = `
    uniform mat4 uM; uniform vec2 uDesvio;
    vec4 lugar(vec3 p) { vec4 q = uM * vec4(p, 1.0); q.xy += uDesvio * q.w; return q; }`;
  const VS_SISMO = `
    attribute vec4 aDato; attribute float aMag;
    uniform float uT, uVivo, uPx; varying vec3 vColor; varying float vAlfa, vGrande;
    ${PROYECTA}
    void main() {
      float lon = mix(${LO0}.0, ${LO1}.0, aDato.x), lat = mix(${LA0}.0, ${LA1}.0, aDato.y);
      float km = aDato.z * 6553.5, edad = uT - aDato.w * ${TRAMO}.0, mag = aMag * 12.75;
      gl_Position = lugar(vec3((lon + 75.2) * 0.111 * ${COS.toFixed(6)}, (lat + 9.6) * 0.111, -km * 0.001));
      float golpe = uVivo * exp(-max(edad, 0.0) * 1.6);
      vGrande = step(6.99, mag);
      gl_PointSize = edad < 0.0 ? 0.0 : clamp(uPx * 1.15 * pow(1.62, mag - 3.0) * (1.0 + 1.5 * golpe) / gl_Position.w, 1.2, 90.0);
      float f = clamp(km / 620.0, 0.0, 1.0);
      vec3 cerca = vec3(0.80, 0.97, 0.98), medio = vec3(0.23, 0.74, 0.84), hondo = vec3(0.35, 0.33, 0.80);
      vColor = f < 0.3 ? mix(cerca, medio, f / 0.3) : mix(medio, hondo, (f - 0.3) / 0.7);
      vColor = mix(vColor, vec3(1.0, 0.61, 0.27), vGrande);
      vAlfa = mix(0.3, 0.85, vGrande) + golpe * 0.5;
      if (edad < 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    }`;
  const FS_SISMO = `
    precision mediump float; varying vec3 vColor; varying float vAlfa, vGrande;
    void main() {
      float r = length(gl_PointCoord - 0.5) * 2.0;
      float disco = 1.0 - smoothstep(0.78, 1.0, r);
      float aro = smoothstep(0.62, 0.74, r) * disco;
      gl_FragColor = vec4(vColor, vAlfa * mix(disco, 0.28 * disco + aro, vGrande));
    }`;
  const VS_MAPA = `
    attribute vec2 aP; varying vec2 vUv; uniform vec4 uCaja; ${PROYECTA}
    void main() { vUv = (aP - uCaja.xy) / (uCaja.zw - uCaja.xy); gl_Position = lugar(vec3(aP, 0.0)); }`;
  const FS_MAPA = `
    precision mediump float; varying vec2 vUv; uniform sampler2D uTex; uniform vec4 uColor; uniform float uUsaTex;
    void main() { gl_FragColor = uUsaTex > 0.5 ? vec4(uColor.rgb, uColor.a * texture2D(uTex, vUv).a) : uColor; }`;

  const programa = (vs, fs) => {
    const p = gl.createProgram();
    for (const [tipo, fuente] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(tipo);
      gl.shaderSource(s, fuente);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "WebGL");
    const u = {};
    for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u, a: (n) => gl.getAttribLocation(p, n) };
  };
  const memoria = (datos) => {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
    return b;
  };

  // Cámara: gira alrededor del centro del país, desde el Pacífico
  const camara = { giro: -0.34, alto: 0.8 };
  const matriz = (aspecto, distancia) => {
    const f = 1 / Math.tan(0.28), [n, l] = [0.1, 20];
    const [cg, sg, ca, sa] = [Math.cos(camara.giro), Math.sin(camara.giro), Math.cos(camara.alto), Math.sin(camara.alto)];
    // Ejes de la cámara: derecha, arriba y atrás
    const d = [cg, sg, 0], a = [-sg * sa, cg * sa, ca], z = [sg * ca, -cg * ca, sa];
    const ojo = [z[0] * distancia, z[1] * distancia, z[2] * distancia - 0.22];
    const t = (e) => -(e[0] * ojo[0] + e[1] * ojo[1] + e[2] * ojo[2]);
    const [k, q] = [(l + n) / (n - l), (2 * l * n) / (n - l)];
    const m = new Float32Array(16);
    for (let i = 0; i < 3; i++) {
      m[i * 4] = (d[i] * f) / aspecto;
      m[i * 4 + 1] = a[i] * f;
      m[i * 4 + 2] = z[i] * k;
      m[i * 4 + 3] = -z[i];
    }
    m[12] = (t(d) * f) / aspecto; m[13] = t(a) * f; m[14] = t(z) * k + q; m[15] = -t(z);
    return m;
  };

  const montar = (datos) => {
    const [nSismos, nAnillos] = new Uint32Array(datos, 0, 2);
    const vista = new DataView(datos);
    const largos = new Uint16Array(datos, 8 + nSismos * 10, nAnillos);
    const nPuntos = largos.reduce((a, b) => a + b, 0);
    const puntos = new Uint16Array(datos, 8 + nSismos * 10 + nAnillos * 2, nPuntos * 2);
    const interno = new Uint8Array(datos, 8 + nSismos * 10 + nAnillos * 2 + nPuntos * 4);

    // Resumen por año para las barras y los rótulos
    const anios = Array.from({ length: TRAMO }, () => ({ total: 0, mayor: 0, donde: 0 }));
    for (let i = 0; i < nSismos; i++) {
      const o = 8 + i * 10;
      const a = anios[Math.min(TRAMO - 1, Math.floor((vista.getUint16(o + 6, true) / 65535) * TRAMO))];
      a.total++;
      const m = vista.getUint8(o + 8) / 20;
      if (m > a.mayor) { a.mayor = m; a.donde = vista.getUint8(o + 9); }
    }
    let suma = 0;
    for (const a of anios) a.suma = suma += a.total;
    const lugar = (d) => {
      const nombre = DEPARTAMENTOS[d & 127];
      if (!nombre) return "fuera del territorio";
      return d & 128 ? `frente a ${nombre}` : nombre;
    };

    // Contornos: el relleno va a una textura y cada lado a su grupo de líneas
    const contorno = [[], []];
    const tela = document.createElement("canvas");
    tela.width = tela.height = 1024;
    const ctx = tela.getContext("2d");
    const caja = [enX(LO0), enY(LA0), enX(LO1), enY(LA1)];
    ctx.beginPath();
    for (let r = 0, k = 0; r < nAnillos; r++) {
      for (let j = 0; j < largos[r]; j++, k++) {
        const [x, y] = [puntos[k * 2], puntos[k * 2 + 1]];
        ctx[j ? "lineTo" : "moveTo"]((x / 65535) * 1024, (y / 65535) * 1024);
        if (j) {
          const [px, py] = [puntos[k * 2 - 2], puntos[k * 2 - 1]];
          for (const [u, v] of [[px, py], [x, y]]) contorno[interno[k]].push(enX(LO0 + (u / 65535) * (LO1 - LO0)), enY(LA0 + (v / 65535) * (LA1 - LA0)));
        }
      }
    }
    ctx.fill("evenodd");
    const [borde, internos] = contorno;

    const sismo = programa(VS_SISMO, FS_SISMO), mapa = programa(VS_MAPA, FS_MAPA);
    const bSismos = memoria(new Uint8Array(datos, 8, nSismos * 10));
    const [x0, y0, x1, y1] = caja;
    const bSuelo = memoria(new Float32Array([x0, y0, x1, y0, x0, y1, x1, y1]));
    const bInternos = memoria(new Float32Array(internos)), bBorde = memoria(new Float32Array(borde));
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tela);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const rotulos = CIUDADES.map(([nombre, lon, lat]) => {
      const s = document.createElement("span");
      s.className = "sismos__ciudad";
      s.textContent = nombre;
      lienzo.after(s);
      return { s, x: enX(lon), y: enY(lat) };
    });

    const escala = Math.max(...anios.map((a) => a.total));
    barras.replaceChildren(...anios.map((a) => {
      const i = document.createElement("i");
      i.style.setProperty("--h", Math.max(0.03, a.total / escala));
      return i;
    }));

    // Estado: tiempo en años desde 1960. Completo = todo el catálogo, sin destellos
    let tiempo = TRAMO, vivo = 0, andando = false, antes = 0, pedido = 0, inercia = 0, visible = true, dibujado = -1;

    const rotular = () => {
      const i = Math.min(TRAMO - 1, Math.max(0, Math.ceil(tiempo) - 1));
      const completo = !vivo;
      const a = anios[i];
      if (i + (completo ? 1000 : 0) === dibujado) return;
      dibujado = i + (completo ? 1000 : 0);
      salidaAnio.textContent = completo ? `${INICIO} a ${FIN}` : String(INICIO + i);
      const mayor = completo ? anios.reduce((x, y) => (y.mayor > x.mayor ? y : x)) : a;
      const total = completo ? `${miles(nSismos)} sismos` : `${miles(a.total)} sismos en el año`;
      salidaTexto.textContent = `${total}. El mayor: magnitud ${decimal(mayor.mayor)}, ${lugar(mayor.donde)}${completo ? `, ${INICIO + anios.indexOf(mayor)}` : ""}.`;
      control.value = INICIO + i;
      control.style.setProperty("--avance", `${(i / (TRAMO - 1)) * 100}%`);
      control.setAttribute("aria-valuetext", `${salidaAnio.textContent}: ${salidaTexto.textContent}`);
      [...barras.children].forEach((b, j) => b.classList.toggle("es-futura", j > i));
    };

    const dibujar = () => {
      const densidad = Math.min(devicePixelRatio || 1, 2);
      const [an, al] = [lienzo.clientWidth, lienzo.clientHeight];
      if (!an || !al) return;
      if (lienzo.width !== Math.round(an * densidad) || lienzo.height !== Math.round(al * densidad)) {
        lienzo.width = Math.round(an * densidad);
        lienzo.height = Math.round(al * densidad);
      }
      gl.viewport(0, 0, lienzo.width, lienzo.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const ancho = an / al;
      const m = matriz(ancho, Math.max(3.45, 3.9 / ancho));
      const desvio = [0, 0.1];
      const comun = ({ u }) => { gl.uniformMatrix4fv(u.uM, false, m); gl.uniform2fv(u.uDesvio, desvio); };

      gl.useProgram(sismo.p);
      comun(sismo);
      gl.uniform1f(sismo.u.uT, tiempo);
      gl.uniform1f(sismo.u.uVivo, vivo);
      gl.uniform1f(sismo.u.uPx, (al / 640) * densidad * 5.2);
      gl.bindBuffer(gl.ARRAY_BUFFER, bSismos);
      const [d, g] = [sismo.a("aDato"), sismo.a("aMag")];
      gl.enableVertexAttribArray(d); gl.vertexAttribPointer(d, 4, gl.UNSIGNED_SHORT, true, 10, 0);
      gl.enableVertexAttribArray(g); gl.vertexAttribPointer(g, 1, gl.UNSIGNED_BYTE, true, 10, 8);
      gl.drawArrays(gl.POINTS, 0, nSismos);
      gl.disableVertexAttribArray(d); gl.disableVertexAttribArray(g);

      gl.useProgram(mapa.p);
      comun(mapa);
      gl.uniform4fv(mapa.u.uCaja, caja);
      const p = mapa.a("aP");
      gl.enableVertexAttribArray(p);
      for (const [b, modo, n, color, tex] of [
        [bSuelo, gl.TRIANGLE_STRIP, 4, [0.45, 0.40, 0.80, 0.30], 1],
        [bInternos, gl.LINES, internos.length / 2, [0.80, 0.78, 0.96, 0.22], 0],
        [bBorde, gl.LINES, borde.length / 2, [0.92, 0.91, 1, 0.75], 0],
      ]) {
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
        gl.uniform4fv(mapa.u.uColor, color);
        gl.uniform1f(mapa.u.uUsaTex, tex);
        gl.drawArrays(modo, 0, n);
      }
      gl.disableVertexAttribArray(p);

      for (const { s, x, y } of rotulos) {
        const w = m[3] * x + m[7] * y + m[15];
        const cx = (m[0] * x + m[4] * y + m[12]) / w + desvio[0], cy = (m[1] * x + m[5] * y + m[13]) / w + desvio[1];
        s.style.transform = `translate(${((cx + 1) / 2) * an}px, ${((1 - cy) / 2) * al}px)`;
      }
    };

    const cuadro = (ahora) => {
      pedido = 0;
      const paso = Math.min(0.05, (ahora - antes) / 1000);
      antes = ahora;
      if (andando) {
        tiempo += (paso * TRAMO) / DURACION;
        camara.giro += paso * 0.018;
        if (tiempo >= TRAMO + 1.5) { tiempo = TRAMO; vivo = 0; pausar(); }
      }
      if (Math.abs(inercia) > 0.0004) { camara.giro += inercia; inercia *= 0.93; } else inercia = 0;
      rotular();
      dibujar();
      if (andando || inercia) pedir();
    };
    const pedir = () => { if (!pedido && visible) pedido = requestAnimationFrame(cuadro); };
    const refrescar = () => { if (!pedido) antes = performance.now(); pedir(); };

    function pausar() { andando = false; boton.textContent = "Reproducir"; }
    const reproducir = () => {
      if (!vivo || tiempo >= TRAMO) tiempo = 0;
      vivo = 1;
      andando = true;
      boton.textContent = "Pausar";
      refrescar();
    };
    boton.addEventListener("click", () => (andando ? (pausar(), refrescar()) : reproducir()));
    control.addEventListener("input", () => {
      pausar();
      const ultimo = +control.value === FIN;
      tiempo = +control.value - INICIO + 1;
      vivo = ultimo ? 0 : 1;
      refrescar();
    });

    // Girar arrastrando; en celular el dedo en vertical sigue bajando la página
    let toque = null;
    lienzo.addEventListener("pointerdown", (e) => {
      if (toque || e.button) return;
      toque = { id: e.pointerId, x: e.clientX, y: e.clientY };
      inercia = 0;
      lienzo.setPointerCapture(e.pointerId);
    });
    lienzo.addEventListener("pointermove", (e) => {
      if (!toque || e.pointerId !== toque.id) return;
      const dx = (e.clientX - toque.x) * 0.005;
      camara.giro -= dx;
      inercia = menosMovimiento ? 0 : -dx;
      if (e.pointerType === "mouse") camara.alto = Math.min(1.35, Math.max(0.12, camara.alto + (e.clientY - toque.y) * 0.004));
      toque.x = e.clientX; toque.y = e.clientY;
      refrescar();
    });
    // Con teclado: izquierda y derecha giran; arriba y abajo cambian la altura de la cámara
    lienzo.addEventListener("keydown", (e) => {
      const giro = { ArrowLeft: 0.12, ArrowRight: -0.12 }[e.key], alto = { ArrowUp: 0.08, ArrowDown: -0.08 }[e.key];
      if (!giro && !alto) return;
      e.preventDefault();
      inercia = 0;
      camara.giro += giro ?? 0;
      camara.alto = Math.min(1.35, Math.max(0.12, camara.alto + (alto ?? 0)));
      refrescar();
    });
    const soltar = (e) => { if (toque && e.pointerId === toque.id) { toque = null; refrescar(); } };
    lienzo.addEventListener("pointerup", soltar);
    lienzo.addEventListener("pointercancel", soltar);

    new ResizeObserver(refrescar).observe(lienzo);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) refrescar(); }).observe(lienzo);
    lienzo.addEventListener("webglcontextlost", () => raiz.classList.remove("is-lista"));

    raiz.classList.add("is-lista");
    if (menosMovimiento) refrescar(); else reproducir();
    document.addEventListener("movimiento", ({ detail: { activar } }) => { if (!activar && andando) { pausar(); refrescar(); } });
  };

  fetch(raiz.dataset.sismos)
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then(montar)
    .catch((e) => console.warn("Mapa de sismos sin cargar:", e.message));
})();
