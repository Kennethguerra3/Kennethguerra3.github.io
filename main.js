// Tema claro u oscuro. Sin elección guardada sigue al sistema; head.html aplica lo guardado antes de pintar.
(() => {
  const boton = document.querySelector(".js-tema");
  const meta = document.querySelector('meta[name="color-scheme"]');
  const barra = document.querySelectorAll('meta[name="theme-color"]');
  if (!boton || !meta) return;
  const colores = [...barra].map((m) => m.content);
  const oscuro = matchMedia("(prefers-color-scheme: dark)");
  const sistema = () => (oscuro.matches ? "dark" : "light");

  // Escribir el mismo valor también obliga a recalcular los estilos de toda la página: solo se escribe si cambia
  const poner = (m, valor) => { if (m.content !== valor) m.content = valor; };
  const aplicar = (tema) => {
    poner(meta, tema ?? "light dark");
    // Color de la barra del navegador en celular: [claro, oscuro]
    barra.forEach((m, i) => poner(m, tema ? colores[tema === "dark" ? 1 : 0] : colores[i]));
  };
  const guardado = () => { try { return localStorage.getItem("tema"); } catch { return null; } };

  boton.addEventListener("click", () => {
    const visto = meta.content === "light dark" ? sistema() : meta.content;
    const nuevo = visto === "dark" ? "light" : "dark";
    // Si coincide con el sistema, se borra la elección y vuelve a seguirlo
    const elegido = nuevo === sistema() ? null : nuevo;
    try { elegido ? localStorage.setItem("tema", elegido) : localStorage.removeItem("tema"); } catch {}
    aplicar(elegido);
  });
  addEventListener("storage", (e) => { if (e.key === "tema" || e.key === null) aplicar(guardado()); });
  aplicar(meta.content === "light dark" ? null : meta.content);
  boton.hidden = false;
})();

// ---------- Medición ----------
// Los eventos van a Plausible solo si _config.yml tiene su script; la lista está en docs/medicion.md.
// Un enlace o botón se mide con data-evento; sus otros data- son los detalles. Un botón ya activo (pausar) no cuenta.
const medir = (evento, props) => window.plausible?.(evento, { props });
document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-evento]");
  if (!el || el.getAttribute("aria-pressed") === "true") return;
  const { evento, ...props } = el.dataset;
  medir(evento, props);
}, true);

// ---------- Menú ----------
// Celular: abierto, el foco da la vuelta entre el botón y los enlaces, y el resto de la página no responde. Esc o un toque afuera lo cierran.
(() => {
  const menu = document.querySelector(".cab__menu"), boton = document.querySelector(".cab__abrir"), cab = document.querySelector(".cab");
  if (!menu?.hidePopover) return;
  const enlaces = [...menu.querySelectorAll("a")];
  const resto = document.querySelectorAll("main, footer, .wsp, .barra, .arriba");
  const abierto = () => menu.matches(":popover-open");
  const cerrar = () => { if (abierto()) menu.hidePopover(); };
  menu.addEventListener("beforetoggle", (e) => {
    const abre = e.newState === "open";
    if (abre) menu.style.setProperty("--bajo", `${cab.getBoundingClientRect().bottom}px`);
    resto.forEach((el) => { el.inert = abre; });
  });
  menu.addEventListener("toggle", (e) => { if (e.newState === "open") enlaces[0].focus(); });
  cab.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || !abierto()) return;
    const vuelta = [boton, ...enlaces], i = vuelta.indexOf(document.activeElement), n = vuelta.length;
    e.preventDefault();
    vuelta[(Math.max(i, 0) + (e.shiftKey ? n - 1 : 1)) % n].focus();
  });
  enlaces.forEach((a) => a.addEventListener("click", cerrar));
  matchMedia("(min-width: 52.5rem)").addEventListener("change", cerrar);
})();

