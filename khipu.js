// Página de Khipu: los nudos se atan uno a uno y los números los van contando; además, los ejemplos y la lista de espera.
// Usa quieto() y medir() de main.js, que se carga antes.
(() => {
  // Cada .js-atar tiene cuerdas (.khipu__cuerda) y, en el mismo orden, sus números (.js-cuenta)
  const atados = [...document.querySelectorAll(".js-atar")].map((el) => {
    const cuentas = [...el.querySelectorAll(".js-cuenta")], cuerdas = [...el.querySelectorAll(".khipu__cuerda")];
    return {
      el, cuentas, cuerdas, finales: cuentas.map((c) => c.textContent), espera: Number(el.dataset.espera), paso: Number(el.dataset.paso), vueltas: [],
      nudos: cuerdas.flatMap((c, i) => [...c.querySelectorAll(".nudo")].map((n) => ({ n, i, valor: Number(n.dataset.valor) }))),
    };
  });

  const terminar = (a) => {
    cancelAnimationFrame(a.pedido);
    a.vueltas.forEach((v) => v.cancel());
    a.vueltas = [];
    a.el.classList.remove("esta-vacio");
    a.cuentas.forEach((c, i) => { c.textContent = a.finales[i]; });
  };
  const vaciar = (a) => {
    a.el.classList.add("esta-vacio");
    a.cuentas.forEach((c) => { c.textContent = "0"; });
  };

  const atar = (a, retraso = 0) => {
    terminar(a);
    a.cuentas.forEach((c) => { c.textContent = "0"; });
    const corre = (el, claves, duration, delay, easing) => a.vueltas.push(el.animate(claves, { duration, delay: retraso + delay, easing, fill: "backwards" }));
    a.cuerdas.forEach((c, i) => corre(c, [{ transform: "scaleY(0)" }, { transform: "none" }], 800, i * 160, "cubic-bezier(0.23, 1, 0.32, 1)"));
    // El lazo llega suelto y se aprieta. El número sube cuando el nudo queda firme
    const momentos = a.nudos.map(({ n }, j) => {
      const t = a.espera + j * a.paso;
      corre(n, [{ opacity: 0, transform: "scale(2.1, 2.8)" }, { opacity: 1, transform: "scale(1.7, 2)", offset: 0.4 }, { transform: "scale(0.86, 1.2)", offset: 0.78 }, { opacity: 1, transform: "none" }], 420, t, "cubic-bezier(0.45, 0, 0.55, 1)");
      return retraso + t + 320;
    });
    const sumas = a.cuentas.map(() => 0);
    let inicio, j = 0;
    const contar = (ahora) => {
      inicio ??= ahora;
      for (; j < momentos.length && ahora - inicio >= momentos[j]; j++) {
        const { i, valor } = a.nudos[j];
        a.cuentas[i].textContent = sumas[i] += valor;
      }
      if (j < momentos.length) a.pedido = requestAnimationFrame(contar);
    };
    a.pedido = requestAnimationFrame(contar);
  };

  // "Míralo escribir": el texto completo está en la página desde el inicio; aquí solo se descubre letra por letra
  const escribir = (el) => {
    const texto = el.textContent, visto = document.createElement("span"), falta = document.createElement("span");
    falta.style.opacity = 0;
    falta.textContent = texto;
    el.replaceChildren(visto, falta);
    let inicio;
    const paso = (ahora) => {
      inicio ??= ahora;
      const n = quieto() ? texto.length : Math.floor((ahora - inicio) / 22);
      visto.textContent = texto.slice(0, n);
      falta.textContent = texto.slice(n);
      if (n < texto.length) requestAnimationFrame(paso); else el.textContent = texto;
    };
    requestAnimationFrame(paso);
  };

  if (!quieto()) {
    let primera = true;
    const ojo = new IntersectionObserver((entradas) => {
      let turno = 0;
      for (const { target, isIntersecting } of entradas) {
        const a = atados.find((x) => x.el === target);
        if (isIntersecting) {
          ojo.unobserve(target);
          if (quieto()) { if (a) terminar(a); } else if (a) atar(a, 140 * turno++); else escribir(target);
        } else if (primera && a) vaciar(a);
      }
      primera = false;
    }, { threshold: 0.35 });
    atados.forEach((a) => ojo.observe(a.el));
    document.querySelectorAll(".js-escribe").forEach((el) => ojo.observe(el));
  }
  document.addEventListener("movimiento", ({ detail: { activar } }) => { if (!activar) atados.forEach(terminar); });
  document.querySelectorAll(".js-atar-otra").forEach((b) => {
    b.hidden = false;
    b.addEventListener("click", () => atar(atados.find((a) => a.el.contains(b))));
  });
})();

// Lista de espera. Envía correo, origen y la trampa para robots (empresa_web) como formulario; ver docs/lista-de-espera.md
(() => {
  const forma = document.querySelector(".js-espera-demo");
  if (!forma) return;
  const campo = forma.querySelector("#correo"), boton = forma.querySelector("[type=submit]"), estado = forma.querySelector(".js-estado");
  const aviso = document.getElementById(campo.dataset.error), textoBoton = boton.textContent;
  // El error se muestra y se anuncia recién cuando la persona termina de escribir (:user-invalid)
  const marcar = (anunciar) => {
    const mal = campo.matches(":user-invalid");
    campo.setAttribute("aria-invalid", String(mal));
    mal ? campo.setAttribute("aria-describedby", aviso.id) : campo.removeAttribute("aria-describedby");
    estado.className = "espera__estado js-estado solo-lector";
    estado.textContent = mal && anunciar ? aviso.textContent : "";
  };
  campo.addEventListener("blur", () => { if (campo.value) marcar(true); });
  campo.addEventListener("input", () => marcar(false));
  campo.addEventListener("invalid", (e) => { e.preventDefault(); marcar(false); campo.focus(); });

  forma.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (boton.disabled) return;
    const datos = new URLSearchParams(new FormData(forma));
    boton.disabled = true;
    boton.textContent = forma.dataset.enviando;
    let bien = false;
    try {
      const r = await fetch(forma.action, { method: "POST", body: datos, headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12000) });
      bien = r.ok;
    } catch {}
    boton.disabled = false;
    boton.textContent = textoBoton;
    if (!bien) boton.focus(); // antes del aviso: al salir del campo, marcar() limpia el estado
    estado.className = `espera__estado js-estado ${bien ? "es-listo" : "es-falla"}`;
    estado.textContent = bien ? forma.dataset.listo : forma.dataset.falla;
    if (!bien) return;
    medir("lista_espera", { origen: "khipu" });
    forma.classList.add("ya-enviado");
    estado.tabIndex = -1;
    estado.focus();
  });
})();
