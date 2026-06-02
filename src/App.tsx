import React, { useState, useEffect } from "react";
import { Teacher, Evaluation, AppSettings } from "./types";
import { getTeachers, getEvaluations, getSettings } from "./utils";
import TeacherForm from "./components/TeacherForm";
import RubricEvaluation from "./components/RubricEvaluation";
import TeacherList from "./components/TeacherList";
import AppsScriptSettings from "./components/AppsScriptSettings";
import Dashboard from "./components/Dashboard";

import { 
  BarChart3, 
  GraduationCap, 
  ClipboardCheck, 
  History, 
  Settings, 
  BookOpen, 
  GraduationCap as CapIcon,
  CheckCircle,
  Clock,
  ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [evaluations, setEvaluations] = useState<Evaluation[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  
  const [activeTab, setActiveTab] = useState<"dashboard" | "teachers" | "evaluate" | "evaluations" | "settings">("dashboard");
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);

  // Sync data on load
  const loadData = () => {
    setTeachers(getTeachers());
    setEvaluations(getEvaluations());
    setSettings(getSettings());
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectTeacherForEval = (teacher: Teacher) => {
    setSelectedTeacher(teacher);
    setActiveTab("evaluate");
  };

  const handleEvalSuccess = () => {
    loadData();
    setSelectedTeacher(null);
    setActiveTab("evaluations");
  };

  // Nav buttons metadata
  const navItems = [
    { id: "dashboard", label: "Dashboard", desc: "Estadísticas ABDe", icon: BarChart3 },
    { id: "teachers", label: "Docentes", desc: "Administrar perfiles", icon: GraduationCap },
    { id: "evaluate", label: "Evaluar Docente", desc: "Rúbrica de Desafíos", icon: ClipboardCheck },
    { id: "evaluations", label: "Historial", desc: "Resultados y Boletas", icon: History },
    { id: "settings", label: "Configuración", desc: "Conexión a Sheets", icon: Settings },
  ] as const;

  return (
    <div className="layout-container bg-[#08050D] text-slate-100 min-h-screen font-sans" id="app-root">
      
      {/* HEADER SECTION (CSS Grid - Row 1) */}
      <header className="bg-brand-dark/95 border-b border-brand-purple/20 sticky top-0 z-40 backdrop-blur-md px-4 sm:px-6 md:px-8 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-purple to-brand-orange flex items-center justify-center text-white shadow-lg shadow-brand-purple/20 shrink-0">
            <CapIcon size={22} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-bold font-sans tracking-tight text-white">
                Evaluación Docente ABDe
              </h1>
              <span className="px-1.5 py-0.5 bg-brand-orange/20 text-brand-orange border border-brand-orange/25 rounded text-[9px] font-mono font-black uppercase">
                Challenge Model
              </span>
            </div>
            <p className="text-[10px] text-brand-gray truncate max-w-[250px] sm:max-w-xs md:max-w-md font-mono">
              🏥 Campus: {settings?.institutionName || "Instituto de Innovación Tecnológica"}
            </p>
          </div>
        </div>

        {/* Global Connection status or Local storage stats */}
        <div className="flex items-center gap-3 bg-brand-black/50 border border-slate-800/80 px-3 py-1.5 rounded-xl font-mono text-[10px] text-brand-gray shrink-0 select-none">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-success opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-success"></span>
          </span>
          <span>AUTÓNOMO</span>
          <span className="text-slate-700">|</span>
          <span className="text-zinc-400">
            Sheets: {settings?.googleSheetsUrl ? "Enlazado ✅" : "Nube inactiva (Local) 📁"}
          </span>
        </div>
      </header>

      {/* CORE FRAMEWORK (CSS Grid - Row 2) */}
      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 md:py-8 space-y-8 min-h-[calc(100vh-140px)]">
        
        {/* Navigation Rail for Mobile & Desktop (Auto-Responsive Layout Grid) */}
        <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 border-b border-brand-purple/5 pb-4" id="main-navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== "evaluate") setSelectedTeacher(null);
                }}
                id={`nav-${item.id}`}
                className={`p-3.5 rounded-2xl border text-left transition duration-300 relative overflow-hidden select-none cursor-pointer flex flex-col justify-between min-h-[84px] group ${
                  isActive 
                    ? "bg-brand-purple/15 border-brand-purple/80 text-white shadow-lg shadow-brand-purple/10" 
                    : "bg-brand-dark/50 border-slate-800/85 text-brand-gray hover:text-slate-200 hover:bg-brand-dark hover:border-slate-700"
                }`}
              >
                {/* Decorative glow on hover */}
                <div className="absolute top-0 right-0 w-12 h-12 bg-brand-purple/5 group-hover:bg-brand-purple/10 rounded-full blur-xl pointer-events-none transition" />
                
                <div className="flex items-center justify-between w-full">
                  <span className={`p-1.5 rounded-lg border ${
                    isActive 
                      ? "bg-brand-purple text-white border-brand-purple" 
                      : "bg-brand-black border-slate-800 text-slate-400"
                  }`}>
                    <Icon size={16} />
                  </span>
                  
                  {isActive && (
                    <motion.span 
                      layoutId="active-indicator" 
                      className="absolute top-0 left-0 w-1 h-full bg-brand-orange"
                    />
                  )}
                </div>

                <div className="mt-3">
                  <span className="block text-xs font-bold leading-none">{item.label}</span>
                  <span className="text-[9px] text-brand-gray group-hover:text-slate-400 block truncate mt-1 font-mono transition">
                    {item.desc}
                  </span>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Dynamic Display Panels framed by animations */}
        <section className="bg-transparent" id="active-panel-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === "dashboard" && (
                <Dashboard 
                  evaluations={evaluations} 
                  teachers={teachers} 
                />
              )}
              {activeTab === "teachers" && (
                <TeacherForm 
                  teachers={teachers} 
                  onRefresh={loadData} 
                  onSelectTeacherForEval={handleSelectTeacherForEval}
                />
              )}
              {activeTab === "evaluate" && (
                <RubricEvaluation 
                  teachers={teachers} 
                  selectedTeacher={selectedTeacher}
                  onSuccess={handleEvalSuccess}
                  onCancel={() => {
                    setSelectedTeacher(null);
                    setActiveTab("dashboard");
                  }}
                />
              )}
              {activeTab === "evaluations" && (
                <TeacherList 
                  evaluations={evaluations} 
                  teachers={teachers} 
                  onRefresh={loadData} 
                />
              )}
              {activeTab === "settings" && (
                <AppsScriptSettings 
                  onRefresh={loadData} 
                />
              )}
            </motion.div>
          </AnimatePresence>
        </section>

      </main>

      {/* FOOTER AREA (CSS Grid - Row 3) */}
      <footer className="bg-[#0b0714] border-t border-slate-900/90 py-5 px-4 text-center mt-12 shrink-0">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-brand-gray font-mono">
          <p>
            Plataforma de Evaluación Docente Autónoma en el modelo <strong>ABDe (Desafíos)</strong>.
          </p>
          
          <div className="flex items-center gap-2">
            <span>Diseño Responsivo con CSS Grid • </span>
            <span className="text-zinc-600">2026</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
