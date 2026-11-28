// Réplica del modelo financiero del Excel («ORIGEN» → «Flujo de Caja»).
// Reproduce el caso base (TIR 3,12 % y 8,70 %) y los casos de sensibilidad del informe.
window.MODELO = (() => {
  const BASE = {
    tarifa: 85000,        // COP por tonelada
    plataforma: 0.15,     // servicios de plataforma sobre el ingreso férreo
    demanda: 1,           // factor sobre la curva 1,2 → 4,0 Mt
    capex: 1,             // factor sobre el CAPEX de 1.857.902 millones
    costos: 1,            // factor sobre costos fijos y variables
    publico: 0.6,         // participación pública en el CAPEX
    tio: 0.11216,         // TIO real (CAPM: 7,1 % + 0,98 × 4,2 %)
  };
  const CAPEX = 1857.902, CT = 28.98, FIJOS = 72.97, VAR_T = 35800, IMP = 0.35, VIDA = 27;
  const REPARTO = [0.3, 0.4, 0.3];

  function flujos(p = {}) {
    const s = { ...BASE, ...p };
    const capex = CAPEX * s.capex, ct = CT * s.costos;
    const proyecto = [], privado = [];
    for (let i = 0; i < 30; i++) {
      let ebitda = 0;
      if (i >= 3) {
        const t = (1.2 + 2.8 * Math.min(i - 3, 9) / 9) * s.demanda; // millones de t
        const ingreso = t * s.tarifa * (1 + s.plataforma) / 1000;   // miles de millones
        const costo = (FIJOS + t * VAR_T / 1000) * s.costos;
        ebitda = ingreso - costo;
      }
      const ctFlujo = (i === 2 ? -ct : 0) + (i === 29 ? ct : 0);
      const dep = i >= 3 ? capex / VIDA : 0;
      const depPriv = i >= 3 ? capex * (1 - s.publico) / VIDA : 0;
      const obra = i < 3 ? capex * REPARTO[i] : 0;
      proyecto.push(ebitda - Math.max(0, IMP * (ebitda - dep)) - obra + ctFlujo);
      privado.push(ebitda - Math.max(0, IMP * (ebitda - depPriv)) - obra * (1 - s.publico) + ctFlujo);
    }
    return { proyecto, privado };
  }

  const vpn = (r, f) => f.reduce((a, x, i) => a + x / (1 + r) ** i, 0);
  function tir(f) {
    let lo = -0.5, hi = 1;
    if (vpn(lo, f) < 0) return NaN;
    for (let k = 0; k < 120; k++) { const m = (lo + hi) / 2; vpn(m, f) > 0 ? (lo = m) : (hi = m); }
    return (lo + hi) / 2;
  }
  // Relación B/C: valor presente de los flujos positivos / valor presente de la inversión.
  function bc(r, f) {
    let ben = 0, cost = 0;
    f.forEach((x, i) => { const v = x / (1 + r) ** i; v > 0 ? (ben += v) : (cost -= v); });
    return ben / cost;
  }
  function recuperacion(f, anio0 = 2030) {
    let acc = 0;
    for (let i = 0; i < f.length; i++) { acc += f[i]; if (acc >= 0) return anio0 + i; }
    return null;
  }
  return { BASE, flujos, vpn, tir, bc, recuperacion };
})();
