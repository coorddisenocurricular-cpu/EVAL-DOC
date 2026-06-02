import React, { useState } from "react";
import { Teacher } from "../types";
import { saveTeacher, deleteTeacher } from "../utils";
import { UserPlus, Mail, BookOpen, Trash2, GraduationCap, CheckCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TeacherFormProps {
  teachers: Teacher[];
  onRefresh: () => void;
  onSelectTeacherForEval?: (teacher: Teacher) => void;
}

export default function TeacherForm({ teachers, onRefresh, onSelectTeacherForEval }: TeacherFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const DEPARTMENTS = [
    "Ciencias Computacionales y Robótica",
    "Ciencias de la Salud",
    "Ciencias Sociales y Humanidades",
    "División de Ingeniería y Ciencias Exactas",
    "Negocios y Desarrollo Empresarial",
    "Diseño, Arquitectura y Arte",
    "Idiomas y Educación Básica",
    "Otro Departamento"
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!name.trim()) {
      setErrorMsg("El nombre del docente es obligatorio.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Ingresa un correo electrónico institucional válido.");
      return;
    }
    if (!department) {
      setErrorMsg("Selecciona un departamento o área académica.");
      return;
    }

    try {
      const saved = saveTeacher({
        name: name.trim(),
        email: email.trim(),
        department
      });
      setSuccessMsg(`¡Docente "${saved.name}" registrado con éxito!`);
      setName("");
      setEmail("");
      setDepartment("");
      onRefresh();

      setTimeout(() => setSuccessMsg(""), 4000);
    } catch (err: any) {
      setErrorMsg(`Error al guardar: ${err.message || err.toString()}`);
    }
  };

  const handleDelete = (id: string, teacherName: string) => {
    if (confirm(`¿Estás seguro de que deseas eliminar al docente "${teacherName}"? Esto también eliminará todas sus evaluaciones registradas.`)) {
      deleteTeacher(id);
      onRefresh();
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="docentes-section">
      {/* Formulario de registro */}
      <div className="lg:col-span-5 bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 shadow-xl self-start">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 bg-brand-purple/25 text-brand-violet rounded-xl">
            <UserPlus size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold font-sans text-slate-100 tracking-tight">Agregar Docente</h2>
            <p className="text-xs text-brand-gray">Registra un nuevo educador para evaluarlo bajo el modelo ABDe.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Nombre Completo
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <GraduationCap size={18} />
              </span>
              <input
                type="text"
                value={name}
                id="docente-name-input"
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej. Dr. Armando Torres"
                className="w-full pl-10 pr-4 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Correo Electrónico
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Mail size={18} />
              </span>
              <input
                type="email"
                value={email}
                id="docente-email-input"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ejemplo@universidad.edu"
                className="w-full pl-10 pr-4 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Departamento / Área Académica
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <BookOpen size={18} />
              </span>
              <select
                value={department}
                id="docente-dept-select"
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full pl-10 pr-10 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm appearance-none min-h-[44px]"
              >
                <option value="" disabled>-- Selecciona un departamento --</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-900/30 border border-red-700/50 rounded-xl text-red-200 text-xs text-center">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-brand-success/15 border border-brand-success/40 rounded-xl text-emerald-300 text-xs flex items-center gap-2 justify-center">
              <CheckCircle size={15} />
              <span>{successMsg}</span>
            </div>
          )}

          <button
            type="submit"
            id="register-docente-btn"
            className="w-full py-3 bg-brand-orange hover:bg-brand-orange-hover text-white font-semibold rounded-xl text-sm transition shadow-lg shadow-brand-orange/20 cursor-pointer min-h-[44px]"
          >
            Registrar Docente
          </button>
        </form>
      </div>

      {/* Listado de docentes */}
      <div className="lg:col-span-7 bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold font-sans text-slate-100 tracking-tight">Docentes Registrados</h2>
            <p className="text-xs text-brand-gray">Lista de educadores disponibles en el sistema local.</p>
          </div>
          <span className="px-3 py-1 bg-brand-purple/35 text-brand-violet text-xs font-bold rounded-lg border border-brand-purple/40">
            {teachers.length} {teachers.length === 1 ? "Docente" : "Docentes"}
          </span>
        </div>

        {teachers.length === 0 ? (
          <div className="py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
            <GraduationCap size={48} className="mx-auto text-slate-600 mb-3" />
            <p className="text-sm font-medium">No hay docentes registrados todavía.</p>
            <p className="text-xs text-brand-gray mt-1">Usa el formulario para agregar tu primer perfil académico.</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            <AnimatePresence>
              {teachers.map((teacher, index) => (
                <motion.div
                  key={teacher.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className="p-4 bg-brand-black/60 hover:bg-brand-black border border-slate-800 hover:border-brand-purple/40 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-100 text-sm sm:text-base leading-snug">
                        {teacher.name}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-brand-gray">
                      <span className="flex items-center gap-1 font-mono">
                        <Mail size={12} /> {teacher.email}
                      </span>
                      <span className="text-slate-700">•</span>
                      <span className="flex items-center gap-1 text-brand-violet">
                        <BookOpen size={12} /> {teacher.department}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 shrink-0 border-t border-slate-900 sm:border-0 pt-2 sm:pt-0">
                    {onSelectTeacherForEval && (
                      <button
                        onClick={() => onSelectTeacherForEval(teacher)}
                        id={`eval-teacher-${teacher.id}`}
                        className="px-3.5 py-1.5 bg-brand-purple hover:bg-brand-violet text-white text-xs font-semibold rounded-lg transition shadow-sm cursor-pointer min-h-[36px]"
                      >
                        Evaluar
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(teacher.id, teacher.name)}
                      id={`delete-teacher-${teacher.id}`}
                      className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                      title="Eliminar docente"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
