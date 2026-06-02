export interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  createdAt: string;
}

export interface RubricLevel {
  score: number; // 1 to 4
  title: string;
  description: string;
}

export interface RubricCriterion {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  levels: RubricLevel[];
}

export interface Evaluation {
  id: string;
  teacherId: string;
  teacherName: string;
  evaluatorName: string;
  date: string;
  challengeName: string; // Nombre del Reto o Proyecto
  scores: Record<string, number>; // e.g. { c1: 4, c2: 3, ... }
  comments: Record<string, string>; // Comentarios por criterio (opcional)
  generalFeedback: string;
  totalScore: number; // Promedio (1.0 - 4.0)
  percentage: number; // Porcentaje de logro (0 - 100%)
}

export interface AppSettings {
  googleSheetsUrl: string; // URL de Google Apps Script Web App
  institutionName: string;
  evaluatorDefaultName: string;
}

export const DEFAULT_RUBRIC: RubricCriterion[] = [
  {
    id: "c1",
    title: "Planteamiento del Desafío e Idea General (Big Idea)",
    shortTitle: "Planteamiento del Desafío",
    description: "Determina si el docente plantea una idea general auténtica y relevante, facilitando que los estudiantes co-diseñen un desafío retador, motivador y con impacto real en su entorno.",
    levels: [
      {
        score: 1,
        title: "Insuficiente / Inicial",
        description: "El docente asigna un problema tradicional y cerrado sin vinculación real. Los estudiantes no participan en la definición ni comprenden la relevancia social de la idea general."
      },
      {
        score: 2,
        title: "En Desarrollo",
        description: "El docente presenta una idea general real, pero el desafío está predeterminado por él de manera rígida. Hay poca apertura para que los estudiantes adapten el reto a su contexto local."
      },
      {
        score: 3,
        title: "Competente",
        description: "El docente facilita un proceso estructurado para identificar la idea general y co-diseñar el desafío de forma activa con los estudiantes. El reto es pertinente, claro, y demuestra viabilidad."
      },
      {
        score: 4,
        title: "Excelente / Destacado",
        description: "El docente inspira y guía un co-diseño profundo donde el desafío surge de una problemática del entorno real con alto impacto social o ambiental. Los estudiantes asumen el liderazgo total del reto."
      }
    ]
  },
  {
    id: "c2",
    title: "Preguntas y Actividades Guía (Indagación Activa)",
    shortTitle: "Proceso de Indagación",
    description: "Evalúa cómo el docente guía la formulación de preguntas esenciales y estructura las actividades de investigación científica o técnica para fundamentar conceptualmente el desafío.",
    levels: [
      {
        score: 1,
        title: "Insuficiente / Inicial",
        description: "Se pasa directo a la acción sin un proceso formal de investigación o planteamiento de preguntas. La indagación es nula o se limita a fuentes superficiales."
      },
      {
        score: 2,
        title: "En Desarrollo",
        description: "El docente proporciona la lista de preguntas y recursos guía de forma pasiva. Los estudiantes investigan de manera mecánica sin desarrollar el pensamiento crítico ni debatir alternativas."
      },
      {
        score: 3,
        title: "Competente",
        description: "El docente acompaña a los estudiantes en la formulación de preguntas esenciales y actividades guía de investigación. Fomenta el uso de bases de datos confiables y la síntesis estructurada de información."
      },
      {
        score: 4,
        title: "Excelente / Destacado",
        description: "El docente domina la facilitación socrática; los estudiantes proponen un riguroso plan de indagación multidisciplinario, consultando a expertos externos y validando científicamente cada supuesto."
      }
    ]
  },
  {
    id: "c3",
    title: "Co-diseño y Prototipado de Soluciones Creativas",
    shortTitle: "Diseño de la Solución",
    description: "Mide el acompañamiento brindado en el proceso de ideación, selección y desarrollo técnico o social de la solución mediante prototipos viables, sustentables e innovadores.",
    levels: [
      {
        score: 1,
        title: "Insuficiente / Inicial",
        description: "La propuesta de solución es obvia, poco trabajada o no cuenta con un prototipo o plan mínimo de viabilidad. No se fomenta la creatividad en el aula."
      },
      {
        score: 2,
        title: "En Desarrollo",
        description: "Se desarrolla una solución tradicional basada de forma exclusiva en la teoría de clase. El prototipo es conceptual y no recibe críticas constructivas ni pruebas iniciales."
      },
      {
        score: 3,
        title: "Competente",
        description: "El docente guía un proceso estructurado de lluvia de ideas y selección de alternativas utilizando criterios de viabilidad. Los estudiantes generan prototipos funcionales (maquetas, planes de acción, apps, etc.)."
      },
      {
        score: 4,
        title: "Excelente / Destacado",
        description: "El docente fomenta soluciones altamente creativas, disruptivas y multidisciplinarias. El prototipo es testeado intensamente y optimizado basándose en retroalimentación del grupo y de usuarios finales."
      }
    ]
  },
  {
    id: "c4",
    title: "Implementación en Contexto Real y Validación",
    shortTitle: "Implementación y Validación",
    description: "Evalúa el nivel de fomento a la prueba o puesta en marcha de la solución en un escenario real o simulado controlado para verificar su efectividad de forma objetiva.",
    levels: [
      {
        score: 1,
        title: "Insuficiente / Inicial",
        description: "La solución jamás sale del papel ni se implementa. No existen métricas ni indicadores para evaluar si respondía o no al desafío propuesto."
      },
      {
        score: 2,
        title: "En Desarrollo",
        description: "La solución se presenta únicamente ante el docente en el aula. Se simula una validación teórica breve sin interacción formal con el público o beneficiario objetivo."
      },
      {
        score: 3,
        title: "Competente",
        description: "La solución es implementada en un entorno real o simulado realista (comunidad escolar, sector público, etc.). Se recopilan datos cuantitativos o cualitativos básicos sobre el desempeño de la solución."
      },
      {
        score: 4,
        title: "Excelente / Destacado",
        description: "La solución se implementa de manera completa y sostenible en el entorno real beneficiando activamente a la comunidad elegida. Los estudiantes recogen datos rigurosos y evalúan el impacto con métricas precisas."
      }
    ]
  },
  {
    id: "c5",
    title: "Reflexión, Documentación y Difusión Multidisciplinaria",
    shortTitle: "Reflexión e Impacto",
    description: "Determina si el docente promueve la reflexión profunda sobre el aprendizaje de los fracasos y aciertos, la documentación rigurosa de todo el trayecto y la publicación creativa de resultados.",
    levels: [
      {
        score: 1,
        title: "Insuficiente / Inicial",
        description: "El proyecto termina en un reporte plano. No se realizan actividades de reflexión metacognitiva sobre lo aprendido o el rol del trabajo colaborativo."
      },
      {
        score: 2,
        title: "En Desarrollo",
        description: "Se realiza un reporte escrito estándar y una exposición escolar estándar. Hay una reflexión grupal superficial y centrada solo en la calificación final."
      },
      {
        score: 3,
        title: "Competente",
        description: "El docente planifica dinámicas de reflexión formal (bitácoras, portafolios de evidencias). Los estudiantes documentan el proceso de forma estructurada y difunden la solución a través de medios públicos o escolares."
      },
      {
        score: 4,
        title: "Excelente / Destacado",
        description: "El docente consolida un portafolio multimedia de alto nivel enfocado en el aprendizaje reflexivo del error. Los estudiantes publican y defienden los resultados de forma profesional ante la comunidad y actores clave del sector civil o empresarial."
      }
    ]
  }
];
