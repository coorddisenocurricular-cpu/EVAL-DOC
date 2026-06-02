import React, { useState, useEffect } from "react";
import { Teacher, Evaluation, DEFAULT_RUBRIC, AppSettings } from "../types";
import { saveEvaluation, getSettings } from "../utils";
import { ClipboardCheck, Sparkles, User, Award, ShieldAlert, CheckCircle2, ChevronRight, MessageSquareCode } from "lucide-react";
import { motion } from "motion/react";

interface RubricEvaluationProps {
  teachers: Teacher[];
  selectedTeacher?: Teacher | null;
  onSuccess: () => void;
  onCancel?: () => void;
}

export default function RubricEvaluation({ teachers, selectedTeacher, onSuccess, onCancel }: RubricEvaluationProps) {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [evaluatorName, setEvaluatorName] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [challengeName, setChallengeName] = useState("");
  
  // Scores state: criterionId -> score (1 to 4)
  const [scores, setScores] = useState<Record<string, number>>({
    c1: 3,
    c2: 3,
    c3: 3,
    c4: 3,
    c5: 3,
  });

  // Comments state per criterion
  const [comments, setComments] = useState<Record<string, string>>({
    c1: "",
    c2: "",
    c3: "",
    c4: "",
    c5: "",
  });

  const [generalFeedback, setGeneralFeedback] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Load settings and init
  useEffect(() => {
    const s = getSettings();
    setSettings(s);
    setEvaluatorName(s.evaluatorDefaultName || "");
  }, []);

  // Update teacherId when prop changes
  useEffect(() => {
    if (selectedTeacher) {
      setTeacherId(selectedTeacher.id);
    } else if (teachers.length > 0) {
      setTeacherId(teachers[0].id);
    }
  }, [selectedTeacher, teachers]);

  // Calculate live scores
  const scoreArray = Object.values(scores) as number[];
  const sum = scoreArray.reduce((acc: number, val: number) => acc + val, 0);
  const average = parseFloat((sum / scoreArray.length).toFixed(2));
  const maxPossible = scoreArray.length * 4;
  const percentage = Math.round((sum / maxPossible) * 100);

  // Performance category description
  const getPerformanceTag = (pct: number) => {
    if (pct >= 90) return { label: "Sobresaliente (A+)", color: "text-emerald-400 border-emerald-500/30 bg-emerald-950/20" };
    if (pct >= 75) return { label: "Competente / Destacado (A)", color: "text-violet-400 border-brand-purple/30 bg-brand-purple/10" };
    if (pct >= 55) return { label: "En Desarrollo (B)", color: "text-amber-400 border-amber-500/30 bg-amber-950/20" };
    return { label: "Nivel Inicial / Requiere Apoyo (C)", color: "text-red-400 border-red-500/30 bg-red-950/20" };
  };

  const performance = getPerformanceTag(percentage);

  const handleScoreSelect = (criterionId: string, levelScore: number) => {
    setScores(prev => ({
      ...prev,
      [criterionId]: levelScore
    }));
  };

  const handleCommentChange = (criterionId: string, value: string) => {
    setComments(prev => ({
      ...prev,
      [criterionId]: value
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!teacherId) {
      setErrorMsg("Debe seleccionar un docente para evaluar.");
      return;
    }
    if (!challengeName.trim()) {
      setErrorMsg("Por favor, describe el Reto o Proyecto de Aprendizaje Basado en Desafíos (ABDe) evaluado.");
      return;
    }
    if (!evaluatorName.trim()) {
      setErrorMsg("El nombre del evaluador es obligatorio.");
      return;
    }

    const currentTeacher = teachers.find(t => t.id === teacherId);
    if (!currentTeacher) {
      setErrorMsg("Docente seleccionado no válido.");
      return;
    }

    try {
      saveEvaluation({
        teacherId,
        teacherName: currentTeacher.name,
        evaluatorName: evaluatorName.trim(),
        challengeName: challengeName.trim(),
        scores,
        comments,
        generalFeedback: generalFeedback.trim()
      });

      setSuccessMsg(`¡Evaluación de ${currentTeacher.name} guardada y calculada correctamente!`);
      
      // Reset some inputs but keep evaluator name
      setChallengeName("");
      setScores({ c1: 3, c2: 3, c3: 3, c4: 3, c5: 3 });
      setComments({ c1: "", c2: "", c3: "", c4: "", c5: "" });
      setGeneralFeedback("");

      setTimeout(() => {
        setSuccessMsg("");
        onSuccess();
      }, 2500);
    } catch (err: any) {
      setErrorMsg(`Error al procesar evaluación: ${err.message || err.toString()}`);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 animate-fade-in" id="nueva-evaluacion-form">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-brand-orange/15 text-brand-orange rounded-xl border border-brand-orange/20">
            <ClipboardCheck size={26} />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-sans text-slate-100 tracking-tight">Nueva Evaluación Docente</h1>
            <p className="text-xs text-brand-gray mt-0.5">Modelo Pedagógico de Aprendizaje Basado en Desafíos (ABDe)</p>
          </div>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-brand-black hover:bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold hover:border-slate-700 transition cursor-pointer min-h-[44px]"
          >
            Volver
          </button>
        )}
      </div>

      {/* Grid Inputs Generales + Floating Live Indicators */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: General Fields (8 cols) */}
        <div className="xl:col-span-8 bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 space-y-6 shadow-xl">
          <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 border-b border-brand-purple/10 pb-3">
            <User size={18} className="text-brand-violet" />
            Datos de la Sesión / Proyecto
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Docente a Evaluar */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Docente Académico
              </label>
              {selectedTeacher ? (
                <div className="w-full px-4 py-3 bg-brand-black/80 border border-brand-purple/40 rounded-xl text-brand-violet font-medium text-sm flex items-center gap-2 min-h-[44px]">
                  <CheckCircle2 size={16} className="text-brand-orange" />
                  <span>{selectedTeacher.name}</span>
                </div>
              ) : (
                <select
                  value={teacherId}
                  id="eval-docente-select"
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="w-full px-4 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm min-h-[44px]"
                >
                  <option value="" disabled>-- Elige un docente --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.department})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Evaluador */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Nombre del Evaluador
              </label>
              <input
                type="text"
                value={evaluatorName}
                id="evaluator-name-input"
                onChange={(e) => setEvaluatorName(e.target.value)}
                placeholder="Ej. Coordinador de Innovación Académica"
                className="w-full px-4 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm min-h-[44px]"
              />
            </div>
          </div>

          {/* Nombre del Reto */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Desafío Práctico / Nombre del Proyecto del Alumno
            </label>
            <input
              type="text"
              value={challengeName}
              id="challenge-name-input"
              onChange={(e) => setChallengeName(e.target.value)}
              placeholder="Ej. Reducción de Huella de Carbono Escolar o Reciclaje de Metales en el Campus"
              className="w-full px-4 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm min-h-[44px]"
            />
            <p className="text-[11px] text-brand-gray mt-1.5">
              Describe brevemente el objeto del reto o desafío implementado. El modelo ABDe se evalúa en relación con la conducción pedagógica de este reto.
            </p>
          </div>
        </div>

        {/* Right Side: Floating Score Board (4 cols) */}
        <div className="xl:col-span-4 bg-brand-dark p-6 rounded-2xl border-2 border-brand-purple/30 shadow-2xl relative overflow-hidden xl:sticky xl:top-6">
          {/* Decorative blur element */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-brand-purple/10 rounded-full blur-2xl pointer-events-none" />
          
          <h2 className="text-base font-bold text-slate-100 flex items-center gap-2 mb-4 border-b border-brand-purple/10 pb-2">
            <Award size={18} className="text-brand-orange" />
            Resultados ABDe en Vivo
          </h2>

          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="bg-brand-black p-3.5 rounded-xl border border-slate-800 text-center">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Promedio Rubrica</span>
              <span className="text-2xl font-mono font-bold text-brand-violet mt-1 block">
                {average.toFixed(2)} <span className="text-xs text-slate-500">/ 4.0</span>
              </span>
            </div>
            <div className="bg-brand-black p-3.5 rounded-xl border border-slate-800 text-center">
              <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Porcentaje</span>
              <span className="text-2xl font-mono font-bold text-brand-orange mt-1 block">
                {percentage}%
              </span>
            </div>
          </div>

          {/* Progress bar container */}
          <div className="mb-5 bg-brand-black border border-slate-800 rounded-full h-4 overflow-hidden relative p-[2px]">
            <div 
              className="h-full rounded-full transition-all duration-300"
              style={{ 
                width: `${percentage}%`,
                backgroundImage: "linear-gradient(to right, var(--color-brand-purple), var(--color-brand-orange))"
              }}
            />
          </div>

          <div className={`p-4 rounded-xl border ${performance.color} transition-all duration-200 text-center mb-5`}>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Rango de Logro</span>
            <span className="text-xs font-bold">{performance.label}</span>
          </div>

          {/* Quick Stats list */}
          <div className="space-y-2 text-xs font-mono text-slate-400 mb-6">
            <div className="flex justify-between">
              <span>Criterios evaluados:</span>
              <span className="text-slate-200">{scoreArray.length} / 5</span>
            </div>
            <div className="flex justify-between">
              <span>Puntajes asignados:</span>
              <span className="text-slate-200">({scoreArray.join(", ")})</span>
            </div>
            <div className="flex justify-between">
              <span>Puntuación bruta:</span>
              <span className="text-slate-200">{sum} de {maxPossible} pts</span>
            </div>
          </div>

          <hr className="border-brand-purple/10 mb-5" />

          <button
            type="submit"
            id="save-eval-submit-btn"
            className="w-full py-3.5 bg-brand-purple hover:bg-brand-violet text-white font-bold rounded-xl text-sm transition shadow-lg shadow-brand-purple/20 cursor-pointer min-h-[44px] flex items-center justify-center gap-2"
          >
            <Sparkles size={16} />
            Guardar Evaluación
          </button>

          {successMsg && (
            <div className="mt-4 p-3 bg-brand-success/15 border border-brand-success/40 rounded-xl text-emerald-300 text-center text-xs font-semibold animate-fade-in flex items-center gap-2 justify-center">
              <CheckCircle2 size={14} className="animate-bounce" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="mt-4 p-3 bg-red-900/30 border border-red-700/50 rounded-xl text-red-200 text-center text-xs font-semibold animate-fade-in">
              {errorMsg}
            </div>
          )}
        </div>
      </div>

      {/* RUBRIC QUESTIONS BLOCK */}
      <div className="space-y-8">
        <div className="border-l-4 border-brand-orange pl-3">
          <h2 className="text-xl font-bold text-slate-100 font-sans tracking-tight">Rúbrica de Evaluación ABDe</h2>
          <p className="text-xs text-brand-gray mt-1">
            Revisa detenidamente cada reactivo y asocia el nivel correspondiente reflejado en el desempeño del docente.
          </p>
        </div>

        {DEFAULT_RUBRIC.map((criterion, blockIndex) => {
          const activeScore = scores[criterion.id] || 3;
          return (
            <div 
              key={criterion.id} 
              className="bg-brand-dark rounded-2xl border border-brand-purple/20 overflow-hidden shadow-lg transition-all duration-300 hover:border-brand-purple/40"
              id={`rubric-block-${criterion.id}`}
            >
              {/* Criterion Title bar */}
              <div className="p-5 md:p-6 bg-brand-black/50 border-b border-brand-purple/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-slate-900 text-brand-orange text-xs font-mono font-bold rounded border border-brand-orange/20">
                      Criterio {blockIndex + 1}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-slate-100 font-sans leading-tight">
                      {criterion.title}
                    </h3>
                  </div>
                  <p className="text-xs text-brand-gray leading-relaxed">
                    {criterion.description}
                  </p>
                </div>

                {/* Score badge next to title */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs text-slate-400 font-semibold font-mono">Calificación:</span>
                  <span className="w-10 h-10 flex items-center justify-center bg-brand-purple/20 text-brand-violet rounded-full font-mono font-bold border border-brand-purple/30 text-lg">
                    {activeScore}
                  </span>
                </div>
              </div>

              {/* Levels Grid - responsive 1, 2, or 4 columns */}
              <div className="p-5 md:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {criterion.levels.map((level) => {
                  const isSelected = activeScore === level.score;
                  return (
                    <div
                      key={level.score}
                      onClick={() => handleScoreSelect(criterion.id, level.score)}
                      id={`level-button-${criterion.id}-${level.score}`}
                      className={`p-4 rounded-xl border text-left cursor-pointer transition duration-300 relative select-none flex flex-col justify-between min-h-[160px] ${
                        isSelected 
                          ? "bg-brand-purple/10 border-brand-purple shadow-md shadow-brand-purple/5" 
                          : "bg-brand-black/40 border-slate-800 hover:border-slate-700 hover:bg-brand-black/70"
                      }`}
                    >
                      {/* Top row */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs font-mono border ${
                            isSelected 
                              ? "bg-brand-purple text-white border-brand-purple" 
                              : "bg-brand-black text-slate-400 border-slate-700"
                          }`}>
                            {level.score}
                          </span>
                          {isSelected && (
                            <span className="text-[10px] font-bold text-brand-orange bg-brand-orange/10 px-2 py-0.5 rounded border border-brand-orange/25 uppercase">
                              Seleccionado
                            </span>
                          )}
                        </div>
                        <h4 className={`text-xs font-bold ${isSelected ? "text-brand-violet" : "text-slate-300"}`}>
                          {level.title}
                        </h4>
                      </div>

                      {/* Detail text */}
                      <p className="text-[11px] text-brand-gray mt-3 leading-relaxed grow">
                        {level.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* Specific Comments Section */}
              <div className="px-5 pb-5 md:px-6 md:pb-6 pt-0 border-t border-brand-purple/5 bg-brand-black/10">
                <div className="flex items-start gap-2.5 mt-4">
                  <span className="p-1.5 bg-brand-black border border-slate-800 rounded-lg text-brand-gray mt-1">
                    <MessageSquareCode size={14} />
                  </span>
                  <div className="grow">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                      Observaciones / Evidencias específicas de este criterio (Opcional)
                    </label>
                    <textarea
                      value={comments[criterion.id] || ""}
                      onChange={(e) => handleCommentChange(criterion.id, e.target.value)}
                      placeholder={`Ej. Evidencia demostrada para el Criterio ${blockIndex + 1}: el docente coordinó...`}
                      className="w-full p-3 bg-brand-black border border-slate-800 rounded-xl text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition resize-y min-h-[64px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* FINAL FEEDBACK BLOCK */}
      <div className="bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 shadow-xl space-y-4">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2 border-b border-brand-purple/10 pb-3">
          <Sparkles size={18} className="text-brand-orange" />
          Plan de Mejora y Retroalimentación General del Docente
        </h2>
        <div>
          <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
            Comentarios Conclusivos y Recomendaciones de Capacitación ABDe
          </label>
          <textarea
            value={generalFeedback}
            id="general-feedback-textarea"
            onChange={(e) => setGeneralFeedback(e.target.value)}
            placeholder="Introduce la retroalimentación final integral. Considera sugerir cursos del catálogo ABDe, metodologías ágiles de diseño de productos, o mentoría de co-diseño basada en los resultados..."
            rows={4}
            className="w-full p-4 bg-brand-black border border-slate-700 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition resize-y min-h-[100px]"
          />
        </div>
      </div>

      {/* Bottom Save bar */}
      <div className="flex items-center justify-between bg-brand-black/40 border border-slate-800 p-4 rounded-xl">
        <span className="text-xs text-brand-gray font-mono">
          Al pulsar guardar, la evaluación se registrará localmente y se sincronizará con Google Sheets si la URL está activa.
        </span>
        <button
          type="submit"
          id="save-eval-bottom-btn"
          className="px-6 py-3 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold rounded-xl text-sm transition shadow-lg shadow-brand-orange/20 cursor-pointer min-h-[44px]"
        >
          Guardar Evaluación Docente
        </button>
      </div>
    </form>
  );
}
