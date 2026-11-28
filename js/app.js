(() => {
  const P = window.PROYECTO;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const h = (tag, attrs = {}, ...hijos) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of hijos.flat()) if (c != null) el.append(c);
    return el;
  };
  const svg = (markup) => {
    const t = document.createElement("template");
    t.innerHTML = markup.trim();
    return t.content.firstChild;
  };
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Portada ---------- */
  document.title = P.titulo;
  $("[data-titulo]").textContent = P.titulo;
  $("[data-titulo-corto]").textContent = P.titulo;
  $("[data-resumen]").textContent = P.resumen;
  $("[data-asignatura]").textContent = `${P.asignatura} · ${P.fecha}`;
  $("[data-equipo]").textContent = P.equipo.join(" · ");
  $("[data-pie]").textContent = `${P.titulo} · ${P.asignatura} · ${P.fecha}`;
  if (P.provisional) $("[data-aviso]").hidden = false;

  const mapa = $("[data-mapa]");
  const nav = $("[data-nav]");
  P.fases.forEach((f, i) => {
    mapa.append(
      h("li", { class: "mapa__paso", style: `--i:${i}` },
        h("a", { href: `#${f.id}` },
          h("span", { class: "mapa__num", text: i + 1 }),
          h("span", { class: "mapa__nombre", text: f.corto })))
    );
    nav.append(h("a", { href: `#${f.id}`, "data-ir": f.id, title: f.nombre },
      h("span", { class: "barra__num", text: i + 1 }),
      h("span", { class: "barra__nombre", text: f.corto })));
  });

  /* ---------- Fases ---------- */
  const contenedor = $("[data-fases]");
  const widgets = { comparar, hallazgos, diagrama, cronologia, grafica, objetivos };

  P.fases.forEach((f, i) => {
    const sec = h("section", { class: `fase fase--${f.tipo}`, id: f.id, "data-pantalla": true, "aria-labelledby": `t-${f.id}` },
      h("div", { class: "fase__cabeza" },
        h("p", { class: "fase__num" },
          h("span", { class: "fase__n", "aria-label": `Fase ${i + 1}`, text: i + 1 }),
          h("span", { class: "fase__de", text: `de ${P.fases.length}` })),
        h("h2", { class: "fase__titulo", id: `t-${f.id}`, text: f.nombre }),
        h("p", { class: "fase__objetivo", text: f.objetivo })),
      h("div", { class: "fase__cuerpo" }, widgets[f.tipo](f.datos, f)));
    contenedor.append(sec);
  });

  /* ---------- Widgets ---------- */

  function comparar(d) {
    let estado = "antes";
    const lista = (lado) => h("ul", { class: "comparar__lista" },
      d[lado].puntos.map((p, i) => h("li", { style: `--i:${i}` }, p)));
    const panel = h("div", { class: "comparar__panel", "data-lado": "antes", "aria-live": "polite" },
      lista("antes"));
    const botones = ["antes", "despues"].map((lado) =>
      h("button", {
        type: "button", class: "segmento__op", role: "tab",
        "aria-selected": String(lado === estado),
        onclick: () => cambiar(lado),
      }, d[lado].titulo));
    const seg = h("div", { class: "segmento", role: "tablist", "aria-label": "Comparar" },
      h("span", { class: "segmento__pastilla", "aria-hidden": "true" }), botones);
    function cambiar(lado) {
      if (lado === estado) return;
      estado = lado;
      seg.dataset.lado = lado;
      botones.forEach((b, i) => b.setAttribute("aria-selected", String(["antes", "despues"][i] === lado)));
      panel.dataset.lado = lado;
      panel.replaceChildren(lista(lado));
    }
    seg.dataset.lado = estado;
    return h("div", { class: "comparar" }, seg, panel);
  }

  function hallazgos(d) {
    return h("div", { class: "hallazgos" }, d.map((x, i) => {
      const id = `h-${i}-${Math.random().toString(36).slice(2, 6)}`;
      const det = h("div", { class: "hallazgo__det", id, role: "region" },
        h("div", {}, h("p", { text: x.texto })));
      const btn = h("button", {
        type: "button", class: "hallazgo__btn", "aria-expanded": i === 0 ? "true" : "false", "aria-controls": id,
        onclick: () => btn.setAttribute("aria-expanded", btn.getAttribute("aria-expanded") === "true" ? "false" : "true"),
      },
        h("span", { class: "hallazgo__titulo", text: x.titulo }),
        svg(`<svg class="hallazgo__icono" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10M10 5v10"/></svg>`));
      return h("div", { class: "hallazgo" }, btn, det);
    }));
  }

  function diagrama(d) {
    const detalle = h("div", { class: "diagrama__detalle", "aria-live": "polite" });
    const nodos = d.map((n, i) => h("button", {
      type: "button", class: "nodo", "aria-pressed": i === 0 ? "true" : "false", style: `--i:${i}`,
      onclick: () => elegir(i),
    }, h("span", { class: "nodo__num", text: i + 1 }), h("span", { class: "nodo__nombre", text: n.titulo })));
    function elegir(i) {
      nodos.forEach((n, j) => n.setAttribute("aria-pressed", String(i === j)));
      fila.style.setProperty("--activo", i);
      detalle.replaceChildren(
        h("h3", { text: d[i].titulo }),
        h("p", { text: d[i].texto }));
      detalle.classList.remove("entra"); void detalle.offsetWidth; detalle.classList.add("entra");
    }
    const fila = h("div", { class: "diagrama__fila", style: `--n:${d.length}` },
      h("div", { class: "diagrama__linea", "aria-hidden": "true" }, h("span", { class: "diagrama__pulso" })),
      nodos);
    elegir(0);
    return h("div", { class: "diagrama" }, fila, detalle);
  }

  function cronologia(d) {
    const tarjeta = h("div", { class: "crono__tarjeta", "aria-live": "polite" });
    const marcas = d.map((x, i) => h("button", {
      type: "button", class: "crono__marca", style: `--p:${i / (d.length - 1)}`, tabindex: "-1",
    }, h("span", { class: "crono__punto" }), h("span", { class: "crono__etq", text: x.etiqueta })));
    const rango = h("input", {
      type: "range", min: 0, max: d.length - 1, step: 1, value: 0, class: "crono__rango",
      "aria-label": "Avanzar por la cronología",
      oninput: (e) => pintar(+e.target.value),
    });
    let actual = -1;
    function pintar(i) {
      if (i === actual) return;
      const dir = i > actual ? 1 : -1;
      actual = i;
      pista.style.setProperty("--avance", i / (d.length - 1));
      marcas.forEach((m, j) => m.classList.toggle("hecha", j <= i));
      tarjeta.style.setProperty("--dir", dir);
      tarjeta.replaceChildren(
        h("p", { class: "crono__cuando", text: `${d[i].etiqueta} · ${i + 1} de ${d.length}` }),
        h("h3", { text: d[i].titulo }),
        h("p", { text: d[i].texto }));
      tarjeta.classList.remove("entra"); void tarjeta.offsetWidth; tarjeta.classList.add("entra");
    }
    const pista = h("div", { class: "crono__pista" },
      h("div", { class: "crono__riel", "aria-hidden": "true" }, h("span")), marcas, rango);
    // Arrastrar sobre la línea: el punto más cercano al dedo o al ratón.
    const desde = (e) => {
      const r = pista.getBoundingClientRect();
      const i = Math.round(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (d.length - 1));
      rango.value = i; pintar(i);
    };
    pista.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      pista.setPointerCapture(e.pointerId);
      pista.classList.add("arrastrando");
      desde(e);
    });
    pista.addEventListener("pointermove", (e) => { if (pista.hasPointerCapture(e.pointerId)) desde(e); });
    const soltar = () => pista.classList.remove("arrastrando");
    pista.addEventListener("pointerup", soltar);
    pista.addEventListener("pointercancel", soltar);
    pintar(0);
    return h("div", { class: "crono" }, pista, tarjeta,
      h("p", { class: "crono__ayuda", text: "Arrastra la línea o toca una semana." }));
  }

  function grafica(d) {
    let sel = 0;
    const fmt = (v) => v.toLocaleString("es-ES", { maximumFractionDigits: 1 });
    const barra = (cls, etiqueta) => {
      const valor = h("span", { class: "barra-g__valor" });
      const el = h("div", { class: `barra-g ${cls}` },
        h("div", { class: "barra-g__col" }, h("span", { class: "barra-g__relleno" }), valor),
        h("span", { class: "barra-g__etq", text: etiqueta }));
      return { el, valor };
    };
    const a = barra("barra-g--antes", "Antes");
    const b = barra("barra-g--despues", "Después");
    const cambio = h("p", { class: "grafica__cambio", "aria-live": "polite" });
    const tabs = d.metricas.map((m, i) => h("button", {
      type: "button", class: "grafica__tab", role: "tab", "aria-selected": String(i === 0),
      onclick: () => pintar(i),
    }, m.nombre));
    function pintar(i) {
      sel = i;
      const m = d.metricas[i];
      tabs.forEach((t, j) => t.setAttribute("aria-selected", String(i === j)));
      const max = Math.max(m.antes, m.despues) * 1.2;
      a.el.style.setProperty("--h", m.antes / max);
      b.el.style.setProperty("--h", m.despues / max);
      a.valor.textContent = `${fmt(m.antes)} ${m.unidad}`;
      b.valor.textContent = `${fmt(m.despues)} ${m.unidad}`;
      const pct = Math.round(((m.despues - m.antes) / m.antes) * 100);
      cambio.replaceChildren(
        h("strong", { text: `${pct > 0 ? "+" : "−"}${Math.abs(pct)} %` }),
        ` en ${m.nombre.toLowerCase()}`);
    }
    pintar(0);
    return h("div", { class: "grafica" },
      h("div", { class: "grafica__tabs", role: "tablist", "aria-label": "Métrica" }, tabs),
      h("div", { class: "grafica__lienzo" }, a.el, b.el),
      cambio);
  }

  function objetivos(d) {
    const hechos = d.objetivos.filter((o) => o.cumplido).length;
    const check = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path class="tick" d="M7.5 12.5l3 3 6-6.5"/></svg>`;
    const pend = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10.5"/><path d="M8 12h8"/></svg>`;
    return h("div", { class: "objetivos" },
      h("div", { class: "objetivos__col" },
        h("h3", {}, "Objetivos ", h("span", { class: "objetivos__cuenta", text: `${hechos} de ${d.objetivos.length} cumplidos` })),
        h("ul", { class: "objetivos__lista" }, d.objetivos.map((o, i) =>
          h("li", { class: o.cumplido ? "si" : "no", style: `--i:${i}` },
            svg(o.cumplido ? check : pend),
            h("span", { text: o.texto }),
            o.cumplido ? null : h("span", { class: "objetivos__pend", text: "Pendiente" }))))),
      h("div", { class: "objetivos__col" },
        h("h3", { text: "Siguientes pasos" }),
        h("ol", { class: "objetivos__sig" }, d.siguientes.map((s) => h("li", { text: s })))));
  }

  /* ---------- Entrada en pantalla y navegación ---------- */
  const pantallas = $$("[data-pantalla]");
  const enlaces = $$("[data-ir]");
  const contador = $("[data-contador]");
  let indice = 0;

  const vista = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); });
  }, { threshold: 0.25 });
  pantallas.forEach((s) => vista.observe(s));

  const activa = new IntersectionObserver((ents) => {
    ents.forEach((e) => {
      if (!e.isIntersecting) return;
      indice = pantallas.indexOf(e.target);
      enlaces.forEach((a) => a.toggleAttribute("aria-current", a.dataset.ir === e.target.id));
      contador.textContent = indice === 0 ? "Portada" : `Fase ${indice} de ${pantallas.length - 1}`;
    });
  }, { rootMargin: "-45% 0px -54% 0px" });
  pantallas.forEach((s) => activa.observe(s));

  const progreso = $("[data-progreso]");
  const barraEl = $("[data-barra]");
  let pendiente = false;
  addEventListener("scroll", () => {
    if (pendiente) return;
    pendiente = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progreso.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      barraEl.classList.toggle("con-sombra", scrollY > 8);
      pendiente = false;
    });
  }, { passive: true });

  /* ---------- Modo presentación ---------- */
  const botonModo = $("[data-modo]");
  const ir = (i) => {
    indice = Math.max(0, Math.min(pantallas.length - 1, i));
    pantallas[indice].scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" });
  };
  function modo(on) {
    document.body.classList.toggle("presentando", on);
    document.documentElement.classList.toggle("presentando", on);
    botonModo.setAttribute("aria-pressed", String(on));
    $("span", botonModo).textContent = on ? "Salir" : "Presentar";
    contador.hidden = !on;
    if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    ir(indice);
  }
  botonModo.addEventListener("click", () => modo(!document.body.classList.contains("presentando")));
  document.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && document.body.classList.contains("presentando")) modo(false);
  });

  addEventListener("keydown", (e) => {
    const t = e.target;
    if (t.matches("input, textarea, select, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
    const pres = document.body.classList.contains("presentando");
    if (e.key === "p" || e.key === "P") { modo(!pres); e.preventDefault(); return; }
    if (!pres) return;
    if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)) { ir(indice + 1); e.preventDefault(); }
    else if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) { ir(indice - 1); e.preventDefault(); }
    else if (e.key === "Home") { ir(0); e.preventDefault(); }
    else if (e.key === "End") { ir(pantallas.length - 1); e.preventDefault(); }
    else if (e.key === "Escape") modo(false);
  });
})();
