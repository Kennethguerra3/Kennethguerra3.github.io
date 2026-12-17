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

// Botones fijos: "Agendar" sale al pasar la portada y se va al llegar al cierre, que ya tiene el suyo. En Khipu no sale;
// "Volver arriba" sale desde la mitad del recorrido.
(() => {
  const barra = document.querySelector(".js-barra"), arriba = document.querySelector(".js-arriba"), mitad = document.querySelector(".js-mitad");
  const portada = document.querySelector(".portada, .ficha"), cierre = document.querySelector("#contacto");
  if (!("IntersectionObserver" in window) || !barra) return;
  let paso = false, fin = false, enEstrella = false;
  const ver = () => { barra.classList.toggle("se-ve", paso && !fin && !enEstrella); arriba.classList.toggle("en-cierre", fin); };
  const pasada = (e) => !e.isIntersecting && e.boundingClientRect.top < 0;
  if (portada && cierre) {
    new IntersectionObserver((es) => { paso = pasada(es.at(-1)); ver(); }).observe(portada);
    new IntersectionObserver((es) => { fin = es.at(-1).isIntersecting || pasada(es.at(-1)); ver(); }).observe(cierre);
  }
  // La secuencia ocupa toda la ventana y termina con su propio botón de agendar
  const estrella = document.querySelector(".js-estrella");
  if (estrella) new IntersectionObserver((es) => { enEstrella = es.at(-1).isIntersecting; ver(); }, { rootMargin: "-45% 0px -45% 0px" }).observe(estrella);
  new IntersectionObserver((es) => arriba.classList.toggle("se-ve", es.at(-1).isIntersecting), { rootMargin: "-50% 0px -50% 0px" }).observe(mitad);
})();

// ---------- Movimiento automático ----------
// Las animaciones están activas para todos. Quien no las quiera las pausa con un botón (.js-movimiento, en el pie y en la
// secuencia de la hoja al tablero); la elección se recuerda y head.html la aplica antes de pintar. Pausadas, todo se ve completo.
// La secuencia tiene su propio estado (data-sec): si el sistema pide menos movimiento, empieza en cuatro cuadros fijos.
const quieto = () => document.documentElement.dataset.mov === "no" || !("IntersectionObserver" in window);
(() => {
  const botones = document.querySelectorAll(".js-movimiento");
  const raiz = document.documentElement.dataset;
  const parado = (b) => (b.closest(".js-estrella") ? raiz.sec === "no" : quieto());
  const rotular = () => botones.forEach((b) => { b.textContent = parado(b) ? b.dataset.activar : b.dataset.pausar; });
  botones.forEach((b) => {
    b.hidden = false;
    b.addEventListener("click", () => {
      const activar = parado(b), antes = b.getBoundingClientRect().top;
      raiz.mov = raiz.sec = activar ? "si" : "no";
      try { localStorage.setItem("animaciones", raiz.mov); } catch {}
      if (!activar) document.querySelectorAll(".is-repite").forEach((el) => { el.classList.remove("is-repite", "en-espera"); el.classList.add("ya-visto"); });
      rotular();
      // La página cambia de alto: el botón usado sigue en su sitio, y el de la secuencia lleva a su comienzo y la reproduce (inicio.js)
      const seccion = b.closest(".js-estrella");
      document.dispatchEvent(new CustomEvent("movimiento", { detail: { activar, reproducir: activar && Boolean(seccion) } }));
      if (seccion) seccion.scrollIntoView({ behavior: "instant" });
      else scrollBy({ top: b.getBoundingClientRect().top - antes, behavior: "instant" });
      b.focus({ preventScroll: true });
    });
  });
  // Si el sistema cambia con la página abierta, la secuencia lo sigue mientras no haya una elección guardada
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", (e) => {
    try { if (localStorage.getItem("animaciones")) return; } catch {}
    raiz.sec = e.matches ? "no" : "si";
    rotular();
    document.dispatchEvent(new CustomEvent("movimiento", { detail: { activar: !e.matches } }));
  });
  rotular();
})();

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
  if (!("IntersectionObserver" in window)) return;
  let primera = true;
  const ojo = new IntersectionObserver((entradas) => {
    for (const { target: el, isIntersecting } of entradas) {
      if (isIntersecting) {
        ojo.unobserve(el);
        if (quieto()) continue;
        // El mapa de la portada ya arrancó con el CSS de la página si estaba a la vista al abrir
        // Si no (celular), se dibuja al entrar, con su contador a la par
        const total = el.closest(".js-comercios")?.querySelector(".js-total");
        if (!(primera && total)) [el, total].forEach((x) => x && dibujar(x));
      } else if (primera && !quieto()) el.classList.add("is-repite", "en-espera");
    }
    primera = false;
  }, { threshold: 0.35 });
  document.querySelectorAll(".js-repite").forEach((el) => ojo.observe(el));
})();

