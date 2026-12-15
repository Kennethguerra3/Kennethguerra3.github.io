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
      toggle.textContent = video.paused ? "Reproducir" : "Pausar";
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
  let altura = 0;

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
