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

// Menú del celular: se cierra al elegir una sección
document.querySelectorAll(".cab__menu a").forEach((a) => a.addEventListener("click", () => {
  const menu = a.parentElement;
  if (menu.hidePopover && menu.matches(":popover-open")) menu.hidePopover();
}));

// Correo: se arma aquí para que no quede escrito en el HTML
document.querySelectorAll(".js-correo").forEach((s) => {
  const correo = `${s.dataset.u}@${s.dataset.d}`;
  const a = document.createElement("a");
  a.href = `mailto:${correo}`;
  a.textContent = correo;
  s.replaceChildren(a);
});

// Cifras: cuentan una sola vez al aparecer. El número final ya está en el HTML y es el que se lee en voz alta.
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const DURACION = 1400;
  const contar = (el) => {
    const final = el.textContent;
    const total = Number(final.replace(/\D/g, ""));
    const lectura = document.createElement("span");
    lectura.className = "solo-lector";
    lectura.textContent = final;
    el.before(lectura);
    el.setAttribute("aria-hidden", "true");
    const inicio = performance.now();
    const paso = (ahora) => {
      const p = Math.min(1, (ahora - inicio) / DURACION);
      const n = Math.round(total * (1 - (1 - p) ** 4));
      el.textContent = p < 1 ? String(n).replace(/\B(?=(\d{3})+$)/g, "\u00a0") : final;
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const ojo = new IntersectionObserver((entradas) => {
    for (const e of entradas) if (e.isIntersecting) { ojo.unobserve(e.target); contar(e.target); }
  }, { threshold: 1 });
  document.querySelectorAll(".js-cuenta").forEach((el) => ojo.observe(el));
})();

// Mapa de la portada: su código y sus datos llegan cuando la página ya abrió y el navegador está libre
(() => {
  const mapa = document.querySelector(".js-portada");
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

// Gráficos de servicios y mapa de comercios: se vuelven a dibujar al pasar el mouse o al tocarlos.
// Lo inicia la persona, así que también funciona con movimiento reducido.
document.querySelectorAll(".js-repite").forEach((el) => {
  let fin = 0;
  const repetir = () => {
    if (el.classList.contains("is-repite")) return;
    el.classList.add("is-repite");
    clearTimeout(fin);
    fin = setTimeout(() => el.classList.remove("is-repite"), 1600);
  };
  el.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") repetir(); });
  el.addEventListener("click", (e) => { if (e.target.closest("svg")) repetir(); });
});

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

// Videos de los casos: cada uno se reproduce solo cuando está a la vista, salvo
// que la persona pida menos movimiento o ahorro de datos. Su botón lo pausa o lo reanuda.
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  document.querySelectorAll(".js-video").forEach((video) => {
    const toggle = video.parentElement.querySelector(".js-video-toggle");
    let pausedByUser = reduceMotion || saveData;

    const render = () => {
      if (!toggle) return;
      const accion = video.paused ? "Reproducir" : "Pausar";
      toggle.classList.toggle("esta-andando", !video.paused);
      toggle.querySelector(".js-video-texto").textContent = accion;
      toggle.setAttribute("aria-label", `${accion} video: ${toggle.dataset.titulo}`);
    };

    const play = () => {
      const attempt = video.play();
      if (attempt && attempt.catch) attempt.catch(render);
    };

    video.addEventListener("play", render);
    video.addEventListener("pause", render);

    if (toggle) {
      toggle.addEventListener("click", () => {
        if (video.paused) {
          pausedByUser = false;
          play();
        } else {
          pausedByUser = true;
          video.pause();
        }
      });
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        for (const entry of entries) {
          // Un video dentro de un <details> cerrado no tiene tamaño y no se reproduce.
          if (entry.isIntersecting && !pausedByUser) play();
          else if (!entry.isIntersecting && !video.paused) video.pause();
        }
      }, { threshold: 0.35 }).observe(video);
    } else if (!pausedByUser) {
      play();
    }

    render();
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
  }, 15000);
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
