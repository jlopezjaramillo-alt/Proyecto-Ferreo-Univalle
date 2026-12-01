// Utilidades compartidas: DOM, formato de cifras, tooltip y un graficador SVG pequeño.
window.U = (() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const NS = "http://www.w3.org/2000/svg";

  function h(tag, attrs = {}, ...hijos) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v !== false && v != null) el.setAttribute(k, v === true ? "" : v);
    }
    for (const c of hijos.flat()) if (c != null && c !== false) el.append(c);
    return el;
  }
  function s(tag, attrs = {}, ...hijos) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") el.textContent = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else if (v != null && v !== false) el.setAttribute(k, v);
    }
    for (const c of hijos.flat()) if (c != null && c !== false) el.append(c);
    return el;
  }
  const svgDe = (markup) => { const t = document.createElement("template"); t.innerHTML = markup.trim(); return t.content.firstChild; };

  /* ---------- Formato (es-CO) ---------- */
  const nf = (d = 0) => new Intl.NumberFormat("es-CO", { minimumFractionDigits: d, maximumFractionDigits: d });
  const num = (v, d = 0) => nf(d).format(v).replace(/ /g, " ");
  // v en miles de millones. Desde 1.000 miles de millones (un billón) la cifra se expresa en billones.
  const billones = (v, d = 2) => (v < 0 ? "−" : "") + "$" + num(Math.abs(v) / 1000, d) + " billones";
  const millones = (v, conSigno = false) => {
    const m = Math.round(v * 1000);
    const txt = Math.abs(m) >= 1e6 ? billones(Math.abs(v)) : "$" + num(Math.abs(m)) + " millones";
    return (m < 0 ? "−" : conSigno && m > 0 ? "+" : "") + txt;
  };
  const millonesCorto = (v) => {
    const m = Math.round(v * 1000);
    if (Math.abs(m) >= 1e6) return billones(v);
    return (m < 0 ? "−" : "") + "$" + num(Math.abs(m)) + " M";
  };
  // Eje Y en miles de millones: si el rango llega al billón, todo el eje va en billones.
  const ejeMM = (max) => (v) => Math.abs(max) >= 1000 ? (v === 0 ? "0" : num(v / 1000, 1) + " bill.") : num(v) + " mil M";
  const pct = (v, d = 1) => (Number.isFinite(v) ? (v < 0 ? "−" : "") + num(Math.abs(v * 100), d) + " %" : "—");

  /* ---------- Tooltip ---------- */
  const tip = $("[data-tooltip]");
  function mostrarTip(html, x, y) {
    tip.innerHTML = html;
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    let left = x + 16, top = y + 16;
    if (left + r.width > innerWidth - 8) left = x - r.width - 16;
    if (top + r.height > innerHeight - 8) top = y - r.height - 16;
    tip.style.left = Math.max(8, left) + "px";
    tip.style.top = Math.max(8, top) + "px";
  }
  const ocultarTip = () => { tip.hidden = true; };
  const filaTip = (color, nombre, valor) => `<div class="fila"><span><i style="--c:${color}"></i>${nombre}</span><b>${valor}</b></div>`;

  /* ---------- Escalas ---------- */
  function ticks(min, max, n = 5) {
    const rango = max - min || 1;
    const paso0 = rango / n;
    const mag = 10 ** Math.floor(Math.log10(paso0));
    const paso = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((p) => rango / p <= n + 0.5);
    const out = [];
    const fin = Math.ceil(max / paso - 1e-9) * paso;
    for (let v = Math.floor(min / paso) * paso; v <= fin + 1e-9; v += paso) out.push(+v.toFixed(10));
    return out;
  }

  // Barra con el extremo de datos redondeado (4 px) y la base recta.
  function barra(x, y0, y1, w, r = 4) {
    const arriba = y1 < y0; const alto = Math.abs(y1 - y0);
    r = Math.min(r, alto, w / 2);
    if (alto < 0.5) return `M${x},${y0}h${w}`;
    return arriba
      ? `M${x},${y0}V${y1 + r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 + r}V${y0}Z`
      : `M${x},${y0}V${y1 - r}Q${x},${y1} ${x + r},${y1}H${x + w - r}Q${x + w},${y1} ${x + w},${y1 - r}V${y0}Z`;
  }

  /*
   * grafico(contenedor, cfg) — barras (apiladas o no) y líneas sobre un eje X de categorías.
   * cfg: { x: [...], series: [{nombre, color, tipo:'barra'|'linea', valores, pila?}], alto, fmtY,
   *        leyenda, tip(i) → html, alPasar(i|null), anotaciones: [{i, v, texto, clase, dy}], marcar: i }
   */
  function grafico(cont, cfg0) {
    let cfg = cfg0;
    const leyenda = h("div", { class: "leyenda" });
    const lienzo = h("div", { class: "anim-barras" });
    cont.replaceChildren(leyenda, lienzo);
    let fijo = null;

    function dibujar() {
      const W = Math.max(280, cont.clientWidth);
      const H = cfg.alto ? cfg.alto(W) : Math.round(Math.min(420, Math.max(260, W * 0.5)));
      const m = { t: 16, r: 12, b: 30, l: cfg.margenIzq || 58 };
      const iw = W - m.l - m.r, ih = H - m.t - m.b;
      const n = cfg.x.length, banda = iw / n;
      // dominio Y
      let min = 0, max = 0;
      const pilas = {};
      cfg.series.forEach((se) => se.valores.forEach((v, i) => {
        if (se.tipo === "barra" && se.pila) {
          const k = se.pila + ":" + i + (v < 0 ? "n" : "p");
          pilas[k] = (pilas[k] || 0) + v; min = Math.min(min, pilas[k]); max = Math.max(max, pilas[k]);
        } else { min = Math.min(min, v); max = Math.max(max, v); }
      }));
      if (cfg.minY != null) min = Math.min(min, cfg.minY);
      const tk = ticks(min, max, cfg.nTicks || 5);
      const y0d = tk[0], y1d = tk[tk.length - 1];
      const Y = (v) => m.t + ih - ((v - y0d) / (y1d - y0d)) * ih;
      const X = (i) => m.l + i * banda;

      const svg = s("svg", { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": cfg.titulo || "" });
      const eje = s("g", { class: "eje" });
      tk.forEach((t) => {
        eje.append(s("line", { x1: m.l, x2: W - m.r, y1: Y(t), y2: Y(t), class: t === 0 ? "cero" : "" }));
        eje.append(s("text", { x: m.l - 8, y: Y(t) + 4, "text-anchor": "end", text: cfg.fmtY ? cfg.fmtY(t) : num(t) }));
      });
      const paso = Math.ceil(n / Math.max(2, Math.floor(iw / 58)));
      cfg.x.forEach((x, i) => {
        if (i % paso === 0 || i === n - 1 && n - 1 - (Math.floor((n - 1) / paso) * paso) > paso / 2)
          eje.append(s("text", { x: X(i) + banda / 2, y: H - 8, "text-anchor": "middle", text: x }));
      });
      svg.append(eje);

      // barras
      const gb = s("g");
      const ancho = Math.max(2, Math.min(banda * (cfg.relleno || 0.62), 46));
      const nBarrasSueltas = cfg.series.filter((x) => x.tipo === "barra" && !x.pila).length;
      const acum = {};
      let kSuelta = 0;
      cfg.series.forEach((se) => {
        if (se.tipo !== "barra") return;
        const suelta = !se.pila;
        const w = suelta && nBarrasSueltas > 1 ? ancho / nBarrasSueltas : ancho;
        const off = suelta && nBarrasSueltas > 1 ? kSuelta * w : 0;
        se.valores.forEach((v, i) => {
          if (!v) return;
          const k = se.pila ? se.pila + ":" + i + (v < 0 ? "n" : "p") : null;
          const base = k ? acum[k] || 0 : 0;
          const tope = base + v;
          if (k) acum[k] = tope;
          const x = X(i) + (banda - ancho) / 2 + off;
          const gap = k && base !== 0 ? (v > 0 ? -1 : 1) : 0; // 2 px entre segmentos apilados
          gb.append(s("path", {
            d: barra(x, Y(base) + gap, Y(tope), w - (nBarrasSueltas > 1 && suelta ? 1 : 0), cfg.radio ?? 3),
            fill: se.colorPor ? se.colorPor(v, i) : se.color,
            class: "barra-svg" + (v < 0 ? " neg" : ""), "data-i": i, style: `--i:${i}`,
          }));
        });
        if (suelta) kSuelta++;
      });
      svg.append(gb);

      // líneas
      cfg.series.forEach((se) => {
        if (se.tipo !== "linea") return;
        const pts = se.valores.map((v, i) => [X(i) + banda / 2, Y(v)]);
        const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + "," + p[1].toFixed(1)).join("");
        if (se.area) svg.append(s("path", { d: d + `L${pts.at(-1)[0]},${Y(0)}L${pts[0][0]},${Y(0)}Z`, fill: se.color, opacity: 0.12 }));
        const p = s("path", { d, class: "serie-linea anim-linea", stroke: se.color });
        svg.append(p);
        requestAnimationFrame(() => { try { p.style.setProperty("--largo", p.getTotalLength()); } catch (e) {} });
      });

      // anotaciones
      (cfg.anotaciones || []).forEach((a) => {
        const x = X(a.i) + banda / 2, y = Y(a.v);
        if (a.punto) svg.append(s("circle", { cx: x, cy: y, r: 6, class: "marcador", stroke: a.color || "var(--tinta)" }));
        const ancla = a.ancla || (x > W - 140 ? "end" : x < m.l + 80 ? "start" : "middle");
        svg.append(s("text", { x: x + (a.dx || 0), y: y + (a.dy ?? -14), "text-anchor": ancla, class: "etq-svg " + (a.clase || ""), text: a.texto }));
      });

      const cursor = s("line", { class: "cursor-v", y1: m.t, y2: m.t + ih });
      svg.append(cursor);
      const capa = s("rect", { x: m.l, y: m.t, width: iw, height: ih, fill: "transparent", style: "cursor:crosshair" });
      svg.append(capa);

      const marcar = (i) => {
        if (i == null) { delete cont.dataset.hover; cursor.style.opacity = ""; return; }
        cont.dataset.hover = i;
        $$(".barra-svg", svg).forEach((b) => b.classList.toggle("on", +b.dataset.i === i));
        cursor.setAttribute("x1", X(i) + banda / 2); cursor.setAttribute("x2", X(i) + banda / 2);
        cursor.style.opacity = 0.5;
      };
      const idx = (e) => {
        const r = svg.getBoundingClientRect();
        return Math.max(0, Math.min(n - 1, Math.floor((e.clientX - r.left - m.l) / banda)));
      };
      capa.addEventListener("pointermove", (e) => {
        const i = idx(e); marcar(i);
        if (cfg.tip) mostrarTip(cfg.tip(i), e.clientX, e.clientY);
        cfg.alPasar && cfg.alPasar(i);
      });
      capa.addEventListener("pointerleave", () => {
        ocultarTip(); marcar(fijo);
        cfg.alPasar && cfg.alPasar(fijo, true);
      });
      lienzo.replaceChildren(svg);
      if (fijo != null) marcar(fijo);
    }

    function pintarLeyenda() {
      leyenda.replaceChildren(...(cfg.leyenda || cfg.series.filter((x) => x.nombre)).map((se) =>
        h("span", {}, h("i", { class: se.tipo === "linea" ? "ln" : "", style: `--c:${se.color}` }), se.nombre)));
      leyenda.hidden = cfg.sinLeyenda || false;
    }
    pintarLeyenda(); dibujar();
    let ancho = cont.clientWidth;
    new ResizeObserver(() => { if (Math.abs(cont.clientWidth - ancho) > 4) { ancho = cont.clientWidth; dibujar(); } }).observe(cont);
    return {
      actualizar(nuevo) { cfg = { ...cfg, ...nuevo }; pintarLeyenda(); dibujar(); },
      fijar(i) { fijo = i; dibujar(); },
    };
  }

  /* ---------- Contador animado ---------- */
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function contar(el, hasta, fmt, ms = 1400) {
    if (reducido) { el.textContent = fmt(hasta); return; }
    const t0 = performance.now();
    const paso = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      const e = 1 - Math.pow(1 - k, 4);
      el.textContent = fmt(hasta * e);
      if (k < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }

  const rangoPct = (input) => {
    const p = ((input.value - input.min) / (input.max - input.min)) * 100;
    input.style.setProperty("--p", p + "%");
  };

  return { $, $$, h, s, svgDe, num, millones, millonesCorto, billones, ejeMM, pct, mostrarTip, ocultarTip, filaTip, grafico, contar, reducido, rangoPct, barra };
})();
