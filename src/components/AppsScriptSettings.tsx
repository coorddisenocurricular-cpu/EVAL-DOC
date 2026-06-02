import React, { useState, useEffect } from "react";
import { AppSettings } from "../types";
import { getSettings, saveSettings, syncToGoogleSheets, exportBackupJSON, importBackupJSON, APPS_SCRIPT_CODE } from "../utils";
import { Settings, Info, Copy, Check, Link, Database, Upload, Download, RefreshCw, Sparkles, Building2, User } from "lucide-react";
import { motion } from "motion/react";

interface AppsScriptSettingsProps {
  onRefresh: () => void;
}

export default function AppsScriptSettings({ onRefresh }: AppsScriptSettingsProps) {
  const [settings, setSettings] = useState<AppSettings>({
    googleSheetsUrl: "",
    institutionName: "",
    evaluatorDefaultName: ""
  });

  const [copied, setCopied] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ status: "success" | "error" | null; msg: string }>({
    status: null,
    msg: ""
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setSettings(getSettings());
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);
    saveSettings(settings);
    setSaveSuccess(true);
    onRefresh();
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestConnection = async () => {
    if (!settings.googleSheetsUrl) {
      setTestResult({
        status: "error",
        msg: "Por favor, ingresa una URL válida antes de realizar la prueba de conexión."
      });
      return;
    }

    setIsTesting(true);
    setTestResult({ status: null, msg: "" });

    try {
      // Test trigger expects payload as the url so we verify
      const result = await syncToGoogleSheets("test", settings.googleSheetsUrl);
      if (result.success) {
        setTestResult({
          status: "success",
          msg: "¡Conexión pre-validada con éxito! La señal fue enviada correctamente a Google Apps Script."
        });
      } else {
        setTestResult({
          status: "error",
          msg: result.message
        });
      }
    } catch (err: any) {
      setTestResult({
        status: "error",
        msg: `Error detectado: ${err.message || err.toString()}`
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (confirm("Al importar este archivo, se reemplazarán todos tus docentes y evaluaciones actuales con los del archivo de respaldo. ¿Deseas continuar?")) {
      const success = await importBackupJSON(files[0]);
      if (success) {
        alert("¡Copia de seguridad restaurada correctamente con éxito!");
        onRefresh();
        // Reset file input
        e.target.value = "";
      } else {
        alert("Error al restaurar: El archivo no cumple con el formato JSON válido del sistema.");
      }
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in" id="settings-section">
      
      {/* Left Column: Form Settings + Local Backups (5 cols) */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2.5 bg-brand-purple/25 text-brand-violet rounded-xl">
              <Settings size={22} className="text-brand-violet" />
            </div>
            <div>
              <h2 className="text-xl font-bold font-sans text-slate-100 tracking-tight">Preferencias del Sistema</h2>
              <p className="text-xs text-brand-gray">Configura la identidad y conexión de tu plantilla.</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Nombre de la Institución
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Building2 size={16} />
                </span>
                <input
                  type="text"
                  value={settings.institutionName}
                  id="settings-inst-input"
                  onChange={(e) => setSettings(prev => ({ ...prev, institutionName: e.target.value }))}
                  placeholder="Ej. Instituto de Innovación Pedagógica S.C."
                  className="w-full pl-10 pr-4 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Evaluador Coordinador Predeterminado
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  id="settings-eval-input"
                  value={settings.evaluatorDefaultName}
                  onChange={(e) => setSettings(prev => ({ ...prev, evaluatorDefaultName: e.target.value }))}
                  placeholder="Ej. Coordinador Académico General"
                  className="w-full pl-10 pr-4 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Google Apps Script Web App URL
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                  <Link size={16} />
                </span>
                <input
                  type="url"
                  id="settings-sheets-url-input"
                  value={settings.googleSheetsUrl}
                  onChange={(e) => setSettings(prev => ({ ...prev, googleSheetsUrl: e.target.value }))}
                  placeholder="https://script.google.com/macros/s/.../exec"
                  className="w-full pl-10 pr-4 py-3 bg-brand-black border border-slate-700 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:focus:border-brand-violet focus:ring-1 focus:ring-brand-violet transition text-sm min-h-[44px]"
                />
              </div>
              <p className="text-[10px] text-zinc-500 mt-1">
                La URL del servicio Web App de Apps Script publicado para "Anyone". Al configurarse, las evaluaciones individuales se subirán automáticamente.
              </p>
            </div>

            {saveSuccess && (
              <div className="p-3 bg-brand-success/15 border border-brand-success/40 rounded-xl text-emerald-300 text-xs text-center font-bold">
                ¡Parámetros y configuraciones guardados correctamente!
              </div>
            )}

            <button
              type="submit"
              id="save-settings-btn"
              className="w-full py-3 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold rounded-xl text-sm transition shadow-lg cursor-pointer min-h-[44px]"
            >
              Guardar Configuración
            </button>
          </form>
        </div>

        {/* Test Connection segment */}
        <div className="bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
            <RefreshCw size={16} className="text-brand-orange" />
            Integridad de Google Sheets
          </h3>
          <p className="text-xs text-brand-gray leading-relaxed">
            Puedes simular un ping de prueba para comprobar que tu URL responde y tiene los permisos adecuados en el microservicio.
          </p>
          <button
            onClick={handleTestConnection}
            disabled={isTesting}
            id="test-connection-btn"
            className="w-full py-2.5 bg-brand-black hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition cursor-pointer min-h-[44px] flex items-center justify-center gap-2"
          >
            {isTesting ? "Validando canal..." : "Probar Canal de Conexión"}
          </button>

          {testResult.status === "success" && (
            <div className="p-3 bg-brand-success/15 border border-brand-success/40 rounded-xl text-emerald-300 text-xs mt-3 leading-snug">
              {testResult.msg}
            </div>
          )}

          {testResult.status === "error" && (
            <div className="p-3 bg-red-900/20 border border-red-700/40 rounded-xl text-red-200 text-xs mt-3 leading-snug break-all">
              {testResult.msg}
            </div>
          )}
        </div>

        {/* Backups Panel */}
        <div className="bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2 border-b border-brand-purple/10 pb-2">
            <Database size={16} className="text-brand-violet" />
            Respaldo y Recuperación Local
          </h3>
          <p className="text-xs text-brand-gray">
            Dado que la app corre 100% en el navegador de manera autónoma, te sugerimos descargar respaldos de tus evaluaciones periódicamente.
          </p>
          
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              onClick={exportBackupJSON}
              id="export-backup-btn"
              className="py-2.5 bg-brand-purple/15 hover:bg-brand-purple/35 text-brand-violet hover:text-white border border-brand-purple/20 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px]"
            >
              <Download size={14} />
              Exportar
            </button>

            <label className="py-2.5 bg-brand-black hover:bg-slate-900 border border-slate-800 rounded-xl text-xs font-semibold hover:border-slate-700 text-slate-300 transition flex items-center justify-center gap-1.5 cursor-pointer min-h-[44px] text-center">
              <Upload size={14} />
              Restaurar
              <input
                type="file"
                accept=".json"
                onChange={handleImportFile}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Right Column: Google Apps Script implementation tutorial (7 cols) */}
      <div className="lg:col-span-7 bg-brand-dark p-6 rounded-2xl border border-brand-purple/20 shadow-xl space-y-4 self-stretch flex flex-col">
        <div className="flex items-center justify-between border-b border-brand-purple/10 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles size={20} className="text-brand-orange" />
            <h2 className="text-lg font-bold text-slate-100 font-sans tracking-tight">Tutorial: Conexión Google Sheets</h2>
          </div>
          <button
            onClick={copyToClipboard}
            id="copy-script-code-btn"
            className="px-3 py-1.5 bg-brand-black hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-brand-violet hover:text-white text-xs font-bold rounded-lg transition flex items-center gap-1.5 cursor-pointer min-h-[38px]"
          >
            {copied ? (
              <>
                <Check size={14} className="text-emerald-400" /> ¡Copiado!
              </>
            ) : (
              <>
                <Copy size={14} /> Copiar Código
              </>
            )}
          </button>
        </div>

        <div className="text-xs text-brand-gray space-y-2 leading-relaxed">
          <p>
            Al conectar esta app con Google Sheets, cada evaluación y docente agregado se registrará de inmediato en tu hoja de cálculo. Sigue estos pasos sencillos:
          </p>
          <ol className="list-decimal list-inside space-y-1.5 text-slate-300 bg-brand-black/40 p-3 rounded-lg border border-slate-800">
            <li>Crea una nueva <strong>Hoja de cálculo en Google Drive</strong>.</li>
            <li>En la barra superior, ve a <strong>Extensiones</strong> &gt; <strong>Apps Script</strong>.</li>
            <li>Borra el código existente y pega el bloque provisto a continuación.</li>
            <li>Haz clic en <strong>Guardar proyecto</strong> (el disquete).</li>
            <li>Pica en <strong>Implementar</strong> &gt; <strong>Nueva implementación</strong>.</li>
            <li>En tipo de implementación escoge <strong>Aplicación web</strong>.</li>
            <li>Configura: "Ejecutar como: <strong>Yo</strong>" y "Acceso: <strong>Cualquiera (Anyone)</strong>".</li>
            <li>Copia la URL del archivo ejecutable (termina en <code>/exec</code>) y pégala en esta sección.</li>
          </ol>
        </div>

        {/* Code display window */}
        <div className="grow flex flex-col pt-2">
          <span className="text-[10px] uppercase tracking-wider font-bold text-brand-purple block mb-1">Bloque de Código de Apps Script</span>
          <div className="w-full bg-brand-black border border-slate-800 rounded-xl p-4 font-mono text-[10px] text-slate-400 overflow-auto max-h-[350px] leading-relaxed relative grow">
            <pre className="whitespace-pre">{APPS_SCRIPT_CODE}</pre>
          </div>
        </div>

      </div>

    </div>
  );
}
