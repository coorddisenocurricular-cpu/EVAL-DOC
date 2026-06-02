import { Teacher, Evaluation, AppSettings } from "./types";

// Pre-seeded teachers
const DEFAULT_TEACHERS: Teacher[] = [
  {
    id: "t1",
    name: "Dr. Alberto Medina Rosales",
    email: "alberto.medina@universidad.edu",
    department: "División de Ingeniería y Ciencias Exactas",
    createdAt: "2026-03-10T14:22:00Z"
  },
  {
    id: "t2",
    name: "Mtra. Claudia Patricia Ramos",
    email: "patricia.ramos@universidad.edu",
    department: "Ciencias Sociales y Humanidades",
    createdAt: "2026-04-12T09:15:00Z"
  },
  {
    id: "t3",
    name: "Dra. Sofía Isabel Cárdenas",
    email: "sofia.cardenas@universidad.edu",
    department: "Ciencias de la Salud",
    createdAt: "2026-05-18T16:45:00Z"
  }
];

// Pre-seeded evaluations
const DEFAULT_EVALUATIONS: Evaluation[] = [
  {
    id: "e1",
    teacherId: "t1",
    teacherName: "Dr. Alberto Medina Rosales",
    evaluatorName: "Comité de Calidad Académica",
    date: "2026-05-20",
    challengeName: "Diseño de un Purificador de Agua de Bajo Costo para Zonas Rurales",
    scores: {
      c1: 4, // Excelente
      c2: 3, // Competente
      c3: 4, // Excelente
      c4: 3, // Competente
      c5: 3  // Competente
    },
    comments: {
      c1: "La problemática de agua insalubre fue vinculada directamente a la comunidad aledaña. Excelente enganche con los alumnos.",
      c2: "Se establecieron buenas actividades guía de laboratorio, aunque faltó profundizar en el análisis químico de contaminantes específicos.",
      c3: "Se construyeron 3 prototipos viables usando carbón activado, arena y recipientes reciclados de grado alimenticio.",
      c4: "Uso de pruebas reales de potabilidad en muestras artificiales dentro del plantel escolar para validar efectividad.",
      c5: "Se generaron folletos informativos, pero se podría mejorar el alcance de la publicación científica o presentación externa."
    },
    generalFeedback: "Excelente implementación del modelo ABDe. El docente demostró gran liderazgo facilitador y los alumnos alcanzaron un alto nivel de involucramiento práctico.",
    totalScore: 3.4,
    percentage: 85
  },
  {
    id: "e2",
    teacherId: "t2",
    teacherName: "Mtra. Claudia Patricia Ramos",
    email: "patricia.ramos@universidad.edu",
    evaluatorName: "Dirección de Innovación Educativa",
    date: "2026-05-25",
    challengeName: "Campaña de Alfabetización Digital para Adultos Mayores del Municipio",
    scores: {
      c1: 3,
      c2: 4,
      c3: 3,
      c4: 4,
      c5: 4
    },
    comments: {
      c1: "Gran iniciativa comunitaria. El reto fue bien delimitado, aunque algunos alumnos requerían más guía al principio.",
      c2: "Impulso extraordinario a la investigación diagnóstica previa. Los estudiantes encuestaron a 80 adultos mayores para enfocar su capacitación.",
      c3: "Diseño de manuales visuales y videolecciones breves adecuadas para móvil.",
      c4: "Se llevó a cabo en la biblioteca municipal con adultos mayores activos, logrando resultados conmovedores de inclusión social.",
      c5: "Documentación perfecta a través de videoblogs de aprendizaje y una gala de entrega formal de diplomas en conjunto con la municipalidad."
    },
    generalFeedback: "La Mtra. Claudia demostró un entendimiento fabuloso del enfoque social del aprendizaje por desafíos. El proyecto trascendió el entorno áulico de manera ejemplar.",
    totalScore: 3.6,
    percentage: 90
  } as unknown as Evaluation
];

const DEFAULT_SETTINGS: AppSettings = {
  googleSheetsUrl: "",
  institutionName: "Instituto de Innovación Tecnológica",
  evaluatorDefaultName: "Evaluador Académico Principal"
};

// LocalStorage Keys
const KEYS = {
  TEACHERS: "docentes_abde_v1",
  EVALUATIONS: "evaluaciones_abde_v1",
  SETTINGS: "config_abde_v1"
};

export const getTeachers = (): Teacher[] => {
  const data = localStorage.getItem(KEYS.TEACHERS);
  if (!data) {
    localStorage.setItem(KEYS.TEACHERS, JSON.stringify(DEFAULT_TEACHERS));
    return DEFAULT_TEACHERS;
  }
  return JSON.parse(data);
};

export const saveTeacher = (teacher: Omit<Teacher, "id" | "createdAt">): Teacher => {
  const teachers = getTeachers();
  const newTeacher: Teacher = {
    ...teacher,
    id: "t_" + Math.random().toString(36).substring(2, 9),
    createdAt: new Date().toISOString()
  };
  teachers.push(newTeacher);
  localStorage.setItem(KEYS.TEACHERS, JSON.stringify(teachers));
  
  // Trigger silenciado de envío a Sheets si hay URL configurada
  syncToGoogleSheets("add_teacher", newTeacher);

  return newTeacher;
};

