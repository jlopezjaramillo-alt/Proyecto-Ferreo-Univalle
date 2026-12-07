(() => {
  const { $, $$, h, s, svgDe, num, millones, millonesCorto, billones, ejeMM, pct, mostrarTip, ocultarTip, filaTip, grafico, contar, reducido, rangoPct } = window.U;
  const S = window.SERIES, M = window.MODELO;
  const C = { naranja: "#E0601F", azul: "#3A64A8", verde: "#0A9A86", rojo: "#D2491B", ocre: "#B7860B", violeta: "#8B5CC0", gris: "#7D776B", tinta: "#0F2235" };
  const OP = S.anios.map((a, i) => i).filter((i) => i >= 3); // índices de los años de operación
  const anioIdx = (a) => S.anios.indexOf(a);

  /* =====================================================================
     NAVEGACIÓN, PROGRESO Y MODO PRESENTACIÓN
     ===================================================================== */
  const caps = $$("[data-cap]");
  const nav = $("[data-nav]");
  caps.forEach((c) => nav.append(h("a", { href: "#" + c.id, "data-ir": c.id }, c.dataset.cap)));
  const enlaces = $$("[data-ir]");
  const pagerTxt = $("[data-pager-txt]");
  let actual = 0;
  const dos = (n) => String(n).padStart(2, "0");

  const visto = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visible"); e.target.dispatchEvent(new Event("visible")); }
  }), { threshold: 0.12 });
  caps.forEach((c) => visto.observe(c));
  // también los bloques internos para animar al entrar
  const activo = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    actual = caps.indexOf(e.target);
    enlaces.forEach((a) => a.toggleAttribute("aria-current", a.dataset.ir === e.target.id));
    pagerTxt.textContent = `${dos(actual + 1)} / ${dos(caps.length)}`;
  }), { rootMargin: "-40% 0px -59% 0px" });
  caps.forEach((c) => activo.observe(c));

  const progreso = $("[data-progreso]"), barraEl = $("[data-barra]");
  let pend = false;
  addEventListener("scroll", () => {
    if (pend) return; pend = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progreso.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
      barraEl.classList.toggle("con-sombra", scrollY > 8);
      pend = false;
    });
  }, { passive: true });

  /* Transición: un tren cruza la pantalla y, mientras la tapa, saltamos al capítulo */
  const paso = h("div", { class: "paso", "aria-hidden": "true" });
  const rotulo = h("div", { class: "paso__rotulo" });
  const estela = h("div", { class: "paso__estela" });
  [18, 31, 47, 63, 79, 88].forEach((y, k) => estela.append(h("i", { style: `top:${y}%;width:${[60, 85, 45, 95, 70, 55][k]}%` })));
  const cuerpo = h("div", { class: "paso__cuerpo" }); cuerpo.append(estela);
  const cabeza = h("div", { class: "paso__cabeza" }); cabeza.append(h("span", { class: "paso__vidrio" }));
  const tren = h("div", { class: "paso__tren" }); tren.append(cuerpo, cabeza);
  paso.append(tren, rotulo); document.body.append(paso);
  let enPaso = false;
  function pasarTren(destino, alCubrir) {
    if (reducido || enPaso) { alCubrir(); return; }
    enPaso = true;
    const vw = innerWidth / 100, ANCHO = 210 * vw, D = 1150;
    rotulo.innerHTML = "";
    rotulo.append(h("small", { text: `Capítulo ${dos(caps.indexOf(destino) + 1)}` }), h("strong", { text: destino.dataset.cap }));
    paso.classList.add("activo");
    // x: borde izquierdo del tren. Entra con la nariz desde la izquierda y sale por la derecha.
    const x0 = -ANCHO, xm = -50 * vw, x1 = 100 * vw + 40 * vw;
    const easeIn = (u) => u * u * (1.6 - 0.6 * u), easeOut = (u) => 1 - easeIn(1 - u);
    let t0 = null, saltado = false;
    const marco = (t) => {
      if (t0 === null) t0 = t;
      const u = Math.min(1, (t - t0) / D);
      const x = u < 0.5 ? x0 + (xm - x0) * easeIn(u / 0.5) : xm + (x1 - xm) * easeOut((u - 0.5) / 0.5);
      tren.style.transform = `translate3d(${x}px,0,0)`;
      // el rótulo solo se ve mientras el tren tapa toda la pantalla
      const tapa = x <= 0 && x + 170 * vw >= innerWidth;
      rotulo.style.opacity = tapa ? Math.min(1, Math.min(-x, x + 170 * vw - innerWidth) / (18 * vw)) : 0;
      if (!saltado && u >= 0.5) { saltado = true; alCubrir(); }
      if (u < 1) requestAnimationFrame(marco);
      else { paso.classList.remove("activo"); tren.style.transform = ""; rotulo.style.opacity = 0; enPaso = false; }
    };
    tren.style.transform = `translate3d(${x0}px,0,0)`;
    requestAnimationFrame(marco);
  }
  const ir = (i, conTren = true) => {
    const j = Math.max(0, Math.min(caps.length - 1, i));
    const destino = caps[j];
    const saltar = () => { actual = j; destino.scrollIntoView({ behavior: "instant", block: "start" }); history.replaceState(null, "", "#" + destino.id); };
    if (!conTren || j === actual) { actual = j; destino.scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" }); return; }
    pasarTren(destino, saltar);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.classList.contains("saltar")) return;
    const destino = document.getElementById(a.getAttribute("href").slice(1));
    if (!destino || !destino.matches("[data-cap]")) return;
    e.preventDefault();
    ir(caps.indexOf(destino));
  });
  $("[data-prev]").addEventListener("click", () => ir(actual - 1));
  $("[data-next]").addEventListener("click", () => ir(actual + 1));

  const botonModo = $("[data-modo]");
  function modo(on) {
    document.documentElement.classList.toggle("presentando", on);
    botonModo.setAttribute("aria-pressed", String(on));
    $("span", botonModo).textContent = on ? "Salir" : "Presentar";
    if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
    ir(actual, false);
  }
  botonModo.addEventListener("click", () => modo(!document.documentElement.classList.contains("presentando")));
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.documentElement.classList.contains("presentando")) modo(false); });
  addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select") || e.metaKey || e.ctrlKey || e.altKey) return;
    if ($("[data-resumen]").open || $("[data-video]").open) return;
    const pres = document.documentElement.classList.contains("presentando");
    if (e.key === "p" || e.key === "P") { modo(!pres); e.preventDefault(); return; }
    if (!pres) return;
    if (["ArrowRight", "PageDown"].includes(e.key)) { ir(actual + 1); e.preventDefault(); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) { ir(actual - 1); e.preventDefault(); }
    else if (e.key === "Escape") modo(false);
  });

  /* Contadores: se animan una vez al entrar en pantalla */
  $$("[data-cuenta]").forEach((el) => {
    const v = +el.dataset.cuenta, d = +(el.dataset.dec || 0), pre = el.dataset.pre || "", suf = el.dataset.suf || "";
    const fmt = (x) => pre + num(x, d) + suf;
    const cap = el.closest("[data-cap]");
    const ok = () => contar(el, v, fmt);
    cap.classList.contains("visible") ? ok() : cap.addEventListener("visible", ok, { once: true });
  });

  /* =====================================================================
     01 · MAPA DEL CORREDOR
     ===================================================================== */
  const PUNTOS = [
    { id: "buenaventura", nombre: "Buenaventura", x: 70, y: 392, tipo: "puerto", txt: "Puerto sobre el Pacífico. Por aquí pasa cerca del 60 % del comercio exterior de Colombia.", lado: "abajo" },
    { id: "dagua", nombre: "Dagua", x: 184, y: 470, tipo: "pueblo", txt: "Tramo de cordillera: taludes inestables, puentes y túneles.", lado: "abajo" },
    { id: "yumbo", nombre: "Yumbo", x: 262, y: 505, tipo: "plataforma", txt: "Plataforma logística · 1,0 Mt/año en el año 10 · parque industrial de Yumbo.", lado: "abajo" },
    { id: "palmira", nombre: "Palmira", x: 338, y: 528, tipo: "plataforma", txt: "Plataforma logística · 1,0 Mt/año · taller de mantenimiento del material rodante · Zona Franca del Pacífico.", lado: "derecha" },
    { id: "buga", nombre: "Buga", x: 340, y: 384, tipo: "plataforma", txt: "Plataforma logística · 0,8 Mt/año · bodega de 4.000 m² para granos.", lado: "derecha" },
    { id: "tulua", nombre: "Tuluá", x: 382, y: 306, tipo: "pueblo", txt: "Estación del tramo 3 en el valle.", lado: "derecha" },
    { id: "zarzal", nombre: "Zarzal", x: 432, y: 186, tipo: "plataforma", txt: "Plataforma logística más grande · 1,2 Mt/año · bodega de 5.000 m² para azúcar.", lado: "izquierda" },
    { id: "cartago", nombre: "Cartago", x: 494, y: 44, tipo: "pueblo", txt: "Extremo norte del corredor.", lado: "derecha" },
    { id: "tebaida", nombre: "La Tebaida", x: 548, y: 150, tipo: "pueblo", txt: "Ramal Zarzal – La Tebaida, ≈ 70 km, coordinado con la ANI.", lado: "abajo" },
  ];
  const TRAMOS = [
    { n: 1, d: "M70 392 Q100 380 118 410 Q136 440 160 452 Q176 462 184 470 Q222 500 262 505", color: C.naranja },
    { n: 2, d: "M262 505 Q300 512 338 528 Q352 470 344 420 Q340 400 340 384", color: C.azul },
    { n: 3, d: "M340 384 Q356 340 382 306 Q410 250 432 186 Q460 110 494 44", color: C.verde },
  ];
  const RUTA = "M494 44 Q460 110 432 186 Q410 250 382 306 Q356 340 340 384 Q340 400 344 420 Q352 470 338 528 Q300 512 262 505 Q222 500 184 470 Q176 462 160 452 Q136 440 118 410 Q100 380 70 392";

  (function mapa() {
    const fig = $("[data-mapa]");
    const svg = s("svg", { viewBox: "0 0 600 620", role: "img", "aria-label": "Mapa esquemático del corredor férreo entre Cartago y Buenaventura con cuatro plataformas logísticas" });
    svg.append(s("path", { class: "mar", d: "M0 0 L96 0 Q70 120 60 220 Q52 300 40 360 Q30 400 58 404 Q44 440 30 520 Q20 580 26 620 L0 620 Z" }));
    svg.append(s("text", { class: "mar-txt", x: 18, y: 250, transform: "rotate(-90 18 250)", text: "OCÉANO PACÍFICO" }));
    // cordillera
    const cord = s("g", { "aria-hidden": "true" });
    for (let fila = 0; fila < 11; fila++) {
      const y = 120 + fila * 44, x0 = 108 + (fila % 2) * 14 + Math.max(0, fila - 6) * 8;
      let d = `M${x0} ${y}`;
      for (let k = 0; k < 4; k++) d += ` l12 -14 l12 14`;
      cord.append(s("path", { class: "cordillera", d }));
    }
    cord.append(s("text", { x: 150, y: 96, "text-anchor": "middle", style: "font:700 11px var(--texto);fill:#9c917a;letter-spacing:.12em", text: "CORDILLERA OCCIDENTAL" }));
    svg.append(cord);
    svg.append(s("path", { class: "rio", d: "M318 610 Q318 540 334 486 Q350 430 368 384 Q392 330 410 292 Q440 224 462 168 Q480 112 496 70" }));
    svg.append(s("text", { x: 470, y: 250, style: "font:700 11px var(--texto);fill:#4e8c84", text: "Río Cauca" }));
    // Cali como referencia
    svg.append(s("g", { class: "ciudad" }, s("circle", { cx: 236, cy: 560, r: 4 }), s("text", { x: 226, y: 582, "text-anchor": "end", text: "Cali" })));

    svg.append(s("path", { class: "via-base", d: RUTA }));
    svg.append(s("path", { class: "ramal", d: "M432 186 Q500 170 548 150" }));
    const tramos = TRAMOS.map((t) => {
      const p = s("path", { class: "tramo", d: t.d, stroke: t.color, "data-tramo": t.n });
      p.addEventListener("pointerenter", () => resaltarTramo(t.n));
      p.addEventListener("pointerleave", () => resaltarTramo(null));
      svg.append(p); return p;
    });
    svg.append(s("path", { class: "via-trav", d: RUTA }));
    const via = s("path", { class: "via", d: RUTA });
    svg.append(via);
    requestAnimationFrame(() => via.style.setProperty("--largo", via.getTotalLength()));

    // tren en movimiento
    const tren = s("g", { class: "tren-movil", "aria-hidden": "true", visibility: "hidden" });
    const vagones = [0, 1, 2, 3].map((k) => { const r = s("rect", { width: 22, height: 11, rx: 3, x: -11, y: -5.5, class: k === 0 ? "loco" : "" }); tren.append(r); return r; });
    svg.append(tren);

    // puntos
    PUNTOS.forEach((p) => {
      const g = s("g", { class: "punto " + p.tipo, tabindex: 0, role: "button", "aria-label": `${p.nombre}. ${p.txt}` });
      if (p.tipo === "plataforma") g.append(s("rect", { x: p.x - 8, y: p.y - 8, width: 16, height: 16, rx: 4 }));
      else if (p.tipo === "puerto") { g.classList.add("puerto"); g.append(s("circle", { cx: p.x, cy: p.y, r: 13 }), s("path", { d: `M${p.x} ${p.y - 6}v12M${p.x - 6} ${p.y + 1}q6 7 12 0M${p.x - 3} ${p.y - 3}h6` })); }
      else g.append(s("circle", { cx: p.x, cy: p.y, r: 6 }), );
      if (p.tipo !== "pueblo") g.classList.add("pueblo");
      const off = { abajo: [0, 28, "middle"], derecha: [16, 5, "start"], izquierda: [-16, 5, "end"] }[p.lado];
      g.append(s("text", { x: p.x + off[0], y: p.y + off[1], "text-anchor": off[2], text: p.nombre }));
      const ver = (e) => { const r = g.getBoundingClientRect(); mostrarTip(`<strong>${p.nombre}</strong>${p.txt}`, e?.clientX ?? r.right, e?.clientY ?? r.bottom); };
      g.addEventListener("pointermove", ver); g.addEventListener("pointerleave", ocultarTip);
      g.addEventListener("focus", () => ver()); g.addEventListener("blur", ocultarTip);
      svg.append(g);
    });
    fig.append(svg);
    fig.append(h("figcaption", { class: "mapa__leyenda" },
      h("span", {}, h("i", { class: "l" }), "Vía férrea a rehabilitar, ≈ 350 km"),
      h("span", {}, h("i"), "Plataforma logística"),
      h("span", {}, h("i", { class: "r" }), "Ramal Zarzal – La Tebaida")));
    fig.append(h("p", { class: "mapa__nota", text: "Esquema, no a escala" }));

    function resaltarTramo(n) { tramos.forEach((p) => p.classList.toggle("activo", +p.dataset.tramo === n)); }
    window.resaltarTramo = resaltarTramo;

    // animación del tren: recorre la ruta ida y vuelta
    if (reducido) return;
    const largo = () => via.getTotalLength();
    let t0 = null, vivo = false;
    const dur = 16000;
    function cuadro(t) {
      if (!vivo) return;
      if (t0 == null) { t0 = t; tren.setAttribute("visibility", "visible"); }
      const k = ((t - t0) % (dur * 2)) / dur;
      const ida = k <= 1, f = ida ? k : 2 - k;
      const e = f < 0.5 ? 2 * f * f : 1 - (-2 * f + 2) ** 2 / 2;
      const L = largo();
      vagones.forEach((r, j) => {
        const pos = Math.max(0, Math.min(L, e * L + (ida ? -j * 25 : j * 25)));
        const a = via.getPointAtLength(pos), b = via.getPointAtLength(Math.min(L, pos + 1));
        const ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
        r.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${ang})`);
      });
      requestAnimationFrame(cuadro);
    }
    new IntersectionObserver(([e]) => {
      const antes = vivo; vivo = e.isIntersecting;
      if (vivo && !antes) setTimeout(() => requestAnimationFrame(cuadro), t0 == null ? 2400 : 0);
    }).observe(fig);
  })();

  /* =====================================================================
     02 · DEMANDA Y COMPARACIÓN
     ===================================================================== */
  (function demanda() {
    const anios = OP.map((i) => S.anios[i]);
    const exp = OP.map((i) => S.toneladas[i] * 0.45), imp = OP.map((i) => S.toneladas[i] * 0.55);
    const rango = $("[data-anio-demanda]"), salida = $("[data-anio-salida]");
    rango.max = 2059;
    const g = grafico($("[data-graf-demanda]"), {
      titulo: "Toneladas por año, exportación e importación",
      x: anios,
      series: [
        { nombre: "Exportación (45 %)", color: C.naranja, tipo: "barra", pila: "t", valores: exp },
        { nombre: "Importación (55 %)", color: C.azul, tipo: "barra", pila: "t", valores: imp },
      ],
      fmtY: (v) => num(v, v % 1 ? 1 : 0) + " Mt",
      margenIzq: 52,
      tip: (i) => `<strong>${anios[i]}</strong>${filaTip(C.naranja, "Exportación", num(exp[i], 2) + " Mt")}${filaTip(C.azul, "Importación", num(imp[i], 2) + " Mt")}${filaTip("transparent", "Total", num(exp[i] + imp[i], 2) + " Mt")}`,
      alPasar: (i, salir) => { if (i != null && !salir) poner(anios[i], false); },
    });
    function poner(a, desdeRango = true) {
      const i = anioIdx(a), t = S.toneladas[i];
      rango.value = a; salida.textContent = a; rangoPct(rango);
      $("[data-d-ton]").textContent = num(t, 2) + " Mt";
      $("[data-d-cam]").textContent = num(Math.round(t * 1e6 / 34 / 365));
      $("[data-d-tren]").textContent = num(t * 1e6 / 365 / 750, 1);
      if (desdeRango) g.fijar(anios.indexOf(a));
    }
    rango.addEventListener("input", () => poner(+rango.value));
    poner(2037);
  })();

  (function versus() {
    const filas = $("[data-vs-filas]"), nota = $("[data-vs-nota]");
    const icoCamion = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9h15v12H3zM18 13h6l4 4v4h-10z"/><circle cx="8" cy="23" r="2.5"/><circle cx="23" cy="23" r="2.5"/></svg>`;
    const icoTren = `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="4" width="18" height="18" rx="4"/><path d="M7 14h18M11 26l-3 3M21 26l3 3"/><circle cx="12" cy="18" r="1"/><circle cx="20" cy="18" r="1"/></svg>`;
    const datos = {
      costo: { max: 130000, filas: [["Camión", icoCamion, 120000, null, C.azul], ["Tren", icoTren, 85000, null, C.naranja]], fmt: (v) => "$" + num(v) + " / t",
        nota: "<strong>−29 %</strong> $35.000 menos por tonelada en el trayecto principal (≈ 21 % puerta a puerta)." },
      tiempo: { max: 100, filas: [["Camión", icoCamion, 38, 94, C.azul], ["Tren", icoTren, 15, 32, C.naranja]], fmt: (a, b) => `${a} – ${b} h`,
        nota: "<strong>−55 %</strong> menos tiempo: la inspección se hace en la plataforma y desaparece la fila de camiones en Buenaventura." },
    };
    function pintar(k) {
      const d = datos[k];
      filas.replaceChildren(...d.filas.map(([n, ico, a, b, c]) => {
        const fila = h("div", { class: "vs-fila" },
          h("div", { class: "vs-fila__nombre" }, svgDe(ico), n),
          h("div", { class: "vs-fila__barra" },
            b ? h("span", { class: "rango", style: `--w:${(b / d.max) * 100}%;--c:${c}` }) : null,
            h("span", { style: `--w:0%;--c:${c}` }),
            h("b", { class: "vs-fila__valor", text: b ? d.fmt(a, b) : d.fmt(a) })));
        requestAnimationFrame(() => requestAnimationFrame(() => fila.querySelector("span:not(.rango)").style.setProperty("--w", (a / d.max) * 100 + "%")));
        return fila;
      }));
      nota.innerHTML = d.nota;
    }
    $$("[data-vs]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-vs]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      pintar(b.dataset.vs);
    }));
    const cap = $("#contexto");
    cap.addEventListener("visible", () => pintar("costo"), { once: true });
    pintar("costo");
  })();

  /* =====================================================================
     03 · FACTIBILIDAD
     ===================================================================== */
  (function linea() {
    const cont = $("[data-linea]");
    const T = [
      { n: 1, nombre: "Tramo 1", recorrido: "Buenaventura – Dagua – Yumbo", km: 155, terreno: "Montañoso (cordillera)", costo: 279, obra: "2030", vel: "25 – 30 km/h", txt: "El más complejo: concentra los taludes inestables, la mayoría de los 40 puentes y 10 túneles y las mayores pendientes. Se hace primero porque conecta directamente con el puerto.", extra: "Además, $120.000 millones en estabilización de taludes." },
      { n: 2, nombre: "Tramo 2", recorrido: "Yumbo – Palmira – Buga", km: 75, terreno: "Plano (valle)", costo: 120, obra: "2031", vel: "50 – 60 km/h", txt: "Terreno plano del valle geográfico del río Cauca. Conecta las plataformas de Yumbo, Palmira y Buga y el taller de material rodante.", extra: "Incluye la obra civil de las plataformas." },
      { n: 3, nombre: "Tramo 3", recorrido: "Buga – Tuluá – Zarzal – Cartago", km: 120, terreno: "Plano (valle)", costo: 201, obra: "2032", vel: "50 – 60 km/h", txt: "Lleva el tren al norte del Valle, donde están los ingenios azucareros. Cuesta más por km que el tramo 2 porque incluye el ramal Zarzal – La Tebaida (≈ 70 km).", extra: "Con este tramo entra el material rodante." },
    ];
    const EST = [["Buenaventura", 0], ["Dagua", 62], ["Yumbo", 155], ["Palmira", 192], ["Buga", 230], ["Tuluá", 258], ["Zarzal", 300], ["Cartago", 350]];
    const PLAT = ["Yumbo", "Palmira", "Buga", "Zarzal"];
    const W = 1000, x = (km) => 40 + (km / 350) * (W - 80);
    const svg = s("svg", { class: "linea__svg", viewBox: `0 0 ${W} 150`, role: "img", "aria-label": "Esquema lineal del corredor en tres tramos" });
    const grupos = T.map((t) => {
      const ini = t.n === 1 ? 0 : t.n === 2 ? 155 : 230, fin = ini + t.km;
      const g = s("g", { class: "linea__tramo", tabindex: 0, role: "button", "aria-label": `${t.nombre}: ${t.recorrido}` },
        s("rect", { class: "fondo", x: x(ini) + 2, y: 0, width: x(fin) - x(ini) - 4, height: 62, rx: 12, fill: "var(--blanco)", stroke: "var(--linea)" }),
        s("text", { class: "grande", x: x(ini) + 16, y: 27, text: t.nombre }),
        s("text", { x: x(ini) + 16, y: 48, text: `≈ ${t.km} km · obra ${t.obra}` }),
        s("rect", { x: x(ini) + 2, y: 92, width: x(fin) - x(ini) - 4, height: 8, rx: 4, fill: [C.naranja, C.azul, C.verde][t.n - 1] }));
      g.addEventListener("click", () => elegir(t.n));
      g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegir(t.n); } });
      svg.append(g); return g;
    });
    EST.forEach(([n, km]) => {
      const p = PLAT.includes(n);
      svg.append(s("g", { class: "linea__estacion" },
        p ? s("rect", { x: x(km) - 8, y: 88, width: 16, height: 16, rx: 4, fill: C.naranja, stroke: "#fff", "stroke-width": 2.5 })
          : s("circle", { cx: x(km), cy: 96, r: 7, fill: "#fff", stroke: C.tinta, "stroke-width": 2.5 }),
        s("text", { x: x(km), y: 132, "text-anchor": km === 0 ? "start" : km === 350 ? "end" : "middle", text: n })));
    });
    const det = h("div", { class: "linea__detalle", "aria-live": "polite" });
    const marco = h("div", { style: { overflowX: "auto" } }, h("div", { style: { minWidth: "720px" } }, svg));
    cont.append(marco, det);
    function elegir(n) {
      const t = T[n - 1];
      grupos.forEach((g, i) => g.classList.toggle("on", i === n - 1));
      det.replaceChildren(
        h("div", {}, h("h3", { text: t.recorrido }), h("p", { text: t.txt })),
        h("dl", {},
          h("div", {}, h("dt", { text: "Longitud" }), h("dd", { text: `≈ ${t.km} km` })),
          h("div", {}, h("dt", { text: "Rehabilitación de vía" }), h("dd", { text: `$${num(t.costo * 1000)} M` })),
          h("div", {}, h("dt", { text: "Terreno" }), h("dd", { text: t.terreno })),
          h("div", {}, h("dt", { text: "Velocidad de operación" }), h("dd", { text: t.vel }))));
      det.classList.remove("entra"); void det.offsetWidth; det.classList.add("entra");
      window.resaltarTramo && window.resaltarTramo(n);
    }
    elegir(1);
    window.resaltarTramo && window.resaltarTramo(null);
  })();

  (function plataformas() {
    const P = [
      { n: "Zarzal", t: 1.2, teu: 100000, dia: 3288, trenes: 4.4, pos: 356, ha: "≈ 4,5 ha", bodega: "5.000 m² · azúcar", vias: 3 },
      { n: "Buga", t: 0.8, teu: 66667, dia: 2192, trenes: 2.9, pos: 237, ha: "≈ 3,0 ha", bodega: "4.000 m² · granos", vias: 2 },
      { n: "Palmira", t: 1.0, teu: 83333, dia: 2740, trenes: 3.7, pos: 297, ha: "≈ 3,6 ha + 2 ha de taller", bodega: "3.000 m²", vias: 3 },
      { n: "Yumbo", t: 1.0, teu: 83333, dia: 2740, trenes: 3.7, pos: 297, ha: "≈ 3,6 ha", bodega: "3.000 m²", vias: 3 },
    ];
    const tabs = $("[data-plat-tabs]"), cont = $("[data-plat]");
    const bts = P.map((p, i) => h("button", { type: "button", role: "tab", "aria-selected": String(i === 0), onclick: () => elegir(i) }, p.n));
    tabs.append(...bts);
    function elegir(i) {
      const p = P[i];
      bts.forEach((b, j) => b.setAttribute("aria-selected", String(i === j)));
      const patio = h("div", { class: "patio", "aria-hidden": "true" });
      for (let k = 0; k < p.pos; k++) patio.append(h("i", { style: `--i:${k}` }));
      cont.replaceChildren(
        h("div", { class: "plat__cab" }, h("h4", { text: p.n }), h("p", { text: `${num(p.t, 1)} millones de t al año en el año 10` })),
        h("dl", { class: "plat__grid" },
          h("div", {}, h("dt", { text: "Contenedores (TEU) al año" }), h("dd", { text: num(p.teu) })),
          h("div", {}, h("dt", { text: "Toneladas por día" }), h("dd", { text: num(p.dia) })),
          h("div", {}, h("dt", { text: "Trenes cargados por día" }), h("dd", { text: num(p.trenes, 1) })),
          h("div", {}, h("dt", { text: "Predio" }), h("dd", { text: p.ha })),
          h("div", {}, h("dt", { text: "Bodega cubierta" }), h("dd", { text: p.bodega })),
          h("div", {}, h("dt", { text: "Vías de cargue de 500 m" }), h("dd", { text: p.vias }))),
        h("div", { class: "plat__patio" }, h("p", { text: `${p.pos} posiciones de contenedor en el patio, apilados a 3 niveles` }), patio));
    }
    elegir(0);
  })();

  (function tren() {
    const cont = $("[data-tren]");
    const loco = `<svg viewBox="0 0 70 56"><rect x="2" y="10" width="62" height="34" rx="6" fill="${C.tinta}"/><rect x="44" y="16" width="14" height="12" rx="2" fill="#cfe3f5"/><rect x="2" y="34" width="62" height="4" fill="${C.naranja}"/><circle cx="16" cy="48" r="5" fill="${C.tinta}"/><circle cx="50" cy="48" r="5" fill="${C.tinta}"/></svg>`;
    const vagon = (c) => `<svg viewBox="0 0 64 56"><rect x="2" y="40" width="60" height="4" rx="1" fill="#6b6457"/><rect x="4" y="14" width="56" height="26" rx="2" fill="${c}"/><path d="M14 14v26M24 14v26M34 14v26M44 14v26M54 14v26" stroke="rgba(255,255,255,.25)" stroke-width="2"/><circle cx="14" cy="48" r="4.5" fill="${C.tinta}"/><circle cx="50" cy="48" r="4.5" fill="${C.tinta}"/></svg>`;
    const conv = h("div", { class: "tren__conv" });
    const cols = [C.naranja, C.azul, C.verde, C.ocre];
    for (let i = 29; i >= 0; i--) conv.append(svgDe(vagon(cols[i % 4])));
    conv.append(svgDe(loco));
    const pista = h("div", { class: "tren__pista" }, h("div", { class: "tren__riel" }), conv);
    const camiones = h("div", { class: "tren__camiones", "aria-hidden": "true" });
    for (let i = 0; i < 25; i++) camiones.append(svgDe(`<svg viewBox="0 0 34 20" style="--i:${i}"><rect x="1" y="3" width="21" height="12" rx="2" fill="${C.azul}"/><path d="M22 7h6l4 4v4H22z" fill="${C.tinta}"/><circle cx="7" cy="17" r="2.4" fill="${C.tinta}"/><circle cx="27" cy="17" r="2.4" fill="${C.tinta}"/></svg>`));
    cont.append(pista,
      h("div", { class: "tren__equiv" }, h("p", { text: "1 tren · 30 vagones · ≈ 750 t" }), h("p", { style: { textAlign: "right" }, text: "= 25 tractomulas de 30 t" })),
      camiones);
    // el tren entra desde la izquierda y queda centrado; luego se puede arrastrar
    let x = 0, min = 0;
    const medir = () => { min = Math.min(0, pista.clientWidth - conv.scrollWidth); };
    const poner = (v) => { x = Math.max(min, Math.min(0, v)); conv.style.transform = `translateX(${x}px)`; };
    medir(); poner(min);
    cont.closest("[data-cap]").addEventListener("visible", () => {
      if (reducido) return;
      medir(); poner(-conv.scrollWidth); conv.style.transition = "none";
      requestAnimationFrame(() => { conv.style.transition = "transform 3.2s cubic-bezier(0.23, 1, 0.32, 1)"; poner(0); });
    }, { once: true });
    let arrastre = null;
    pista.style.cursor = "grab"; pista.style.touchAction = "pan-y";
    pista.addEventListener("pointerdown", (e) => { medir(); arrastre = { x0: e.clientX, v0: x }; conv.style.transition = "none"; pista.setPointerCapture(e.pointerId); pista.style.cursor = "grabbing"; });
    pista.addEventListener("pointermove", (e) => { if (arrastre) poner(arrastre.v0 + (e.clientX - arrastre.x0)); });
    const soltar = () => { arrastre = null; pista.style.cursor = "grab"; };
    pista.addEventListener("pointerup", soltar); pista.addEventListener("pointercancel", soltar);
    addEventListener("resize", () => { medir(); poner(x); });
  })();

  (function requisitos() {
    const R = [
      { t: "Permisos ambientales", ico: '<path d="M12 21c-4-2-7-6-7-11 4 0 7 1 7 1s3-1 7-1c0 5-3 9-7 11z"/><path d="M12 11v9"/>', p: "Rehabilitar la vía existente no requiere licencia de la ANLA, pero sí permisos regionales. La licencia solo aplicaría a obras nuevas.", e: "Matriz por componente" },
      { t: "Consulta previa", ico: '<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 20c0-3 2-6 5-6s5 3 5 6M11 20c0-3 2-6 5-6s5 3 5 6"/>', p: "Probable en el tramo Buenaventura – Dagua. Es el trámite que más puede mover el cronograma.", e: "Riesgo crítico vigilado" },
      { t: "Tránsito aduanero", ico: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M8 14h3"/>', p: "Las plataformas se habilitan ante la DIAN como depósitos y zonas de inspección: el contenedor llega al puerto ya revisado.", e: "38–94 h → 15–32 h" },
      { t: "APP y vigencias futuras", ico: '<path d="M4 20h16M6 20V10M10 20V10M14 20V10M18 20V10M3 10l9-6 9 6z"/>', p: "Estructuración con la ANI. Los aportes de la Nación requieren vigencias futuras aprobadas por el Gobierno.", e: "11 grupos de normas · 8 trámites" },
    ];
    $("[data-requisitos]").append(...R.map((r) => h("article", { class: "req" },
      svgDe(`<svg viewBox="0 0 24 24" aria-hidden="true">${r.ico}</svg>`), h("h4", { text: r.t }), h("p", { text: r.p }), h("span", { class: "estado", text: r.e }))));
  })();

  /* =====================================================================
     04 · INVERSIÓN
     ===================================================================== */
  (function capex() {
    const R = [
      { n: "Construcción y obra civil", v: 1070, c: C.naranja, d: [["Vía tramo 1 · Buenaventura–Yumbo (155 km)", 279], ["Vía tramo 3 · Buga–Cartago (120 km)", 201], ["Obra civil de 4 plataformas", 160], ["Vía tramo 2 · Yumbo–Buga (75 km)", 120], ["Estabilización de taludes en la cordillera", 120], ["Rehabilitación de 40 puentes", 80], ["Rehabilitación de 10 túneles", 50], ["Taller de material rodante en Palmira", 30], ["120 pasos a nivel", 30]] },
      { n: "Material rodante", v: 306, c: C.azul, d: [["12 locomotoras diésel", 192], ["300 vagones plataforma para contenedores", 114]] },
      { n: "Estudios, gerencia, interventoría y contingencia", v: 303.9, c: C.verde, d: [["Contingencia (10 % del costo directo)", 168.9], ["Interventoría de obra", 60], ["Estudios topográficos, geotécnicos e hidráulicos", 20], ["Estructuración financiera y legal de la APP", 18], ["Diseños fase III", 15], ["Gerencia del proyecto", 12], ["Estudio de impacto ambiental", 6], ["Estudios de demanda y financieros", 4]] },
      { n: "Maquinaria y equipos", v: 118, c: C.ocre, d: [["Señalización y control de tráfico", 35], ["Comunicaciones: radio y fibra óptica", 25], ["8 grúas reach stacker", 24], ["Equipos del taller", 9], ["Repuestos iniciales", 8], ["16 montacargas", 6.4], ["CCTV y control de acceso", 4.8], ["4 básculas camioneras", 2.4], ["Software de gestión de carga", 2.4], ["Cómputo y oficina", 1]] },
      { n: "Predios, gestión social y ambiental", v: 60, c: C.violeta, d: [["Adquisición de predios y franjas", 30], ["Reasentamiento de ocupaciones", 12], ["Plan de manejo ambiental", 10], ["Consulta previa y gestión social", 8]] },
      { n: "Capital de trabajo", v: 28.98, c: C.gris, d: [["Nómina (3 meses)", 6.24], ["Mantenimiento (3 meses)", 5.7], ["Otros costos variables", 5.64], ["Combustible", 5.1], ["Otros costos fijos", 3.98], ["Seguros", 2.33]] },
    ];
    const total = 1886.883;
    const cont = $("[data-capex]");
    const barra = h("div", { class: "capex__barra", role: "group", "aria-label": "Composición de la inversión" });
    const lista = h("div");
    const filas = R.map((r, i) => {
      const id = "rub-" + i;
      const seg = h("button", { type: "button", style: `--c:${r.c};--f:${r.v}`, "aria-label": `${r.n}: ${millones(r.v)}`, onclick: () => abrir(i, true) });
      seg.addEventListener("pointermove", (e) => mostrarTip(`<strong>${r.n}</strong>${filaTip(r.c, millonesCorto(r.v), pct(r.v / total))}`, e.clientX, e.clientY));
      seg.addEventListener("pointerleave", ocultarTip);
      barra.append(seg);
      const btn = h("button", { type: "button", class: "rubro__btn", "aria-expanded": "false", "aria-controls": id, onclick: () => abrir(i) },
        h("i", { style: `--c:${r.c}` }), h("span", { class: "rubro__nombre", text: r.n }), h("span", { class: "rubro__valor", text: millonesCorto(r.v) }), h("span", { class: "rubro__pct", text: pct(r.v / total) }),
        svgDe('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5"/></svg>'));
      const det = h("div", { class: "rubro__det", id }, h("div", {}, h("ul", {}, r.d.map(([n, v]) => h("li", {}, h("span", { text: n }), h("b", { text: millonesCorto(v) }))))));
      lista.append(h("div", { class: "rubro" }, btn, det));
      return { btn, seg };
    });
    function abrir(i, forzar) {
      filas.forEach((f, j) => {
        const on = j === i && (forzar || f.btn.getAttribute("aria-expanded") !== "true");
        f.btn.setAttribute("aria-expanded", String(on)); f.seg.classList.toggle("on", on);
      });
    }
    cont.append(barra, lista);
  })();

  (function financiacion() {
    const cont = $("[data-graf-fin]");
    let g = null;
    function fuentes() {
      g = grafico(cont, {
        titulo: "Fuentes de financiación",
        x: ["Nación", "Territorio", "Deuda privada", "Capital privado"],
        series: [{ nombre: "", tipo: "barra", color: C.azul, colorPor: (v, i) => (i < 2 ? C.azul : C.naranja), valores: [1021.85, 92.9, 463.0, 309.1] }],
        leyenda: [{ nombre: "Aporte público · 60 % del CAPEX", color: C.azul }, { nombre: "Socio privado · 40 % + capital de trabajo", color: C.naranja }],
        fmtY: ejeMM(1021.85), margenIzq: 64, relleno: 0.55,
        anotaciones: [{ i: 0, v: 1021.85, texto: "$1,02 billones" }, { i: 1, v: 92.9, texto: "$92.900 M" }, { i: 2, v: 463, texto: "$463.000 M" }, { i: 3, v: 309.1, texto: "$309.100 M" }],
        tip: (i) => [
          `<strong>Nación · 55 %</strong>Aporte con vigencias futuras.${filaTip(C.azul, "Monto", "$1,02 billones")}`,
          `<strong>Territorio · 5 %</strong>Departamento y municipios.${filaTip(C.azul, "Monto", "$92.900 M")}`,
          `<strong>Deuda del privado</strong>Crédito de largo plazo.${filaTip(C.naranja, "Monto", "$463.000 M")}`,
          `<strong>Capital del privado</strong>Recursos propios del socio.${filaTip(C.naranja, "Monto", "$309.100 M")}`][i],
      });
    }
    function obra() {
      const pub = [334.37, 445.83, 334.37], pri = [222.91, 297.28, 251.91];
      g = grafico(cont, {
        titulo: "Inversión por año de obra",
        x: ["2030 · Tramo 1", "2031 · Tramo 2", "2032 · Tramo 3"],
        series: [
          { nombre: "Aporte público", tipo: "barra", pila: "a", color: C.azul, valores: pub },
          { nombre: "Socio privado", tipo: "barra", pila: "a", color: C.naranja, valores: pri },
        ],
        fmtY: (v) => num(v) + " mil M", margenIzq: 64, relleno: 0.5,
        anotaciones: [0, 1, 2].map((i) => ({ i, v: pub[i] + pri[i], texto: millonesCorto(pub[i] + pri[i]) })),
        tip: (i) => `<strong>${["2030 · Tramo 1, estudios y predios (30 %)", "2031 · Tramo 2 y plataformas (40 %)", "2032 · Tramo 3, material rodante y capital de trabajo (30 %)"][i]}</strong>${filaTip(C.azul, "Público", millonesCorto(pub[i]))}${filaTip(C.naranja, "Privado", millonesCorto(pri[i]))}`,
      });
    }
    $$("[data-fin]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-fin]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      b.dataset.fin === "obra" ? obra() : fuentes();
    }));
    fuentes();
  })();

  /* =====================================================================
     05 · EVALUACIÓN FINANCIERA
     ===================================================================== */
  const base = M.flujos();
  const IND = {
    proyecto: { tir: M.tir(base.proyecto), vpn: M.vpn(M.BASE.tio, base.proyecto), bc: M.bc(M.BASE.tio, base.proyecto), rec: M.recuperacion(base.proyecto) },
    privado: { tir: M.tir(base.privado), vpn: M.vpn(M.BASE.tio, base.privado), bc: M.bc(M.BASE.tio, base.privado), rec: M.recuperacion(base.privado) },
  };

  (function pestanasEv() {
    const tabs = $$("[data-ev]");
    tabs.forEach((b) => b.addEventListener("click", () => {
      tabs.forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      $$("[data-ev-panel]").forEach((p) => { p.hidden = p.dataset.evPanel !== b.dataset.ev; });
      document.dispatchEvent(new CustomEvent("panel-ev", { detail: b.dataset.ev }));
    }));
  })();

  (function operacion() {
    const anios = OP.map((i) => S.anios[i]);
    const ing = OP.map((i) => S.ingresos[i]), cos = OP.map((i) => S.costos[i]), eb = OP.map((i) => S.ebitda[i]);
    const kpis = $("[data-kpis-op]");
    const kpi = (t, v, sub) => h("div", { class: "kpi" }, h("dt", { text: t }), h("dd", { text: v }), h("small", { text: sub }));
    function poner(i) {
      kpis.replaceChildren(
        kpi(`Ingresos ${anios[i]}`, millonesCorto(ing[i]), `${num(S.toneladas[OP[i]], 2)} Mt × $97.750 por t`),
        kpi(`Costos operativos ${anios[i]}`, millonesCorto(cos[i]), `${pct(cos[i] / ing[i])} de los ingresos`),
        kpi(`EBITDA ${anios[i]}`, millonesCorto(eb[i]), "Ingresos menos costos operativos"),
        kpi(`Margen EBITDA ${anios[i]}`, pct(eb[i] / ing[i]), "Sobre los ingresos"));
    }
    const g = grafico($("[data-graf-op]"), {
      titulo: "Ingresos, costos operativos y EBITDA 2033–2059",
      x: anios,
      series: [
        { nombre: "EBITDA", tipo: "barra", color: C.verde, valores: eb },
        { nombre: "Ingresos", tipo: "linea", color: C.naranja, valores: ing },
        { nombre: "Costos operativos", tipo: "linea", color: C.azul, valores: cos },
      ],
      fmtY: (v) => num(v) + " mil M", margenIzq: 64,
      tip: (i) => `<strong>${anios[i]}</strong>${filaTip(C.naranja, "Ingresos", millonesCorto(ing[i]))}${filaTip(C.azul, "Costos", millonesCorto(cos[i]))}${filaTip(C.verde, "EBITDA", millonesCorto(eb[i]))}${filaTip("transparent", "Margen", pct(eb[i] / ing[i]))}`,
      alPasar: (i) => poner(i ?? 0),
      anotaciones: [{ i: 9, v: ing[9], texto: "Demanda estable: 4 Mt", dy: -14 }],
    });
    poner(0);
    $("[data-lectura-op]").innerHTML = `En 2033 los costos se comen el <strong>99 %</strong> de los ingresos. A medida que la carga crece, los costos fijos (${millonesCorto(72.97)} al año) se reparten entre más toneladas y el margen EBITDA sube hasta <strong>${pct(eb[9] / ing[9])}</strong> desde 2042.`;
  })();

  (function flujo() {
    let vista = "proyecto", modoF = "anual";
    const cont = $("[data-graf-flujo]"), lectura = $("[data-lectura-flujo]");
    const serie = () => (vista === "proyecto" ? S.fcl : S.fci);
    const acumular = (f) => f.reduce((a, x, i) => (a.push((a[i - 1] || 0) + x), a), []);
    let g = null;
    function pintar() {
      const f = serie(), ac = acumular(f), rec = IND[vista].rec, iRec = anioIdx(rec);
      const cfg = modoF === "anual" ? {
        series: [{ nombre: "", tipo: "barra", color: C.verde, colorPor: (v) => (v < 0 ? C.rojo : C.verde), valores: f }],
        leyenda: [{ nombre: "Flujo positivo", color: C.verde }, { nombre: "Flujo negativo (inversión)", color: C.rojo }],
        anotaciones: [{ i: 1, v: f[1], texto: millonesCorto(f[1]), dy: 18 }],
      } : {
        series: [{ nombre: "Flujo acumulado", tipo: "linea", area: true, color: C.tinta, valores: ac }],
        leyenda: [{ nombre: "Flujo acumulado", color: C.tinta, tipo: "linea" }],
        anotaciones: [
          { i: iRec, v: ac[iRec], texto: `Recupera la inversión en ${rec}`, punto: true, color: C.verde, clase: "etq-svg--verde", dy: -16 },
          { i: 2, v: ac[2], texto: millonesCorto(ac[2]), punto: true, color: C.rojo, clase: "etq-svg--naranja", dy: 5, dx: 14, ancla: "start" },
          { i: 29, v: ac[29], texto: millonesCorto(ac[29]), punto: true, color: C.verde, dy: -16 },
        ],
      };
      const cfgTodo = {
        titulo: "Flujo de caja 2030–2059", x: S.anios, ...cfg,
        fmtY: ejeMM(Math.max(...(modoF === "anual" ? f : ac).map(Math.abs))), margenIzq: 70,
        tip: (i) => `<strong>${S.anios[i]}${i < 3 ? " · construcción" : ""}</strong>${filaTip(f[i] < 0 ? C.rojo : C.verde, "Flujo del año", millonesCorto(f[i]))}${filaTip(C.tinta, "Acumulado", millonesCorto(ac[i]))}`,
      };
      g ? g.actualizar(cfgTodo) : (g = grafico(cont, cfgTodo));
      lectura.innerHTML = vista === "proyecto"
        ? `Tres años de obra suman <strong>${millones(ac[2])}</strong>. La caja es positiva desde 2033, pero el acumulado solo pasa a positivo en <strong>${rec}</strong>, 19 años después de terminar la obra. Al final del horizonte suma ${millones(ac[29])}.`
        : `Con el 60 % de aporte público, el socio privado invierte <strong>${millones(-ac[2])}</strong> (CAPEX privado y capital de trabajo) y recupera su dinero en <strong>${rec}</strong>. En 30 años acumula <strong>${billones(ac[29])}</strong>.`;
    }
    $$("[data-flujo]").forEach((b) => b.addEventListener("click", () => { $$("[data-flujo]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); vista = b.dataset.flujo; pintar(); }));
    $$("[data-modo-f]").forEach((b) => b.addEventListener("click", () => { $$("[data-modo-f]").forEach((x) => x.setAttribute("aria-selected", String(x === b))); modoF = b.dataset.modoF; pintar(); }));
    document.addEventListener("panel-ev", (e) => { if (e.detail === "flujo") { if (!g) pintar(); else g.actualizar({}); } });
  })();

  (function rentabilidad() {
    const cont = $("[data-rent]");
    const tio = M.BASE.tio;
    const icoNo = '<svg viewBox="0 0 16 16"><path d="M4 4l8 8M12 4l-8 8"/></svg>', icoSi = '<svg viewBox="0 0 16 16"><path d="M3 8.5l3 3 7-7"/></svg>';
    const col = (titulo, sub, d, color) => {
      const max = 0.16;
      return h("article", { class: "rent__col" },
        h("h3", { text: titulo }), h("p", { text: sub }),
        h("div", { class: "medidor" },
          h("div", { class: "medidor__fila" }, h("b", { class: d.tir >= tio ? "pos-txt" : "neg-txt", text: pct(d.tir, 1) }), h("span", { text: "TIR real" })),
          h("div", { class: "medidor__pista" },
            h("span", { class: "medidor__lleno", style: `--w:${(d.tir / max) * 100}%;--c:${color}` }),
            h("span", { class: "medidor__meta", style: `--m:${(tio / max) * 100}%` }, h("span", { text: "TIO 11,22 %" })))),
        h("dl", { class: "ind" },
          h("div", {}, h("dt", { text: "VPN a la TIO" }), h("dd", { class: d.vpn < 0 ? "neg-txt" : "pos-txt", text: millonesCorto(d.vpn) })),
          h("div", {}, h("dt", { text: "Relación beneficio / costo" }), h("dd", { text: num(d.bc, 2) })),
          h("div", {}, h("dt", { text: "Recupera la inversión" }), h("dd", { text: d.rec }))),
        h("span", { class: "sello " + (d.tir >= tio ? "sello--si" : "sello--no"), html: (d.tir >= tio ? icoSi : icoNo) + (d.tir >= tio ? "Supera la TIO" : `Le faltan ${num((tio - d.tir) * 100, 1)} puntos para la TIO`) }));
    };
    cont.append(
      h("div", { class: "rent__comp" },
        col("Proyecto con 100 % de la inversión", "Si un solo inversionista pusiera los $1,89 billones.", IND.proyecto, C.rojo),
        col("Inversionista privado en la APP", "Con aportes públicos del 60 % de la inversión.", IND.privado, C.naranja)),
      h("p", { class: "lectura", html: "Ninguno de los dos alcanza la rentabilidad exigida de <strong>11,22 % real</strong> (≈ 14,6 % en pesos corrientes). El aporte público sube la TIR del privado de 3,1 % a 8,7 %, pero no basta: el simulador muestra qué haría falta." }));
  })();

  (function tioPanel() {
    const cont = $("[data-tio]");
    const term = (v, t, tip) => h("span", { class: "t", tabindex: 0, title: tip }, v, h("small", { text: t }));
    const refs = [
      ["Ferrocarriles de EE. UU.: costo del patrimonio 2025 (USD)", 0.1077],
      ["Concesión 4G Buga – Buenaventura (nominal)", 0.14],
      ["CAPM en dólares para un ferrocarril en Colombia", 0.1115],
      ["Nuestro proyecto · TIO real", 0.11216, true],
      ["Sector inmobiliario (ejemplo del curso)", 0.12],
      ["Concesión 4G Buga – Buenaventura en términos reales", 0.0962],
      ["Tasa social de descuento del DNP (real)", 0.09],
      ["Contratos 4G de la ANI · tasa real anual", 0.0817],
    ].sort((a, b) => b[1] - a[1]);
    cont.append(
      h("div", { class: "capm" },
        h("h3", { text: "La TIO sale del modelo CAPM con datos de Colombia" }),
        h("div", { class: "capm__ec" },
          term("7,1 %", "TES 10 años (real)", "Tasa libre de riesgo real de Colombia, enero de 2026"), "+",
          term("0,98", "Beta ferroviaria", "Damodaran, Railroads, enero de 2026"), "×",
          term("4,2 %", "Prima de mercado", "Damodaran, Country Risk 2026")),
        h("p", { class: "capm__res", text: "= 11,22 %" }),
        h("p", { text: "Es real porque el modelo está en pesos constantes de 2026. Con la meta de inflación del 3 %, equivale a 14,6 % en pesos corrientes. Los TES ya incluyen el riesgo de Colombia, así que no se suma prima de riesgo país." })),
      h("div", {},
        h("p", { class: "etq", style: { marginBottom: "10px" }, text: "Comparación con otras referencias" }),
        h("div", { class: "refs" }, refs.map(([n, v, nuestra], i) => h("div", { class: "ref" + (nuestra ? " nuestra" : "") },
          h("span", { class: "ref__nombre", text: n }),
          h("span", { class: "ref__barra", style: `--w:${(v / 0.16) * 85}%;--i:${i}` }, h("span"), h("b", { text: pct(v, 2) })))))));
  })();

  /* =====================================================================
     06 · SIMULADOR
     ===================================================================== */
  (function simulador() {
    const cont = $("[data-sim]");
    const CTRL = [
      { k: "tarifa", l: "Tarifa férrea", min: 60000, max: 120000, step: 1000, fmt: (v) => "$" + num(v) + " / t", nota: "El camión cobra $120.000 / t" },
      { k: "demanda", l: "Demanda", min: 0.6, max: 1.4, step: 0.01, fmt: (v) => num(4 * v, 2) + " Mt en el año 10", nota: "Base: 1,2 → 4,0 Mt" },
      { k: "capex", l: "Inversión (CAPEX)", min: 0.6, max: 1.4, step: 0.01, fmt: (v) => billones(1857.9 * v), nota: "Base: $1,86 billones" },
      { k: "costos", l: "Costos de operación", min: 0.6, max: 1.4, step: 0.01, fmt: (v) => (v >= 1 ? "+" : "−") + num(Math.abs(v - 1) * 100) + " %", nota: "Fijos y variables" },
      { k: "publico", l: "Aporte público", min: 0.3, max: 0.95, step: 0.01, fmt: (v) => num(v * 100) + " %", nota: "Base: 60 %" },
    ];
    const ESC = [
      { n: "Pesimista", v: { demanda: 0.75, capex: 1.25, tarifa: 76500, costos: 1.1, publico: 0.6 } },
      { n: "Base", v: { demanda: 1, capex: 1, tarifa: 85000, costos: 1, publico: 0.6 } },
      { n: "Optimista", v: { demanda: 1.15, capex: 0.9, tarifa: 89250, costos: 0.95, publico: 0.6 } },
    ];
    const estado = { tarifa: 85000, demanda: 1, capex: 1, costos: 1, publico: 0.6 };
    const inputs = {};
    const escBtns = ESC.map((e) => h("button", { type: "button", "aria-pressed": String(e.n === "Base"), onclick: () => aplicar(e.v, e.n) }, e.n));
    const controles = h("div", { class: "sim__controles" },
      h("div", { class: "sim__esc", role: "group", "aria-label": "Escenarios" }, escBtns),
      CTRL.map((c) => {
        const id = "sim-" + c.k;
        const inp = h("input", { id, type: "range", min: c.min, max: c.max, step: c.step, value: estado[c.k] });
        const out = h("output", { for: id });
        inputs[c.k] = { inp, out, c };
        inp.addEventListener("input", () => { estado[c.k] = +inp.value; escBtns.forEach((b) => b.setAttribute("aria-pressed", "false")); calcular(); });
        return h("div", { class: "ctrl" }, h("label", { for: id, text: c.l }), out, inp, h("small", { text: c.nota }));
      }));
    const bTir = h("b"), bLleno = h("span", { class: "medidor__lleno" }), bTirP = h("b");
    const dl = h("dl", { class: "sim__fila" });
    const ver = h("p", { class: "sim__veredicto", "aria-live": "polite" });
    const res = h("div", { class: "sim__res" },
      h("div", { class: "sim__tir" }, h("p", { text: "TIR del inversionista privado" }), bTir,
        h("div", { class: "medidor__pista" }, bLleno, h("span", { class: "medidor__meta", style: `--m:${(M.BASE.tio / 0.2) * 100}%` }, h("span", { text: "TIO" })))),
      dl, ver,
      h("button", { type: "button", class: "sim__reset", onclick: () => aplicar(ESC[1].v, "Base") }, "Volver al caso base"));
    cont.append(controles, res);

    function aplicar(v, nombre) {
      Object.assign(estado, v);
      for (const k in inputs) inputs[k].inp.value = estado[k];
      escBtns.forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === nombre)));
      calcular();
    }
    window.simAplicar = aplicar;
    function calcular() {
      for (const k in inputs) { const { inp, out, c } = inputs[k]; out.textContent = c.fmt(estado[k]); rangoPct(inp); }
      const f = M.flujos(estado);
      const tp = M.tir(f.privado), tj = M.tir(f.proyecto);
      const vp = M.vpn(M.BASE.tio, f.privado), vj = M.vpn(M.BASE.tio, f.proyecto);
      const ok = tp >= M.BASE.tio;
      bTir.textContent = pct(tp, 1); bTir.className = ok ? "ok" : "mal";
      bLleno.style.setProperty("--w", Math.max(0, Math.min(100, (tp / 0.2) * 100)) + "%");
      bLleno.style.setProperty("--c", ok ? "#5ee0c9" : "#ffb48a");
      dl.replaceChildren(
        h("div", {}, h("dt", { text: "VPN del privado" }), h("dd", { text: millonesCorto(vp) })),
        h("div", {}, h("dt", { text: "Recupera en" }), h("dd", { text: M.recuperacion(f.privado) ?? "No recupera" })),
        h("div", {}, h("dt", { text: "TIR del proyecto (100 %)" }), h("dd", { text: pct(tj, 1) })),
        h("div", {}, h("dt", { text: "VPN del proyecto" }), h("dd", { text: millonesCorto(vj) })));
      const ventaja = 1 - (estado.tarifa * 1) / 120000;
      ver.textContent = ok
        ? `Con estos supuestos el socio privado supera la TIO por ${num((tp - M.BASE.tio) * 100, 1)} puntos.${estado.tarifa > 95000 ? ` Ojo: la ventaja frente al camión baja a ${num(ventaja * 100)} %.` : ""}`
        : `Al socio privado le faltan ${num((M.BASE.tio - tp) * 100, 1)} puntos para llegar a la TIO. Prueba subir el aporte público a ≈ 72 % o la tarifa a ≈ $97.000 / t.`;
    }
    calcular();
  })();

  (function calor() {
    const tarifas = [75000, 80000, 85000, 90000, 95000, 100000], dem = [0.8, 0.9, 1, 1.1, 1.2];
    const T = [[3.5, 4.8, 6.0, 7.1, 8.1, 9.0], [5.0, 6.2, 7.4, 8.5, 9.5, 10.5], [6.2, 7.5, 8.7, 9.8, 10.8, 11.8], [7.4, 8.7, 9.9, 11.0, 12.0, 13.0], [8.4, 9.7, 11.0, 12.1, 13.2, 14.2]];
    // divergente: naranja (lejos de la TIO) → gris neutro (en la TIO) → verde (por encima)
    const color = (v) => {
      const d = (v - 11.22) / 5;
      const mix = (a, b, k) => a.map((x, i) => Math.round(x + (b[i] - x) * k));
      const n = [226, 221, 210], neg = [224, 96, 31], pos = [10, 154, 134];
      const c = d < 0 ? mix(n, neg, Math.min(1, -d * 1.1)) : mix(n, pos, Math.min(1, d * 1.6 + 0.25));
      const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]);
      return [`rgb(${c})`, lum < 150 ? "#fff" : "#0F2235"];
    };
    const tabla = h("table", {},
      h("caption", { text: "TIR real del inversionista privado a 30 años con aporte público del 60 %. Fuente: análisis de sensibilidad del modelo financiero." }),
      h("thead", {}, h("tr", {}, h("th", { text: "Demanda \\ Tarifa" }), tarifas.map((t) => h("th", { scope: "col", text: "$" + num(t / 1000) + " mil" })))),
      h("tbody", {}, dem.map((d, i) => h("tr", {}, h("th", { scope: "row", text: num(d * 100) + " %" + (d === 1 ? " (base)" : "") }),
        tarifas.map((t, j) => {
          const [c, tc] = color(T[i][j]);
          return h("td", {}, h("button", {
            type: "button", class: d === 1 && t === 85000 ? "base" : "", style: `--c:${c};--t:${tc}`,
            "aria-label": `Demanda ${num(d * 100)} %, tarifa $${num(t)}: TIR ${num(T[i][j], 1)} %`,
            onclick: () => { window.simAplicar({ tarifa: t, demanda: d, capex: 1, costos: 1, publico: 0.6 }, ""); $("[data-sim]").scrollIntoView({ behavior: reducido ? "auto" : "smooth", block: "start" }); },
          }, num(T[i][j], 1) + " %"));
        })))));
    $("[data-calor]").append(tabla);
  })();

  /* =====================================================================
     08 · IMPACTOS Y RESUMEN
     ===================================================================== */
  (function impactos() {
    const I = [
      { t: "Impacto económico", c: C.naranja, ico: '<path d="M4 18l5-5 4 3 7-8"/><path d="M15 8h5v5"/>', cifra: "$3,29 billones", sub: "ahorro en fletes para exportadores e importadores en 27 años", l: ["$35.000 menos por tonelada frente al camión.", "Contenedor inspeccionado en la plataforma y sin fila en el puerto.", "Plataformas que acercan el puerto a los productores del interior."] },
      { t: "Impacto social", c: C.azul, ico: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 5 2 5 5"/>', cifra: "427 empleos", sub: "directos y permanentes en la operación", l: ["≈ 81.000 viajes de camión menos en 2037.", "Menos accidentes en la vía al mar.", "Menos tráfico pesado en la ciudad de Buenaventura."] },
      { t: "Impacto ambiental", c: C.verde, ico: '<path d="M12 21c-4.5-2-8-6-8-12 5 0 8 2 8 2s3-2 8-2c0 6-3.5 10-8 12z"/><path d="M12 11v10"/>', cifra: "≈ 91.000 t de CO₂", sub: "evitadas en los primeros 5 años de operación", l: ["≈ 10 kg menos de CO₂ por tonelada movida.", "Menor desgaste de la carretera.", "Rehabilita una vía existente en lugar de abrir una nueva."] },
    ];
    $("[data-impactos]").append(...I.map((x) => h("article", { class: "imp", style: `--c:${x.c}` },
      h("span", { class: "imp__icono" }, svgDe(`<svg viewBox="0 0 24 24" aria-hidden="true">${x.ico}</svg>`)),
      h("h3", { text: x.t }), h("p", { class: "imp__cifra" }, x.cifra, h("small", { text: x.sub })),
      h("ul", {}, x.l.map((li) => h("li", { text: li }))))));
    const V = [
      { t: "Para un inversionista 100 % privado", v: pct(IND.proyecto.tir), p: "TIR real frente a una TIO de 11,22 %. No es viable como negocio privado.", c: "var(--naranja-suave)", tc: "var(--tinta)" },
      { t: "Para el socio privado en la APP", v: pct(IND.privado.tir), p: "Con aportes públicos del 60 %. Necesitaría ≈ 72 % de aporte público, más demanda o mejor tarifa.", c: "var(--papel-3)", tc: "var(--tinta)" },
      { t: "Para la sociedad", v: "10,4 %", p: "TIR económica frente a la tasa social del 9 % del DNP. VPN económico de +$306.650 millones y B/C de 1,18.", c: "var(--tinta)", tc: "var(--papel)" },
    ];
    $("[data-veredicto]").append(...V.map((x) => h("div", { class: "ver", style: `--c:${x.c};--t:${x.tc}` }, h("h4", { text: x.t }), h("b", { text: x.v }), h("p", { text: x.p }))));
  })();

  (function resumen() {
    const dlg = $("[data-resumen]"), cuerpo = $("[data-resumen-cuerpo]");
    const filas = [
      ["Inversión total", "$1,89 billones"],
      ["Construcción", "2030 – 2032, en 3 tramos"],
      ["Demanda", "1,2 Mt (2033) → 4,0 Mt (2042)"],
      ["Ingreso por tonelada", "$97.750 (tarifa + 15 % de plataforma)"],
      ["TIO real (CAPM)", "11,22 %"],
      ["TIR del proyecto · VPN", `${pct(IND.proyecto.tir)} · ${millonesCorto(IND.proyecto.vpn)}`],
      ["TIR del privado (APP 60 %) · VPN", `${pct(IND.privado.tir)} · ${millonesCorto(IND.privado.vpn)}`],
      ["Recuperación proyecto · privado", `${IND.proyecto.rec} · ${IND.privado.rec}`],
      ["TIR económica (social)", "10,4 % frente al 9 % del DNP"],
      ["Ahorro de fletes para los usuarios", "$3,29 billones en 27 años"],
    ];
    cuerpo.append(
      h("p", { text: "Corredor Férreo Logístico de Exportación Norte del Valle – Buenaventura. Pesos constantes de 2026, horizonte 2030 – 2059." }),
      h("table", {}, h("thead", {}, h("tr", {}, h("th", { text: "Indicador" }), h("th", { text: "Valor" }))), h("tbody", {}, filas.map(([a, b]) => h("tr", {}, h("td", { text: a }), h("td", { text: b }))))),
      h("p", { class: "nota", text: "El proyecto es rentable para la sociedad pero no como negocio 100 % privado; por eso se estructura como APP con aportes públicos." }));
    $$("[data-resumen-abrir]").forEach((b) => b.addEventListener("click", () => dlg.showModal()));
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  })();

  /* Video del proyecto (Google Drive): el iframe se crea al abrir y se quita al cerrar para que deje de sonar */
  (function video() {
    const dlg = $("[data-video]"), marco = $("[data-video-marco]");
    const SRC = "https://drive.google.com/file/d/1CtrS8-2Zi1TjC6z4X_jGslNcrqHZir3-/preview";
    $$("[data-video-abrir]").forEach((b) => b.addEventListener("click", () => {
      marco.innerHTML = "";
      marco.append(h("iframe", { src: SRC, title: "Video del Corredor Férreo Zarzal – Buenaventura", allow: "autoplay; fullscreen", allowfullscreen: true }));
      dlg.showModal();
    }));
    dlg.addEventListener("close", () => { marco.innerHTML = ""; });
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  })();
})();
