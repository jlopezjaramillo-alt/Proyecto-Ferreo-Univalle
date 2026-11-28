# Corredor Férreo Norte del Valle – Buenaventura · web de presentación

Web interactiva para sustentar la evaluación financiera del Corredor Férreo Logístico de Exportación Norte del Valle – Buenaventura (Universidad del Valle, sede Zarzal, 2026). Es HTML, CSS y JavaScript sin dependencias: basta con abrir `index.html`.

## Capítulos

1. **Inicio**: mapa del corredor con el tren en movimiento y las 4 plataformas.
2. **Mercado**: el problema, la demanda año a año y tren frente a camión.
3. **Factibilidad**: los 3 tramos, las plataformas, la flota y los requisitos legales.
4. **Inversión**: desglose del CAPEX y estructura APP.
5. **Flujo de caja**: resultados operativos, flujo y recuperación, rentabilidad y TIO.
6. **Simulador**: recalcula los 30 años del flujo con cualquier supuesto.
7. **Proceso**: los 11 sprints y sus actividades.
8. **Impactos**: económico, social, ambiental y conclusión.

## De dónde salen los datos

- `js/series.js`: las series anuales de la hoja «Flujo de Caja» del Excel y las actividades del informe de sprints.
- `js/modelo.js`: réplica de las fórmulas del Excel. Reproduce la TIR (3,12 % y 8,70 %), el VPN, la relación B/C, la recuperación y los casos del análisis de sensibilidad.

Si cambian los supuestos del Excel, hay que regenerar `js/series.js` y revisar las constantes de `js/modelo.js`.

## Presentar

Pulsa **P** (o el botón *Presentar*) para pantalla completa; las flechas ← → pasan de capítulo y **Esc** sale.

## Skills de diseño

En `.claude/skills/` están instaladas `impeccable`, `taste-skill` y `emil-design-eng`.