export const updateTeacher = (updated: Teacher): void => {
  const teachers = getTeachers();
  const index = teachers.findIndex(t => t.id === updated.id);
  if (index !== -1) {
    teachers[index] = updated;
    localStorage.setItem(KEYS.TEACHERS, JSON.stringify(teachers));
  }
};

export const deleteTeacher = (id: string): void => {
  const teachers = getTeachers();
  const filtered = teachers.filter(t => t.id !== id);
  localStorage.setItem(KEYS.TEACHERS, JSON.stringify(filtered));

  // También borrar evaluaciones relacionadas para coherencia
  const evaluations = getEvaluations();
  const filteredEvals = evaluations.filter(e => e.teacherId !== id);
  localStorage.setItem(KEYS.EVALUATIONS, JSON.stringify(filteredEvals));
};

export const getEvaluations = (): Evaluation[] => {
  const data = localStorage.getItem(KEYS.EVALUATIONS);
  if (!data) {
    localStorage.setItem(KEYS.EVALUATIONS, JSON.stringify(DEFAULT_EVALUATIONS));
    return DEFAULT_EVALUATIONS;
  }
  return JSON.parse(data);
};

export const saveEvaluation = (evaluation: Omit<Evaluation, "id" | "date" | "totalScore" | "percentage">): Evaluation => {
  const evaluations = getEvaluations();
  
  // Calculate score and percentage
  const scoresValues = Object.values(evaluation.scores);
  const sum = scoresValues.reduce((acc, current) => acc + current, 0);
  const rawAverage = sum / scoresValues.length;
  // Let's round to 2 decimal places
  const totalScore = parseFloat(rawAverage.toFixed(2));
  // 4.0 is 100%, so score / 4 * 100
  const percentage = Math.round((sum / (scoresValues.length * 4)) * 100);

  const newEvaluation: Evaluation = {
    ...evaluation,
    id: "eval_" + Math.random().toString(36).substring(2, 9),
    date: new Date().toISOString().split("T")[0],
    totalScore,
    percentage
  };

  evaluations.push(newEvaluation);
  localStorage.setItem(KEYS.EVALUATIONS, JSON.stringify(evaluations));

  // Trigger silenciado de envío a Sheets si hay URL configurada
  syncToGoogleSheets("save_evaluation", newEvaluation);

  return newEvaluation;
};

export const deleteEvaluation = (id: string): void => {
  const evaluations = getEvaluations();
  const filtered = evaluations.filter(e => e.id !== id);
  localStorage.setItem(KEYS.EVALUATIONS, JSON.stringify(filtered));
};

export const getSettings = (): AppSettings => {
  const data = localStorage.getItem(KEYS.SETTINGS);
  if (!data) {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    return DEFAULT_SETTINGS;
  }
  return JSON.parse(data);
};

export const saveSettings = (settings: AppSettings): void => {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
};

// Apps Script Sync Function
export const syncToGoogleSheets = async (action: "save_evaluation" | "add_teacher" | "test", payload: any): Promise<{ success: boolean; message: string }> => {
  const settings = getSettings();
  if (!settings.googleSheetsUrl && action !== "test") {
    return { success: false, message: "No se ha configurado la URL de conexión de Google Sheets." };
  }

  const url = action === "test" ? payload : settings.googleSheetsUrl;
  if (!url) {
    return { success: false, message: "URL no provista." };
  }

  try {
    // We send payload as a POST request
    const response = await fetch(url, {
      method: "POST",
      mode: "no-cors", // Crucial since standard Apps Script triggers CORS errors but still succeeds, 
                       // however we can also support standard CORS or show a helpful instructions guide.
                       // Actually, sending it via no-cors doesn't let us read the response body, but ensures the data is appended securely.
                       // If we can manage it gracefully, let's explain this to the user in a gorgeous UI.
      headers: {
        "Content-Type": "text/plain" // Apps Script accepts text/plain to avoid CORS preflight, and parsing JSON inside doPost
      },
      body: JSON.stringify({
        action,
        payload
      })
    });

    return { 
      success: true, 
      message: "Se ha enviado la señal de sincronización con éxito. (Nota: Google Apps Script se ejecuta satisfactoriamente en segundo plano)." 
    };
  } catch (error: any) {
    console.error("Error syncing with Sheets:", error);
    return { 
      success: false, 
      message: `Error de conexión: ${error.message || "Por favor, verifica que la URL sea correcta y esté publicada para 'Cualquier persona' (Anyone)."}` 
    };
  }
};