// Sección a la vista: la que cruza el 45 % de la ventana se marca en el menú. Un caso y Khipu ya traen la suya marcada.
(() => {
  if (!("IntersectionObserver" in window) || document.querySelector(".cab__menu [aria-current]")) return;
  const enlaces = new Map([...document.querySelectorAll(".cab__menu a")].filter((a) => a.pathname === location.pathname).map((a) => [a.hash.slice(1), a]));
  let actual;
  const marcar = (a) => {
    if (a === actual) return;
    actual?.removeAttribute("aria-current");
    a?.setAttribute("aria-current", "true");
    actual = a;
  };
  let aLaVista;
  const ojo = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) {
      if (isIntersecting) aLaVista = target;
      else if (aLaVista === target) aLaVista = undefined;
    }
    marcar(aLaVista && enlaces.get(aLaVista.dataset.menu ?? aLaVista.id));
  }, { rootMargin: "-45% 0px -55% 0px" });
  document.querySelectorAll("main > section").forEach((s) => ojo.observe(s));
})();

// Botones fijos: "Agendar" sale al pasar la portada y se va al llegar al cierre, que ya tiene el suyo;
// "Volver arriba" sale desde la mitad del recorrido.
(() => {
  const barra = document.querySelector(".js-barra"), arriba = document.querySelector(".js-arriba"), mitad = document.querySelector(".js-mitad");
  const portada = document.querySelector(".portada, .ficha > header, .khipu"), cierre = document.querySelector("#contacto");
  if (!("IntersectionObserver" in window) || !barra) return;
  let paso = false, fin = false;
  const ver = () => barra.classList.toggle("se-ve", paso && !fin);
  const pasada = (e) => !e.isIntersecting && e.boundingClientRect.top < 0;
  if (portada && cierre) {
    new IntersectionObserver((es) => { paso = pasada(es.at(-1)); ver(); }).observe(portada);
    new IntersectionObserver((es) => { fin = es.at(-1).isIntersecting || pasada(es.at(-1)); ver(); }).observe(cierre);
  }
  new IntersectionObserver((es) => arriba.classList.toggle("se-ve", es.at(-1).isIntersecting), { rootMargin: "-50% 0px -50% 0px" }).observe(mitad);
})();