// Los gráficos de servicios y el khipu se dibujan otra vez al pasar el mouse o tocarlos, también con las animaciones pausadas
document.querySelectorAll(".servicio.js-repite, .khipu__figura").forEach((el) => {
  const otra = () => { if (!el.classList.contains("is-repite")) dibujar(el); };
  el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") otra(); });
  el.addEventListener("click", (e) => { if (e.target.closest("svg")) otra(); });
});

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

// Videos de los casos: arrancan solos con la mitad a la vista y se pausan al salir, salvo con las
// animaciones pausadas o con ahorro de datos. Si los pausa con su botón, no vuelven a arrancar solos.
// Esperan a que la página termine de cargar: descifrar el video a la vez traba un celular lento. Con el botón arrancan al instante.
(() => {
  const cargada = new Promise((sigue) => {
    const luego = () => setTimeout(sigue, 1200);
    if (document.readyState === "complete") luego(); else addEventListener("load", luego, { once: true });
  });
  const ahorro = Boolean(navigator.connection?.saveData);
  document.querySelectorAll(".js-video").forEach((video) => {
    const boton = video.parentElement.querySelector(".js-video-toggle");
    let manual = quieto() || ahorro, visto = false;
    const rotular = () => {
      boton.classList.toggle("esta-andando", !video.paused);
      boton.setAttribute("aria-label", `${video.paused ? boton.dataset.reproducir : boton.dataset.pausar}: ${boton.dataset.titulo}`);
    };
    const andar = () => video.play()?.catch(rotular);
    video.addEventListener("play", rotular);
    video.addEventListener("pause", rotular);
    boton.addEventListener("click", () => {
      manual = !video.paused;
      manual ? video.pause() : andar();
    });
    document.addEventListener("movimiento", ({ detail: { activar } }) => {
      manual = !activar || ahorro;
      if (!activar) video.pause();
      else if (visto && !manual) andar();
    });
    rotular();
    if (!("IntersectionObserver" in window)) return;
    new IntersectionObserver((entradas) => {
      visto = entradas.at(-1).intersectionRatio >= 0.5;
      if (visto) cargada.then(() => { if (visto && !manual) andar(); });
      else if (!video.paused) video.pause();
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

  // Power BI se descarga recién cuando alguien abre el tablero. Mientras responde se ve la captura con "Cargando el tablero".
  // Si tarda, se muestra igual y se ofrece el enlace directo.
  const tapa = marco.querySelector(".js-cine-tapa");
  const espera = marco.querySelector(".js-cine-espera");
  let tablero;
  const cargar = () => {
    if (tablero) return;
    tablero = marco.querySelector("template").content.cloneNode(true).firstElementChild;
    const listo = () => { marco.classList.remove("is-cargando"); espera.textContent = ""; };
    const tarde = setTimeout(() => {
      listo();
      if (aviso) aviso.hidden = false;
    }, 15e3);
    tablero.addEventListener("load", () => {
      clearTimeout(tarde);
      if (aviso) aviso.hidden = true;
      // Power BI responde antes de dibujar: en ese tramo solo habría un cuadro en blanco.
      setTimeout(listo, 6000);
    }, { once: true });
    marco.classList.add("is-cargando");
    espera.textContent = "Cargando el tablero";
    espera.after(tablero);
    tapa.hidden = true;
  };

  // carga_sola: el tablero llega al acercarse. Mientras nadie lo toca, un velo deja que la rueda del mouse siga bajando la página
  const velo = marco.querySelector(".js-cine-velo");
  const usar = () => { if (velo) velo.hidden = true; };
  if (velo && "IntersectionObserver" in window) {
    velo.addEventListener("click", () => { usar(); tablero.focus({ preventScroll: true }); });
    const ojo = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      ojo.disconnect();
      if (tablero) return;
      cargar();
      velo.hidden = false;
    }, { rootMargin: "400px 0px" });
    ojo.observe(marco);
  }
  tapa.addEventListener("click", (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    cargar();
    usar();
    tablero.focus({ preventScroll: true });
  });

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
    cargar();
    usar();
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
      cargar();
      usar();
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
