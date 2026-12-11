// Video del caso: se reproduce solo cuando está a la vista, salvo que la persona
// pida menos movimiento o ahorro de datos. El botón lo pausa o lo reanuda.
(() => {
  const video = document.getElementById("demo");
  const toggle = document.querySelector(".screen__toggle");
  if (!video || !toggle) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  let pausedByUser = reduceMotion || saveData;

  const render = () => {
    const playing = !video.paused;
    toggle.textContent = playing ? "Pausar" : "Reproducir";
    toggle.dataset.state = playing ? "playing" : "paused";
  };

  const play = () => {
    const attempt = video.play();
    if (attempt && attempt.catch) attempt.catch(render);
  };

  video.addEventListener("play", render);
  video.addEventListener("pause", render);

  toggle.addEventListener("click", () => {
    if (video.paused) {
      pausedByUser = false;
      play();
    } else {
      pausedByUser = true;
      video.pause();
    }
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && !pausedByUser) play();
        else if (!entry.isIntersecting && !video.paused) video.pause();
      }
    }, { threshold: 0.35 }).observe(video);
  } else if (!pausedByUser) {
    play();
  }

  render();
})();
