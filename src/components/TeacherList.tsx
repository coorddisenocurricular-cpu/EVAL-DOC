import React, { useState } from "react";
import { Evaluation, Teacher, DEFAULT_RUBRIC } from "../types";
import { deleteEvaluation } from "../utils";
import { Search, Calendar, User, Award, ClipboardCheck, Trash2, ChevronDown, ChevronUp, Printer, FileText, CheckCircle2, MessageSquare, Briefcase } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TeacherListProps {
  evaluations: Evaluation[];
  teachers: Teacher[];
  onRefresh: () => void;
}

export default function TeacherList({ evaluations, teachers, onRefresh }: TeacherListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [expandedEvalId, setExpandedEvalId] = useState<string | null>(null);

  // Filter evaluations based on searches
  const filteredEvaluations = evaluations.filter(e => {
    const matchesSearch = 
      e.teacherName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.challengeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.evaluatorName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTeacher = selectedTeacherId ? e.teacherId === selectedTeacherId : true;
    
    return matchesSearch && matchesTeacher;
  });

  const handleDelete = (id: string, teacherName: string) => {
    if (confirm(`¿Estás seguro de que deseas eliminar permanentemente la evaluación del docente "${teacherName}"?`)) {
      deleteEvaluation(id);
      onRefresh();
    }
  };

  const getPerformanceStyle = (percentage: number) => {
    if (percentage >= 90) return { bg: "bg-emerald-500/10", border: "border-emerald-500/30", text: "text-emerald-400" };
    if (percentage >= 75) return { bg: "bg-brand-purple/10", border: "border-brand-purple/30", text: "text-brand-violet" };
    if (percentage >= 55) return { bg: "bg-amber-500/10", border: "border-amber-500/30", text: "text-amber-400" };
    return { bg: "bg-red-500/10", border: "border-red-500/30", text: "text-red-400" };
  };

  const toggleExpand = (id: string) => {
    setExpandedEvalId(prev => (prev === id ? null : id));
  };

  const handlePrint = (e: React.MouseEvent, evalId: string) => {
    e.stopPropagation();
    // A clean print dynamic window for printing the evaluation sheet
    const evaluation = evaluations.find(item => item.id === evalId);
    if (!evaluation) return;

    const teacher = teachers.find(t => t.id === evaluation.teacherId);
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Por favor habilita las ventanas emergentes (popups) para poder imprimir la boleta de resultados.");
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Reporte de Evaluación ABDe - ${evaluation.teacherName}</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
            body {
              font-family: 'Inter', sans-serif;
              color: #1e293b;
              margin: 40px;
              line-height: 1.5;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #7c3aed;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .title {
              font-size: 24px;
              font-weight: 700;
              margin: 0;
              color: #0f172a;
            }
            .subtitle {
              font-size: 14px;
              color: #64748b;
              margin: 5px 0 0;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              margin-bottom: 30px;
              background-color: #f8fafc;
              padding: 20px;
              border-radius: 8px;
              border: 1px solid #e2e8f0;
            }
            .meta-item {
              font-size: 13px;
            }
            .meta-label {
              font-weight: 600;
              color: #475569;
            }
            .score-card {
              display: flex;
              align-items: center;
              justify-content: space-around;
              background-color: #faf5ff;
              border: 1px solid #ddd6fe;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 35px;
            }
            .score-box {
              text-align: center;
            }
            .score-value {
              font-size: 28px;
              font-weight: 700;
              color: #6d28d9;
            }
            .score-desc {
              font-size: 11px;
              color: #64748b;
              text-transform: uppercase;
              letter-spacing: 1px;
              margin-top: 5px;
            }
            .criterion-block {
              margin-bottom: 25px;
              padding-bottom: 20px;
              border-bottom: 1px solid #f1f5f9;
            }
            .criterion-title {
              font-weight: 700;
              font-size: 15px;
              color: #0f172a;
              margin: 0 0 8px 0;
            }
            .criterion-meta {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 8px;
            }
            .criterion-score-badge {
              background-color: #7c3aed;
              color: white;
              padding: 3px 10px;
              border-radius: 20px;
              font-size: 12px;
              font-weight: bold;
            }
            .criterion-text {
              font-size: 13px;
              color: #334155;
              background-color: #f8fafc;
              padding: 12px;
              border-radius: 6px;
              border-left: 3px solid #7c3aed;
              margin-top: 5px;
            }
            .criterion-comment {
              margin-top: 8px;
              font-size: 12px;
              color: #475569;
              font-style: italic;
              background-color: #fffbeb;
              padding: 10px;
              border-radius: 6px;
              border-left: 3px solid #f59e0b;
            }
            .feedback-section {
              background-color: #f0fdf4;
              border: 1px solid #bbf7d0;
              padding: 20px;
              border-radius: 8px;
              margin-top: 35px;
            }
            .feedback-title {
              font-weight: bold;
              font-size: 14px;
              color: #14532d;
              margin-bottom: 8px;
            }
            .feedback-text {
              font-size: 13px;
              color: #166534;
            }
            .print-footer {
              margin-top: 60px;
              text-align: center;
              font-size: 11px;
              color: #94a3b8;
              border-top: 1px solid #f1f5f9;
              padding-top: 15px;
              display: flex;
              justify-content: space-between;
            }
            .signatures {
              margin-top: 80px;
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 150px;
              text-align: center;
            }
            .signature-line {
              border-top: 1px solid #94a3b8;
              padding-top: 10px;
              font-size: 12px;
              color: #475569;
            }
            @media print {
              body { margin: 20px; }
              button { display: none; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="no-print" style="text-align: right; margin-bottom: 20px;">
            <button onclick="window.print()" style="background-color: #7c3aed; color: white; border: none; padding: 10px 20px; font-weight: bold; border-radius: 6px; cursor: pointer;">
              Imprimir Reporte
            </button>
          </div>
          <div class="header">
            <h1 class="title">Evaluación Docente ABDe</h1>
            <p class="subtitle">Aprendizaje Basado en Desafíos • Reporte de Resultados Oficial</p>
          </div>

          <div class="meta-grid">
            <div class="meta-item">
              <span class="meta-label">Docente Evaluado:</span> ${evaluation.teacherName}
            </div>
            <div class="meta-item">
              <span class="meta-label">Evaluador Académico:</span> ${evaluation.evaluatorName}
            </div>
            <div class="meta-item">
              <span class="meta-label">Área / Departamento:</span> ${teacher ? teacher.department : "Académico"}
            </div>
            <div class="meta-item">
              <span class="meta-label">Fecha de Evaluación:</span> ${evaluation.date}
            </div>
            <div class="meta-item" style="grid-column: span 2;">
              <span class="meta-label">Desafío / Reto Conducido:</span> "${evaluation.challengeName}"
            </div>
          </div>

          <div class="score-card">
            <div class="score-box">
              <div class="score-value">${evaluation.totalScore.toFixed(2)}</div>
              <div class="score-desc">Promedio Obtenido</div>
            </div>
            <div class="score-box" style="border-left: 1px solid #ddd6fe; border-right: 1px solid #ddd6fe; padding: 0 40px;">
              <div class="score-value">${evaluation.percentage}%</div>
              <div class="score-desc">Nivel de Logro</div>
            </div>
            <div class="score-box">
              <div class="score-value" style="font-size: 18px; color: #f97316;">
                ${evaluation.percentage >= 90 ? "Sobresaliente" : evaluation.percentage >= 75 ? "Competente" : evaluation.percentage >= 55 ? "En Desarrollo" : "Inicial"}
              </div>
              <div class="score-desc">Estatus Final</div>
            </div>
          </div>

          <h3 style="border-bottom: 1px solid #7c3aed; padding-bottom: 5px; color: #7c3aed; font-size: 16px;">Dimensiones Evaluadas</h3>

          ${DEFAULT_RUBRIC.map((c, i) => {
            const scoreVal = evaluation.scores[c.id] || 3;
            const levelInfo = c.levels.find(l => l.score === scoreVal);
            const critComment = evaluation.comments[c.id];
            return `
              <div class="criterion-block">
                <div class="criterion-meta">
                  <h4 class="criterion-title">Criterio ${i+1}: ${c.title}</h4>
                  <span class="criterion-score-badge">Calificación: ${scoreVal} / 4</span>
                </div>
                <div class="criterion-text">
                  <strong>${levelInfo ? levelInfo.title : "Nivel"}</strong>: ${levelInfo ? levelInfo.description : ""}
                </div>
                ${critComment ? `
                  <div class="criterion-comment">
                    <strong>Observaciones:</strong> "${critComment}"
                  </div>
                ` : ""}
              </div>
            `;
          }).join("")}

          ${evaluation.generalFeedback ? `
            <div class="feedback-section">
              <div class="feedback-title">Plan de Mejora y Retroalimentación General del Evaluador</div>
              <div class="feedback-text">${evaluation.generalFeedback}</div>
            </div>
          ` : ""}

          <div class="signatures">
            <div class="signature-line">
              Firma del Evaluador<br>
              <strong>${evaluation.evaluatorName}</strong>
            </div>
            <div class="signature-line">
              Firma del Docente<br>
              <strong>${evaluation.teacherName}</strong>
            </div>
          </div>

          <div class="print-footer">
            <span>Generado automáticamente el ${new Date().toLocaleDateString()}</span>
            <span>Sistema de Evaluación Docente ABDe</span>
          </div>
          <script>
            window.onload = function() {
              // Auto triggering print dialog
              window.print();
            }
          </script>
        </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="space-y-6 animate-fade-in" id="evaluaciones-section">
      
      {/* Filtering Toolbar */}
      <div className="bg-brand-dark p-4 rounded-xl border border-brand-purple/10 flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
            <Search size={18} />
          </span>
          <input
            type="text"
            placeholder="Buscar por docente, reto o evaluador..."
            className="w-full pl-10 pr-4 py-2.5 bg-brand-black border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet text-sm min-h-[44px]"
            value={searchTerm}
            id="evals-search-input"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto shrink-0 justify-end">
          <span className="text-xs text-brand-gray hidden lg:inline font-semibold">Filtrar por Docente:</span>
          <select
            value={selectedTeacherId}
            id="evals-filter-teacher-select"
            onChange={(e) => setSelectedTeacherId(e.target.value)}
            className="w-full md:w-60 px-3 py-2.5 bg-brand-black border border-slate-800 rounded-xl text-slate-200 text-xs focus:outline-none focus:border-brand-violet transition min-h-[44px] appearance-none"
          >
            <option value="">-- Todos los Docentes --</option>
            {teachers.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Table / Expandable Cards Layout */}
      {filteredEvaluations.length === 0 ? (
        <div className="text-center py-16 bg-brand-dark border border-slate-800 rounded-2xl">
          <ClipboardCheck size={48} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-400 font-medium text-sm">No se encontraron evaluaciones registradas.</p>
          <p className="text-brand-gray text-xs mt-1">
            {searchTerm || selectedTeacherId 
              ? "Prueba modificando tus filtros de búsqueda actual." 
              : "Crea una nueva evaluación pulsando el botón de Evaluar en el panel superior."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEvaluations.map((evaluation) => {
            const isExpanded = expandedEvalId === evaluation.id;
            const style = getPerformanceStyle(evaluation.percentage);
            const teacherObj = teachers.find(t => t.id === evaluation.teacherId);
            
            return (
              <div 
                key={evaluation.id}
                className="bg-brand-dark rounded-2xl border border-brand-purple/10 overflow-hidden transition-all duration-300 hover:border-brand-purple/20 shadow-lg"
                id={`eval-item-${evaluation.id}`}
              >
                {/* Summary Row */}
                <div 
                  onClick={() => toggleExpand(evaluation.id)}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer select-none bg-brand-dark hover:bg-brand-dark/80 transition"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="px-2.5 py-0.5 bg-slate-900 border border-slate-800 text-slate-400 font-mono text-[10px] uppercase rounded">
                        Evaluación
                      </span>
                      <span className="text-xs text-brand-gray flex items-center gap-1">
                        <Calendar size={12} /> {evaluation.date}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-100 text-base md:text-lg flex items-center gap-2">
                      {evaluation.teacherName}
                    </h3>

                    {teacherObj && (
                      <span className="text-xs text-brand-violet font-semibold block">
                        {teacherObj.department}
                      </span>
                    )}

                    <p className="text-xs text-brand-gray flex items-center gap-1.5 line-clamp-1">
                      <Briefcase size={12} className="text-brand-orange" />
                      Reto: <span className="text-slate-300 font-medium italic">"{evaluation.challengeName}"</span>
                    </p>
                  </div>

                  {/* Actions / Metrics Panel */}
                  <div className="flex items-center justify-between md:justify-end gap-4 border-t border-slate-900 md:border-0 pt-3 md:pt-0">
                    
                    {/* Score badge indicator */}
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="block text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-none">PUNTUACIÓN</span>
                        <span className="text-base font-mono font-bold text-slate-100 mt-0.5 block">
                          {evaluation.totalScore.toFixed(2)}/4.0
                        </span>
                      </div>
                      
                      <div className={`px-3 py-2 rounded-xl text-center border ${style.bg} ${style.border} shrink-0`}>
                        <span className="block text-[8px] font-bold text-slate-400 leading-none">LOGRO</span>
                        <span className={`text-sm font-mono font-bold ${style.text} mt-0.5 block`}>
                          {evaluation.percentage}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => handlePrint(e, evaluation.id)}
                        id={`print-eval-btn-${evaluation.id}`}
                        className="p-2.5 bg-brand-black hover:bg-slate-900 border border-slate-800 text-brand-gray hover:text-white rounded-xl transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                        title="Imprimir boleta o guardar en PDF"
                      >
                        <Printer size={16} />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDelete(evaluation.id, evaluation.teacherName);
                        }}
                        id={`delete-eval-btn-${evaluation.id}`}
                        className="p-2.5 bg-brand-black hover:bg-red-500/10 border border-slate-800 text-slate-500 hover:text-red-400 rounded-xl transition cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                        title="Eliminar reporte"
                      >
                        <Trash2 size={16} />
                      </button>
                      
                      <div className="text-brand-gray p-1 shrink-0 ml-1">
                        {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                      </div>
                    </div>

                  </div>
                </div>

                {/* Expanded Grid Report Sheet */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="overflow-hidden border-t border-slate-900 bg-brand-black/45"
                    >
                      <div className="p-6 border-b border-brand-purple/5 space-y-6">
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs bg-slate-950/40 p-4 rounded-xl border border-slate-800">
                          <div>
                            <span className="text-slate-500 block mb-1">Evaluador:</span>
                            <span className="text-slate-200 font-semibold flex items-center gap-1">
                              <User size={12} className="text-brand-purple" /> {evaluation.evaluatorName}
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block mb-1">Proyecto Evaluado:</span>
                            <span className="text-slate-200 font-semibold italic">
                              "{evaluation.challengeName}"
                            </span>
                          </div>
                          <div>
                            <span className="text-slate-500 block mb-1">Modelo de Evaluación:</span>
                            <span className="text-brand-orange font-bold font-mono">
                              ABDe Modelo Desafíos
                            </span>
                          </div>
                        </div>

                        {/* Visual Breakdown header */}
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-slate-100 flex items-center gap-1.5 border-b border-brand-purple/10 pb-2">
                            <FileText size={15} className="text-brand-orange" />
                            Glose de Criterios (Rubric Assessment)
                          </h4>

                          <div className="space-y-4">
                            {DEFAULT_RUBRIC.map((c, i) => {
                              const scoreVal = evaluation.scores[c.id] || 3;
                              const levelInfo = c.levels.find(lvl => lvl.score === scoreVal);
                              const criterionComment = evaluation.comments[c.id];

                              return (
                                <div key={c.id} className="p-4 bg-brand-dark border border-slate-800 rounded-xl space-y-2.5">
                                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                    <div className="flex items-center gap-2">
                                      <span className="w-5 h-5 rounded-full bg-brand-purple/20 text-brand-violet text-[10px] font-mono font-bold flex items-center justify-center border border-brand-purple/30 shrink-0">
                                        {i + 1}
                                      </span>
                                      <span className="font-bold text-xs text-slate-200 leading-tight">
                                        {c.title}
                                      </span>
                                    </div>
                                    <span className="px-2.5 py-1 bg-brand-purple text-white text-[11px] font-bold font-mono rounded-lg self-start">
                                      {scoreVal} / 4
                                    </span>
                                  </div>

                                  {/* Progress Visualizer bar */}
                                  <div className="w-full bg-slate-900/50 h-2 rounded-full overflow-hidden border border-slate-950">
                                    <div 
                                      className="bg-brand-violet h-full rounded-full" 
                                      style={{ width: `${(scoreVal / 4) * 100}%` }}
                                    />
                                  </div>

                                  <div className="text-xs text-brand-gray mt-1 p-2.5.5 rounded-lg border-l-2 border-brand-violet pl-2.5">
                                    <span className="font-semibold text-slate-300">{levelInfo ? levelInfo.title : "Nivel"}: </span>
                                    <span>{levelInfo ? levelInfo.description : ""}</span>
                                  </div>

                                  {criterionComment && (
                                    <div className="text-xs text-brand-gray bg-amber-500/5 border-l-2 border-brand-orange p-2.5 rounded flex items-start gap-1.5 mt-2">
                                      <MessageSquare size={13} className="text-brand-orange shrink-0 mt-0.5" />
                                      <p className="italic">
                                        <span className="font-semibold not-italic text-slate-400 uppercase text-[9px] tracking-wide block mb-0.5">Observación del criterio:</span>
                                        "{criterionComment}"
                                      </p>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* General Feedback Area */}
                        {evaluation.generalFeedback && (
                          <div className="p-4 bg-brand-purple/5 border border-brand-purple/20 rounded-xl space-y-2">
                            <h5 className="text-xs font-bold text-slate-200 flex items-center gap-1">
                              <CheckCircle2 size={13} className="text-emerald-400" />
                              Plan de Desarrollo y Conclusión General
                            </h5>
                            <p className="text-xs text-brand-gray leading-relaxed font-sans mt-1">
                              {evaluation.generalFeedback}
                            </p>
                          </div>
                        )}

                        {/* Direct action links */}
                        <div className="flex justify-end gap-2 text-xs pt-2">
                          <button
                            onClick={(e) => handlePrint(e, evaluation.id)}
                            id={`report-detail-print-${evaluation.id}`}
                            className="px-4 py-2 bg-brand-orange hover:bg-brand-orange-hover text-white rounded-xl font-bold transition flex items-center gap-1.5 cursor-pointer min-h-[44px]"
                          >
                            <Printer size={14} />
                            Imprimir Reporte Completo
                          </button>
                        </div>

                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