// ---------- Formulario "Cuéntame tu reto" ----------
// Con clave de Web3Forms envía sin salir de la página. Sin clave, o si el envío falla, lo escrito se puede mandar por WhatsApp.
(() => {
  const form = document.querySelector(".js-reto");
  if (!form) return;
  const { servicio, access_key: clave } = form.elements;
  const boton = form.querySelector("[type=submit]"), estado = form.querySelector(".js-reto-estado");
  const campos = [...form.querySelectorAll("[data-error]")];
  const rotulo = boton.textContent;

  // El error que se ve y el que se lee en voz alta aparecen a la vez, cuando la persona ya pasó por el campo
  const ayudas = new Map(campos.map((c) => [c, c.getAttribute("aria-describedby")]));
  const revisar = (c) => {
    const mal = c.matches(":user-invalid");
    c.setAttribute("aria-invalid", String(mal));
    const ids = [ayudas.get(c), mal && c.dataset.error].filter(Boolean).join(" ");
    ids ? c.setAttribute("aria-describedby", ids) : c.removeAttribute("aria-describedby");
  };
  campos.forEach((c) => {
    revisar(c);
    for (const tipo of ["input", "change", "blur"]) c.addEventListener(tipo, () => revisar(c));
  });
  // Al enviar con errores: en vez del globo del navegador, el foco va al primer campo por corregir
  form.addEventListener("invalid", (e) => {
    e.preventDefault();
    if (e.target !== campos.find((c) => !c.validity.valid)) return;
    e.target.focus();
    requestAnimationFrame(() => campos.forEach(revisar));
  }, true);

  // "Quiero esto" y los enlaces con ?servicio= llegan con la opción ya elegida
  const elegir = (id) => { if (id && [...servicio.options].some((o) => o.value === id)) { servicio.value = id; revisar(servicio); } };
  elegir(new URLSearchParams(location.search).get("servicio"));
  document.querySelectorAll(".js-quiero").forEach((a) => a.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    listo(false);
    elegir(a.dataset.servicio);
    history.pushState(null, "", a.href);
    form.scrollIntoView();
    form.querySelector("#reto-titulo").focus({ preventScroll: true });
  }));

  form.addEventListener("input", () => medir("form_start", {}), { once: true });

  const crear = (tag, texto, extra = {}) => Object.assign(document.createElement(tag), { textContent: texto }, extra);
  const listo = (si) => { form.classList.toggle("reto--listo", si); if (!si) estado.replaceChildren(); };
  const porWhatsapp = (d) => {
    const filas = [["Empresa", d.empresa], ["Cargo", d.cargo], ["Necesito", d.servicio], ["Contacto", d.contacto]];
    const texto = [`Hola, Kenneth. Soy ${d.nombre}.`, ...filas.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`), "", d.mensaje].join("\n");
    return `https://wa.me/${form.dataset.whatsapp}?text=${encodeURIComponent(texto)}`;
  };

  let enviando = false;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const datos = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, v.trim()]));
    if (enviando || datos.botcheck) return;
    const id = datos.servicio;
    datos.servicio = servicio.selectedOptions[0].textContent;
    listo(false);

    if (!clave) {
      medir("form_submit", { servicio: id, medio: "whatsapp" });
      const url = porWhatsapp(datos), ventana = window.open(url, "_blank");
      if (ventana) ventana.opener = null; else location.href = url;
      estado.replaceChildren(crear("p", "Abrí WhatsApp con tu mensaje. Falta que lo envíes desde ahí."));
      return;
    }

    enviando = true;
    boton.setAttribute("aria-disabled", "true");
    boton.textContent = "Enviando…";
    try {
      // Con un correo como contacto, responder el aviso le escribe directo a la persona
      const cuerpo = { ...datos, ...(datos.contacto.includes("@") && { email: datos.contacto }) };
      const r = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(cuerpo),
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok || !(await r.json()).success) throw new Error(r.status);
      medir("form_submit", { servicio: id, medio: "formulario" });
      const otro = crear("button", "Enviar otro mensaje", { type: "button", className: "btn btn--linea btn--chico" });
      otro.addEventListener("click", () => { listo(false); form.elements.nombre.focus(); });
      const titulo = crear("p", `Recibí tu mensaje, ${datos.nombre}.`, { className: "reto__titular", tabIndex: -1 });
      form.reset();
      campos.forEach(revisar);
      listo(true);
      estado.replaceChildren(titulo, crear("p", `Te respondo a ${datos.contacto}. Si quieres adelantar, agenda los 30 minutos.`), otro);
      titulo.focus();
    } catch {
      const p = crear("p", "No se pudo enviar y tu mensaje sigue aquí. Vuelve a intentarlo");
      if (form.dataset.whatsapp) p.append(" o ", crear("a", "mándalo por WhatsApp", { href: porWhatsapp(datos), target: "_blank", rel: "noopener" }));
      p.append(".");
      p.className = "reto__fallo";
      estado.replaceChildren(p);
    } finally {
      enviando = false;
      boton.removeAttribute("aria-disabled");
      boton.textContent = rotulo;
    }
  });
})();

// ---------- Movimiento automático ----------
// Si la persona pide menos movimiento, nada arranca solo: todo se ve completo y los botones siguen funcionando.
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window);

// Dibuja un gráfico desde cero con las animaciones de .is-repite. También lo usan el mouse y los botones.
const relojes = new WeakMap();
const dibujar = (el) => {
  clearTimeout(relojes.get(el));
  el.classList.remove("is-repite", "en-espera");
  void el.getBoundingClientRect(); // sin esta lectura el navegador no vuelve a empezar la animación
  el.classList.add("is-repite", "ya-visto"); // .ya-visto impide que la entrada de la portada arranque otra vez al terminar
  relojes.set(el, setTimeout(() => el.classList.remove("is-repite"), Number(el.dataset.dura) || 1800));
};

// Gráficos, pasos, línea de tiempo y mapa: cada uno se dibuja solo, una vez, al entrar en pantalla.
// Mientras no llega su turno queda detenido en el primer cuadro (.en-espera), para que no se vea completo y luego salte.
(() => {
  if (quieto) return;
  let primera = true;
  const ojo = new IntersectionObserver((entradas) => {
    for (const { target: el, isIntersecting } of entradas) {
      if (isIntersecting) {
        ojo.unobserve(el);
        // El mapa de la portada ya arrancó con el CSS de la página si estaba a la vista al abrir
        // Si no (celular), se dibuja al entrar, con su contador a la par
        const total = el.closest(".js-comercios")?.querySelector(".js-total");
        if (!(primera && total)) [el, total].forEach((x) => x && dibujar(x));
      } else if (primera) el.classList.add("is-repite", "en-espera");
    }
    primera = false;
  }, { threshold: 0.35 });
  document.querySelectorAll(".js-repite").forEach((el) => ojo.observe(el));
})();