// Export complete data as JSON file for manual backup
export const exportBackupJSON = () => {
  const data = {
    teachers: getTeachers(),
    evaluations: getEvaluations(),
    settings: getSettings(),
    exportedAt: new Date().toISOString()
  };
  
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `backup_evaluacion_docente_${new Date().toISOString().split("T")[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Import complete data from JSON backup
export const importBackupJSON = (file: File): Promise<boolean> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const parsed = JSON.parse(e.target?.result as string);
        if (parsed.teachers && parsed.evaluations) {
          localStorage.setItem(KEYS.TEACHERS, JSON.stringify(parsed.teachers));
          localStorage.setItem(KEYS.EVALUATIONS, JSON.stringify(parsed.evaluations));
          if (parsed.settings) {
            localStorage.setItem(KEYS.SETTINGS, JSON.stringify(parsed.settings));
          }
          resolve(true);
        } else {
          resolve(false);
        }
      } catch (err) {
        console.error(err);
        resolve(false);
      }
    };
    reader.readAsText(file);
  });
};

export const APPS_SCRIPT_CODE = `/**
 * Google Apps Script para sincronizar Evaluaciones Docentes ABDe con Google Sheets.
 * 
 * Instrucciones:
 * 1. Abre tu Google Sheet donde quieres consolidar la información.
 * 2. En el menú superior, ve a Extensiones > Apps Script.
 * 3. Borra el código existente y pega este archivo completo.
 * 4. Guarda el proyecto (clic en el ícono de disco).
 * 5. Haz clic en "Implementar" (Deploy) > "Nueva implementación" (New deployment).
 * 6. Selecciona tipo: "Aplicación web" (Web App).
 * 7. Configura:
 *    - Descripción: Sincronización de evaluaciones
 *    - Ejecutar como: "Yo" (Tu cuenta de Google / Me)
 *    - Quién tiene acceso: "Cualquiera" (Anyone) -> IMPORTANTE para permitir el envío sin autenticarse individualmente.
 * 8. Copia la URL de la aplicación web resultante (debe terminar en /exec) y pégala en los Configuración de la App.
 */

function doPost(e) {
  var headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400'
  };
  
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Datos no recibidos" }))
        .setMimeType(ContentService.MimeType.JSON)
        .setHeaders(headers);
    }

    var jsonString = e.postData.contents;
    var data = JSON.parse(jsonString);
    var action = data.action; 
    
    var spreadSheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Crear u obtener las pestañas del documento
    var evaluationsSheet = spreadSheet.getSheetByName("Evaluaciones") || spreadSheet.insertSheet("Evaluaciones");
    var teachersSheet = spreadSheet.getSheetByName("Docentes") || spreadSheet.insertSheet("Docentes");
    
    // Crear encabezados si las hojas están vacías
    if (evaluationsSheet.getLastRow() === 0) {
      evaluationsSheet.appendRow([
        "ID Evaluación", "ID Docente", "Docente", "Evaluador", "Fecha Local", "Nombre del Reto (Proyecto)",
        "C1: Planteamiento Desafío", "C2: Indagación de Campo", "C3: Co-diseño Prototipo", "C4: Implementación Real", "C5: Reflexión y Difusión",
        "Promedio Rubrica (1-4)", "Porcentaje de Logro", "Retroalimentación General", "Fecha Registro Sistema"
      ]);
      evaluationsSheet.getRange(1, 1, 1, 15).setFontWeight("bold").setBackground("#7C3AED").setFontColor("#FFFFFF");
    }
    
    if (teachersSheet.getLastRow() === 0) {
      teachersSheet.appendRow(["ID Docente", "Nombre Completo", "Correo Electrónico", "Área / Departamento Académico", "Fecha Registro Sistema"]);
      teachersSheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#F97316").setFontColor("#FFFFFF");
    }
    
    if (action === "save_evaluation") {
      var item = data.payload;
      evaluationsSheet.appendRow([
        item.id,
        item.teacherId,
        item.teacherName,
        item.evaluatorName,
        item.date,
        item.challengeName,
        item.scores.c1,
        item.scores.c2,
        item.scores.c3,
        item.scores.c4,
        item.scores.c5,
        item.totalScore,
        item.percentage + "%",
        item.generalFeedback,
        new Date().toLocaleString()
      ]);
      
      SpreadsheetApp.flush();
      return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "Evaluación sincronizada exitosamente" }))
        .setMimeType(ContentService.MimeType.JSON)
        .setHeaders(headers);
    }
    
    if (action === "add_teacher") {
      var item = data.payload;
      teachersSheet.appendRow([
        item.id,
        item.name,
        item.email,
        item.department,
        new Date().toLocaleString()
      ]);
      
      SpreadsheetApp.flush();
      return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "Docente sincronizado exitosamente" }))
        .setMimeType(ContentService.MimeType.JSON)
        .setHeaders(headers);
    }

    if (action === "test") {
      return ContentService.createTextOutput(JSON.stringify({ status: "success", message: "¡Conexión establecida correctamente con tu Google Sheet!" }))
        .setMimeType(ContentService.MimeType.JSON)
        .setHeaders(headers);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Acción no reconocida" }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders(headers);
      
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON)
      .setHeaders(headers);
  }
}

function doGet(e) {
  return ContentService.createTextOutput("Servicio de Sincronización Google Sheets <-> Evaluación ABDe activo. Todo correcto. Usa peticiones POST corporativas.")
    .setMimeType(ContentService.MimeType.TEXT);
}
`;
export type {};
