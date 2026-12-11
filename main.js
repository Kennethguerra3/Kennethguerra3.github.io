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