// Los gráficos de servicios y el khipu se dibujan otra vez al pasar el mouse o tocarlos, también con movimiento reducido
document.querySelectorAll(".servicio.js-repite, .khipu__figura").forEach((el) => {
  const otra = () => { if (!el.classList.contains("is-repite")) dibujar(el); };
  el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") otra(); });
  el.addEventListener("click", (e) => { if (e.target.closest("svg")) otra(); });
});

// Cifras: cuentan una sola vez al aparecer. El número final ya está en el HTML y es el que se lee en voz alta.
(() => {
  if (quieto) return;
  const DURACION = 1600;
  const partida = new Map();
  const preparar = (el) => {
    const final = el.textContent;
    const lectura = document.createElement("span");
    lectura.className = "solo-lector";
    lectura.textContent = final;
    el.before(lectura);
    el.setAttribute("aria-hidden", "true");
    const desde = Number(el.dataset.desde ?? 0);
    // Un año no lleva separador de miles
    const escribir = (n) => (el.dataset.desde ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0"));
    partida.set(el, { final, desde, escribir, total: Number(final.replace(/\D/g, "")) });
    el.textContent = escribir(desde);
  };
  const contar = (el) => {
    const { final, desde, escribir, total } = partida.get(el);
    const inicio = performance.now();
    const paso = (ahora) => {
      const p = Math.min(1, Math.max(0, (ahora - inicio) / DURACION));
      el.textContent = p < 1 ? escribir(Math.round(desde + (total - desde) * (1 - (1 - p) ** 4))) : final;
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const ojo = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (!partida.has(e.target)) preparar(e.target);
      if (e.isIntersecting) { ojo.unobserve(e.target); contar(e.target); }
    }
  }, { threshold: 0.6 });
  document.querySelectorAll(".js-cuenta").forEach((el) => ojo.observe(el));
})();

