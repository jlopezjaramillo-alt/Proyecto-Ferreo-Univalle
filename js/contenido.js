// Todo el contenido de la web vive aquí. Cambia textos y datos en este archivo
// y la página se actualiza sola, sin tocar el HTML.
// AVISO: lo que hay ahora es PROVISIONAL, solo para ver la estructura.

window.PROYECTO = {
  provisional: true,
  titulo: "Nombre del proyecto",
  resumen:
    "Una frase que explique qué problema resuelve el proyecto y para quién. Aquí irá el resumen real en cuanto tengamos el enunciado.",
  asignatura: "Asignatura · Universidad",
  equipo: ["Johan", "Integrante 2", "Integrante 3"],
  fecha: "Curso 2026–2027",

  fases: [
    {
      id: "problema",
      nombre: "Planteamiento del problema",
      corto: "Problema",
      objetivo: "Qué está fallando hoy, a quién le afecta y por qué merece la pena resolverlo.",
      tipo: "comparar",
      datos: {
        antes: {
          titulo: "Situación actual",
          puntos: [
            "Proceso manual que consume varias horas por semana",
            "La información está repartida en hojas sueltas",
            "Nadie tiene una visión completa del estado",
          ],
        },
        despues: {
          titulo: "Con el proyecto",
          puntos: [
            "El proceso se automatiza y tarda minutos",
            "Una única fuente de datos para todo el equipo",
            "Un panel muestra el estado en tiempo real",
          ],
        },
      },
    },
    {
      id: "investigacion",
      nombre: "Investigación y marco teórico",
      corto: "Investigación",
      objetivo: "Lo que ya se sabe del tema, qué soluciones existen y qué les falta.",
      tipo: "hallazgos",
      datos: [
        { titulo: "Estado del arte", texto: "Resumen de los trabajos y soluciones existentes que se revisaron, y en qué se diferencian del nuestro." },
        { titulo: "Entrevistas a usuarios", texto: "Qué se aprendió hablando con las personas afectadas: sus quejas, sus atajos y lo que de verdad necesitan." },
        { titulo: "Conceptos clave", texto: "Las ideas y teorías en las que se apoya el proyecto, explicadas en una o dos frases cada una." },
        { titulo: "Hueco detectado", texto: "Lo que ninguna solución actual cubre y que justifica este proyecto." },
      ],
    },
    {
      id: "diseno",
      nombre: "Diseño de la solución",
      corto: "Diseño",
      objetivo: "Cómo se organiza la solución: sus piezas y cómo se comunican entre sí.",
      tipo: "diagrama",
      datos: [
        { titulo: "Usuario", texto: "Quién usa el sistema y qué necesita hacer en cada visita." },
        { titulo: "Interfaz", texto: "Las pantallas por las que pasa el usuario y las decisiones de diseño detrás de ellas." },
        { titulo: "Lógica", texto: "Las reglas que procesan la información y toman decisiones." },
        { titulo: "Datos", texto: "Dónde se guarda la información y cómo se estructura." },
      ],
    },
    {
      id: "desarrollo",
      nombre: "Desarrollo e implementación",
      corto: "Desarrollo",
      objetivo: "Cómo se construyó, semana a semana, y qué decisiones cambiaron por el camino.",
      tipo: "cronologia",
      datos: [
        { etiqueta: "Semana 1", titulo: "Arranque", texto: "Reparto de tareas, herramientas elegidas y primer prototipo en papel." },
        { etiqueta: "Semana 3", titulo: "Primer prototipo", texto: "Versión mínima que ya hace lo esencial, probada con dos usuarios." },
        { etiqueta: "Semana 5", titulo: "Cambio de rumbo", texto: "Las pruebas mostraron un problema y se rediseñó una parte clave." },
        { etiqueta: "Semana 7", titulo: "Versión completa", texto: "Todas las funciones integradas y la documentación al día." },
        { etiqueta: "Semana 9", titulo: "Pulido final", texto: "Correcciones, rendimiento y preparación de la entrega." },
      ],
    },
    {
      id: "resultados",
      nombre: "Pruebas y resultados",
      corto: "Resultados",
      objetivo: "Qué se midió, cómo, y qué dicen los números.",
      tipo: "grafica",
      datos: {
        unidad: "minutos",
        metricas: [
          { nombre: "Tiempo por tarea", unidad: "min", antes: 42, despues: 9 },
          { nombre: "Errores por semana", unidad: "errores", antes: 15, despues: 3 },
          { nombre: "Satisfacción", unidad: "/ 10", antes: 4.8, despues: 8.6 },
        ],
      },
    },
    {
      id: "conclusiones",
      nombre: "Conclusiones y siguientes pasos",
      corto: "Conclusiones",
      objetivo: "Qué objetivos se cumplieron, qué se aprendió y hacia dónde puede crecer.",
      tipo: "objetivos",
      datos: {
        objetivos: [
          { texto: "Reducir el tiempo del proceso a la mitad", cumplido: true },
          { texto: "Centralizar toda la información", cumplido: true },
          { texto: "Validar con al menos 10 usuarios", cumplido: true },
          { texto: "Versión para móvil", cumplido: false },
        ],
        siguientes: [
          "Llevar la solución a más equipos",
          "Añadir una versión para móvil",
          "Medir el impacto durante un semestre completo",
        ],
      },
    },
  ],
};
