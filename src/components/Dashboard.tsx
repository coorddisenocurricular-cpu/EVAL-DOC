import React from "react";
import { Evaluation, Teacher, DEFAULT_RUBRIC } from "../types";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from "recharts";
import { Award, GraduationCap, ClipboardCheck, TrendingUp, Sparkles, BookOpen, BarChart3, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface DashboardProps {
  evaluations: Evaluation[];
  teachers: Teacher[];
}

export default function Dashboard({ evaluations, teachers }: DashboardProps) {
  
  // Calculate general stats
  const totalEvaluations = evaluations.length;
  const totalTeachers = teachers.length;
  
  const globalAverage = totalEvaluations > 0 
    ? parseFloat((evaluations.reduce((acc, current) => acc + current.totalScore, 0) / totalEvaluations).toFixed(2))
    : 0;
    
  const globalPercentage = totalEvaluations > 0
    ? Math.round((evaluations.reduce((acc, current) => acc + current.percentage, 0) / totalEvaluations))
    : 0;

  // Calculate averages per criterion
  const criterionStats = DEFAULT_RUBRIC.map((criterion, index) => {
    const scoresForCrit = evaluations.map(e => e.scores[criterion.id] || 0).filter(s => s > 0);
    const average = scoresForCrit.length > 0 
      ? parseFloat((scoresForCrit.reduce((acc, value) => acc + value, 0) / scoresForCrit.length).toFixed(2))
      : 3.0; // Fallback helper if empty
      
    return {
      name: criterion.shortTitle,
      fullName: criterion.title,
      id: criterion.id,
      key: `C${index + 1}`,
      average: average,
      percentage: Math.round((average / 4) * 100)
    };
  });

  // Calculate evaluations per department
  const departmentCounts: Record<string, number> = {};
  evaluations.forEach(e => {
    // Locate teacher details to fetch department
    const teacher = teachers.find(t => t.id === e.teacherId);
    if (teacher) {
      departmentCounts[teacher.department] = (departmentCounts[teacher.department] || 0) + 1;
    }
  });

  let topDepartment = "Ninguno";
  let maxCount = 0;
  Object.entries(departmentCounts).forEach(([dept, count]) => {
    if (count > maxCount) {
      maxCount = count;
      topDepartment = dept;
    }
  });

  // Sort teachers by score to find outstanding ones
  const teacherPerformance: Record<string, { name: string, totalScore: number, count: number, email: string }> = {};
  evaluations.forEach(e => {
    if (!teacherPerformance[e.teacherId]) {
      const teacherObj = teachers.find(t => t.id === e.teacherId);
      teacherPerformance[e.teacherId] = {
        name: e.teacherName,
        email: teacherObj?.email || "",
        totalScore: 0,
        count: 0
      };
    }
    teacherPerformance[e.teacherId].totalScore += e.totalScore;
    teacherPerformance[e.teacherId].count += 1;
  });

  const topTeachersList = Object.entries(teacherPerformance)
    .map(([id, stats]) => ({
      id,
      name: stats.name,
      email: stats.email,
      average: parseFloat((stats.totalScore / stats.count).toFixed(2)),
      percentage: Math.round(((stats.totalScore / stats.count) / 4) * 100),
      count: stats.count
    }))
    .sort((a, b) => b.average - a.average)
    .slice(0, 3); // Get top 3

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-section">
      
      {/* 4 Cards Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* KPI: Total Evaluations */}
        <div className="bg-brand-dark p-5 rounded-2xl border border-brand-purple/10 flex items-center gap-4 shadow-lg overflow-hidden relative">
          <div className="absolute top-0 right-0 w-16 h-16 bg-brand-purple/5 rounded-full blur-xl pointer-events-none" />
          <div className="p-3 bg-brand-purple/20 text-brand-violet rounded-xl border border-brand-purple/20">
            <ClipboardCheck size={24} />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Evaluaciones</span>
            <span className="text-3xl font-mono font-bold text-slate-100">{totalEvaluations}</span>
            <span className="text-[10px] text-brand-gray block mt-0.5">Registros consolidados</span>
          </div>
        </div>

        {/* KPI: Total Docentes */}
        <div className="bg-brand-dark p-5 rounded-2xl border border-brand-purple/10 flex items-center gap-4 shadow-lg overflow-hidden relative">
          <div className="absolute top-0 right-0 w-16 h-16 bg-brand-orange/5 rounded-full blur-xl pointer-events-none" />
          <div className="p-3 bg-brand-orange/20 text-brand-orange rounded-xl border border-brand-orange/20">
            <GraduationCap size={24} />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Docentes</span>
            <span className="text-3xl font-mono font-bold text-slate-100">{totalTeachers}</span>
            <span className="text-[10px] text-brand-gray block mt-0.5">Perfiles registrados</span>
          </div>
        </div>

        {/* KPI: Promedio Desempeño */}
        <div className="bg-brand-dark p-5 rounded-2xl border border-brand-purple/10 flex items-center gap-4 shadow-lg overflow-hidden relative">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/10">
            <TrendingUp size={24} />
          </div>
          <div>
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Desempeño Promedio</span>
            <span className="text-3xl font-mono font-bold text-emerald-400">
              {globalPercentage}%
            </span>
            <span className="text-[10px] text-brand-gray block mt-0.5">{globalAverage.toFixed(2)} / 4.0 de la rúbrica</span>
          </div>
        </div>

        {/* KPI: Top Division */}
        <div className="bg-brand-dark p-5 rounded-2xl border border-brand-purple/10 flex items-center gap-4 shadow-lg overflow-hidden relative">
          <div className="absolute top-0 right-0 w-16 h-16 bg-pink-500/5 rounded-full blur-xl pointer-events-none" />
          <div className="p-3 bg-pink-500/20 text-pink-400 rounded-xl border border-pink-500/10">
            <BookOpen size={24} />
          </div>
          <div className="overflow-hidden grow">
            <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Área Más Evaluada</span>
            <span className="text-sm font-bold text-slate-100 truncate mt-1 block leading-normal">
              {topDepartment}
            </span>
            <span className="text-[10px] text-brand-gray block mt-0.5">Consolida {maxCount} actas</span>
          </div>
        </div>

      </div>

      {totalEvaluations === 0 ? (
        <div className="bg-brand-dark rounded-2xl p-8 border border-brand-purple/10 text-center shadow-xl space-y-4">
          <BarChart3 size={48} className="mx-auto text-slate-600 animate-pulse" />
          <div className="max-w-md mx-auto space-y-1.5">
            <h3 className="font-bold text-slate-200 text-base">Dashboard Estadístico en Pausa</h3>
            <p className="text-xs text-brand-gray">
              Se requiere registrar evaluaciones con docentes reales para poder estructurar los gráficos del modelo pedagógico ABDe.
            </p>
          </div>
          <p className="text-xs text-brand-purple font-mono">
            * Se han incluido un par de evaluaciones mockups de demostración inicial pre-sembradas en tu almacenamiento local. Si fueron borradas, agrega docentes para activar de nuevo.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Criterion analytics Chart (7 cols) */}
          <div className="lg:col-span-7 bg-brand-dark p-6 rounded-2xl border border-brand-purple/10 shadow-xl space-y-6">
            <div className="border-l-4 border-brand-purple pl-3">
              <h3 className="text-lg font-bold text-slate-100 font-sans tracking-tight">Análisis por Dimensión ABDe</h3>
              <p className="text-xs text-brand-gray mt-0.5">Puntuación promedio de la rúbrica por parámetro de aprendizaje (máx. 4.0)</p>
            </div>

            {/* Render the Recharts Bar diagram */}
            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={criterionStats} margin={{ top: 10, right: 10, left: -25, bottom: 10 }}>
                  <CartesianGrid stroke="#1e1b4b" strokeDasharray="3 3" opacity={0.15} />
                  <XAxis 
                    dataKey="key" 
                    stroke="#94a3b8" 
                    fontSize={11} 
                    tickLine={false} 
                  />
                  <YAxis 
                    stroke="#94a3b8" 
                    fontSize={11} 
                    domain={[0, 4]} 
                    tickCount={5}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(124, 58, 237, 0.05)" }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-slate-950 p-3.5 border border-brand-purple/30 rounded-xl shadow-2xl text-xs space-y-1.5 max-w-xs">
                            <p className="font-bold text-slate-100">{data.key}: {data.fullName}</p>
                            <p className="text-brand-violet font-semibold font-mono">Promedio: {data.average} / 4.0</p>
                            <p className="text-brand-orange font-semibold font-mono">Nivel de Logro: {data.percentage}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="average" radius={[6, 6, 0, 0]} maxBarSize={48}>
                    {criterionStats.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index % 2 === 0 ? "var(--color-brand-purple)" : "var(--color-brand-violet)"} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* List labels descriptor of abbreviations */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] text-brand-gray font-mono pt-4 border-t border-brand-purple/5">
              {criterionStats.map((item, index) => (
                <div key={item.id} className="flex items-start gap-2">
                  <span className="px-1.5 py-0.5 bg-slate-950 text-brand-orange font-bold rounded">
                    {item.key}
                  </span>
                  <span className="leading-snug">
                    <strong>{item.name}:</strong> Promedio de <span className="text-slate-300 font-semibold">{item.average}</span>
                  </span>
                </div>
              ))}
            </div>

          </div>

          {/* Top Educators & range lists (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Outstanding Educators */}
            <div className="bg-brand-dark p-6 rounded-2xl border border-brand-purple/10 shadow-xl space-y-5">
              <div className="border-l-4 border-brand-orange pl-3">
                <h3 className="text-base font-bold text-slate-100 font-sans tracking-tight flex items-center gap-2">
                  <Sparkles size={16} className="text-brand-orange animate-bounce" />
                  Docentes Sobresalientes ABDe
                </h3>
                <p className="text-xs text-brand-gray mt-0.5">Educadores con los mejores promedios generales.</p>
              </div>

              {topTeachersList.length === 0 ? (
                <p className="text-xs text-brand-gray">Cargando educadores...</p>
              ) : (
                <div className="space-y-4">
                  {topTeachersList.map((teacher, index) => {
                    const rankStr = index === 0 ? "🥇" : index === 1 ? "🥈" : "🥉";
                    return (
                      <div 
                        key={teacher.id}
                        className="p-3 bg-brand-black/45 border border-slate-900 rounded-xl flex items-center justify-between gap-3"
                      >
                        <div className="space-y-1 overflow-hidden">
                          <h4 className="text-xs font-bold text-slate-200 truncate flex items-center gap-1.5">
                            <span className="text-sm">{rankStr}</span>
                            {teacher.name}
                          </h4>
                          <span className="text-[10px] text-brand-gray block truncate font-mono">
                            {teacher.email}
                          </span>
                        </div>
                        
                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold font-mono text-emerald-400 block">
                            {teacher.percentage}%
                          </span>
                          <span className="text-[9px] text-brand-gray font-mono block">
                            Prom: {teacher.average}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Recommendations advisory */}
            <div className="bg-brand-dark p-5 rounded-2xl border border-slate-800 flex items-start gap-3.5 shadow-lg">
              <div className="p-2 bg-slate-950 border border-slate-800 text-brand-purple rounded-xl shrink-0">
                <AlertCircle size={20} />
              </div>
              <div className="space-y-1.5 text-xs">
                <h4 className="font-bold text-slate-200">Alertas y Sugerencias de Capacitación</h4>
                <p className="text-brand-gray leading-relaxed">
                  Basados en el promedio ponderado, el criterio con menor puntaje consolidated requiere atención especial. Considera enfocar tus próximos talleres metodológicos en esta área de oportunidad.
                </p>
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}