// Mapa de comercios de la portada: nota de cada departamento con mouse, toque o teclado, y botón para repetir la entrada
(() => {
  const raiz = document.querySelector(".js-comercios");
  if (!raiz) return;
  const mapa = raiz.querySelector(".mapa"), svg = mapa.querySelector("svg"), nota = mapa.querySelector(".js-nota");
  const caja = svg.viewBox.baseVal;
  const miles = new Intl.NumberFormat("es-PE", { useGrouping: "always" });
  const formas = [...svg.querySelectorAll(".dep__forma")];
  const deps = [...svg.querySelectorAll(".dep")].map((el, i) => {
    const { nombre, cantidad, x, y } = el.dataset;
    const cuantos = cantidad ? `${miles.format(cantidad).replace(/[,.\s]/g, "\u00a0")} comercios` : nota.dataset.falta ?? "";
    return { partes: [el, formas[i]], nombre, cuantos, x: (x - caja.x) / caja.width, y: (y - caja.y) / caja.height };
  });
  let elegido = -1;
  const ubicar = () => {
    if (elegido < 0) return;
    const { x, y } = deps[elegido], ancho = mapa.clientWidth, w = nota.offsetWidth, h = nota.offsetHeight, aire = 14;
    const px = x * ancho, py = y * mapa.clientHeight;
    nota.style.transform = `translate(${Math.round(Math.min(ancho - w, Math.max(0, px - w / 2)))}px, ${Math.round(py - h - aire < -20 ? py + aire : py - h - aire)}px)`;
  };
  const elegir = (i) => {
    if (i === elegido) return;
    deps[elegido]?.partes.forEach((p) => p.classList.remove("is-elegido"));
    elegido = i;
    svg.classList.toggle("hay-elegido", i >= 0);
    nota.hidden = i < 0;
    if (i < 0) return;
    const { partes, nombre, cuantos } = deps[i];
    partes.forEach((p) => p.classList.add("is-elegido"));
    const [titulo, dato] = nota.children;
    titulo.textContent = nombre;
    dato.textContent = cuantos;
    dato.hidden = !cuantos;
    ubicar();
  };
  const bajo = (e) => formas.indexOf(e.target);
  svg.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") elegir(bajo(e)); });
  svg.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") elegir(-1); });
  svg.addEventListener("click", (e) => elegir(bajo(e)));
  document.addEventListener("pointerdown", (e) => { if (elegido >= 0 && !mapa.contains(e.target)) elegir(-1); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") elegir(-1); });
  addEventListener("resize", ubicar);

  // Con teclado: una sola parada de tabulador; las flechas recorren los departamentos de norte a sur
  const botones = deps.map((d, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.tabIndex = i ? -1 : 0;
    b.style.left = `${d.x * 100}%`;
    b.style.top = `${d.y * 100}%`;
    b.setAttribute("aria-label", [d.nombre, d.cuantos].filter(Boolean).join(": "));
    b.addEventListener("focus", () => elegir(i));
    b.addEventListener("blur", () => elegir(-1));
    return b;
  });
  const puntos = mapa.querySelector(".js-puntos");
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

  const repetir = raiz.querySelector(".js-repetir");
  repetir.hidden = false;
  repetir.addEventListener("click", () => { dibujar(mapa); dibujar(raiz.querySelector(".js-total")); });
})();

// Mapa de sismos del caso Riesgos: su código y sus datos llegan al acercarse, cuando la página ya abrió
(() => {
  const mapa = document.querySelector(".js-mapa-sismos");
  if (!mapa) return;
  let pedido = false;
  const cargar = () => {
    if (pedido) return;
    pedido = true;
    const s = document.createElement("script");
    s.src = mapa.dataset.codigo;
    document.body.append(s);
  };
  const acercarse = () => {
    if (!("IntersectionObserver" in window)) return cargar();
    const ojo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ojo.disconnect(); cargar(); } }, { rootMargin: "300px 0px" });
    ojo.observe(mapa);
  };
  const libre = () => ("requestIdleCallback" in window ? requestIdleCallback(acercarse, { timeout: 2000 }) : setTimeout(acercarse, 300));
  document.readyState === "complete" ? libre() : addEventListener("load", libre, { once: true });
})();

// Mapa 3D de sismos: su código y sus datos se descargan recién al acercarse
document.querySelectorAll(".js-sismos").forEach((seccion) => {
  const cargar = () => {
    const s = document.createElement("script");
    s.src = seccion.dataset.codigo;
    document.body.append(s);
  };
  if (!("IntersectionObserver" in window)) return cargar();
  const ojo = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ojo.disconnect(); cargar(); } }, { rootMargin: "300px 0px" });
  ojo.observe(seccion);
});

// Videos de los casos: arrancan solos con la mitad a la vista y se pausan al salir, salvo que la persona
// pida menos movimiento o ahorro de datos. Si los pausa con su botón, no vuelven a arrancar solos.
(() => {
  const detenidos = quieto || Boolean(navigator.connection?.saveData);
  document.querySelectorAll(".js-video").forEach((video) => {
    const boton = video.parentElement.querySelector(".js-video-toggle");
    let manual = detenidos;
    const rotular = () => {
      boton.classList.toggle("esta-andando", !video.paused);
      boton.setAttribute("aria-label", `${video.paused ? "Reproducir" : "Pausar"} video: ${boton.dataset.titulo}`);
    };
    const andar = () => video.play()?.catch(rotular);
    video.addEventListener("play", rotular);
    video.addEventListener("pause", rotular);
    boton.addEventListener("click", () => {
      manual = !video.paused;
      manual ? video.pause() : andar();
    });
    rotular();
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver((entradas) => {
      const visto = entradas.at(-1).intersectionRatio >= 0.5;
      if (visto && !manual) andar();
      else if (!visto && !video.paused) video.pause();
    }, { threshold: [0, 0.5] }).observe(video);
  });
})();

// Modo cine: el tablero de Power BI ocupa toda la pantalla. Se agranda el marco de esta
// página, no el de Power BI, para dejar fuera sus barras sin recargar el informe.
document.querySelectorAll(".js-cine").forEach((marco) => {
  const abrir = marco.parentElement.querySelector(".js-cine-abrir");
  const salir = marco.querySelector(".js-cine-salir");
  const paginas = marco.parentElement.querySelectorAll(".js-cine-paginas");
  if (!abrir || !salir) return;
  const aviso = marco.parentElement.querySelector(".js-cine-aviso");
  let altura = 0;

  // Hasta que Power BI responde se ve "Cargando el tablero". Si tarda, se muestra igual y se ofrece el enlace directo.
  marco.classList.add("is-cargando");
  const tarde = setTimeout(() => {
    marco.classList.remove("is-cargando");
    if (aviso) aviso.hidden = false;
  }, 15e3);
  marco.querySelector("iframe").addEventListener("load", () => {
    clearTimeout(tarde);
    if (aviso) aviso.hidden = true;
    // Power BI responde antes de dibujar: en ese tramo solo habría un cuadro en blanco.
    setTimeout(() => marco.classList.remove("is-cargando"), 6000);
  }, { once: true });

  const verBarra = (si) => {
    marco.classList.toggle("con-barra", si);
    paginas.forEach((b) => b.setAttribute("aria-pressed", String(si)));
  };

  const mostrar = (activo, fija = false) => {
    if (activo === marco.classList.contains("is-cine")) return;
    marco.classList.toggle("is-cine", activo);
    marco.classList.toggle("is-fija", activo && fija);
    verBarra(false);
    (activo ? salir : abrir).focus({ preventScroll: true });
    // Sin el marco en su sitio la página se acorta: al salir se vuelve a donde estaba.
    if (!activo) window.scrollTo({ top: altura, behavior: "instant" });
  };

  abrir.addEventListener("click", async () => {
    altura = window.scrollY;
    try {
      await marco.requestFullscreen();
    } catch {
      mostrar(true, true);
      return;
    }
    // En Android gira la pantalla; donde no se puede, queda como está.
    try { await screen.orientation.lock("landscape"); } catch {}
  });

  salir.addEventListener("click", () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else mostrar(false);
  });

  paginas.forEach((b) => {
    b.hidden = false;
    b.addEventListener("click", () => {
      verBarra(!marco.classList.contains("con-barra"));
      // Fuera de la pantalla completa la barra sale debajo del tablero: se trae a la vista.
      if (marco.matches(".con-barra:not(.is-cine)") && marco.getBoundingClientRect().bottom > innerHeight) marco.scrollIntoView({ block: "end" });
    });
  });

  document.addEventListener("fullscreenchange", () => mostrar(document.fullscreenElement === marco));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && marco.classList.contains("is-fija")) mostrar(false);
  });

  abrir.hidden = false;
});

// Capturas de un caso: se amplían en la misma página. En celular se abre la imagen, que permite acercar con los dedos.
(() => {
  const visor = document.querySelector(".js-visor");
  if (!visor || !visor.showModal) return;
  const enlaces = [...document.querySelectorAll(".js-ampliar")];
  const img = visor.querySelector("img");
  const titulo = visor.querySelector("#visor-titulo");
  let actual = 0;

  const ver = (i) => {
    actual = (i + enlaces.length) % enlaces.length;
    const enlace = enlaces[actual];
    img.src = enlace.href;
    img.alt = enlace.querySelector("img").alt;
    const nombre = enlace.parentElement.querySelector("strong").textContent.replace(/\.$/, "");
    titulo.textContent = `${nombre} (${actual + 1} de ${enlaces.length})`;
  };

  enlaces.forEach((enlace, i) => enlace.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || matchMedia("(max-width: 640px)").matches) return;
    e.preventDefault();
    ver(i);
    visor.showModal();
  }));
  visor.querySelector(".js-visor-antes").addEventListener("click", () => ver(actual - 1));
  visor.querySelector(".js-visor-despues").addEventListener("click", () => ver(actual + 1));
  visor.querySelector(".js-visor-cerrar").addEventListener("click", () => visor.close());
  visor.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") ver(actual - 1);
    if (e.key === "ArrowRight") ver(actual + 1);
  });
  visor.addEventListener("close", () => enlaces[actual].focus());
})();
