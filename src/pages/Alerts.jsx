import React, { useState, useEffect } from "react";
import { apiService } from "../services/api";

export default function Alerts() {
  const [finca, setFinca] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [resolvedAlerts, setResolvedAlerts] = useState([]);
  const [irrigationStatus, setIrrigationStatus] = useState(false);
  const [irrigationSuccessMessage, setIrrigationSuccessMessage] = useState("");

  // Load selected farm and alerts
  const loadAlertsData = () => {
    const activeFinca = apiService.getSelectedFinca();
    setFinca(activeFinca);
    if (activeFinca) {
      setIrrigationStatus(activeFinca.riegoActivo);
      
      // Standardize schema mismatch: support both new mock items and existing localStorage alerts
      const storeAlerts = activeFinca.alertas || [];
      
      // Normalize alerts to ensure consistency
      const normalized = storeAlerts.map(alert => ({
        id: alert.id || `a_${Math.random()}`,
        mensaje: alert.mensaje || alert.message || "Nueva anomalía detectada en los cultivos",
        nivel: alert.nivel || alert.type || "warning",
        fecha: alert.fecha || alert.time || "Hace un momento",
        actionRequired: (alert.mensaje || alert.message || "").toLowerCase().includes("humedad") || (alert.mensaje || alert.message || "").toLowerCase().includes("riego")
      }));
      
      setAlerts(normalized);
    }
  };

  useEffect(() => {
    loadAlertsData();
    window.addEventListener("farm-updated", loadAlertsData);
    return () => window.removeEventListener("farm-updated", loadAlertsData);
  }, []);

  // Dynamic Simulation Alert Generator
  const handleSimulateAlert = (type) => {
    if (!finca) return;

    let newAlert = {};
    if (type === "humidity") {
      newAlert = {
        id: "sim_" + Date.now(),
        mensaje: "Crítico: Humedad del suelo en descenso rápido (27%) detectado en Sector Norte de " + finca.nombre,
        nivel: "error",
        fecha: "Hace unos instantes"
      };
    } else if (type === "ph") {
      newAlert = {
        id: "sim_" + Date.now(),
        mensaje: "Advertencia: Variación de acidez (pH 5.2 - ácido) detectado en Sector Sur de Papa",
        nivel: "warning",
        fecha: "Hace 2 min"
      };
    } else if (type === "weather") {
      newAlert = {
        id: "sim_" + Date.now(),
        mensaje: "Noticia Climática: Pronóstico satelital indica frente nuboso con lluvias moderadas en la próxima hora.",
        nivel: "info",
        fecha: "Hace 5 min"
      };
    } else if (type === "pest") {
      newAlert = {
        id: "sim_" + Date.now(),
        mensaje: "Alerta Fitosanitaria: Aumento de riesgo de brote de hongos por alta humedad ambiente acumulada en los cafetales.",
        nivel: "warning",
        fecha: "Hace 15 min"
      };
    }

    const updatedAlerts = [newAlert, ...alerts];
    setAlerts(updatedAlerts);

    // Save back to persistent storage
    const activeFincas = apiService.getFincas();
    const matchIdx = activeFincas.findIndex(f => f.id === finca.id);
    if (matchIdx !== -1) {
      activeFincas[matchIdx].alertas = updatedAlerts;
      localStorage.setItem("aquaia_fincas", JSON.stringify(activeFincas));
      window.dispatchEvent(new Event("farm-updated"));
    }
  };

  // Quick Action: Enable irrigation directly from a low-humidity alert!
  const handleQuickIrrigate = () => {
    if (!finca) return;
    
    // Toggle irrigation state
    const updated = apiService.toggleRiego(finca.id);
    if (updated) {
      setIrrigationStatus(updated.riegoActivo);
      
      // Dispatch global farm updated event
      window.dispatchEvent(new Event("farm-updated"));
      
      // Show micro feedback banner
      setIrrigationSuccessMessage("¡Sistema de riego automatizado activado exitosamente!");
      setTimeout(() => setIrrigationSuccessMessage(""), 4000);

      // Automatically resolve the low humidity alert since irrigation is now active!
      const humidityAlert = alerts.find(a => a.mensaje.toLowerCase().includes("humedad"));
      if (humidityAlert) {
        handleResolve(humidityAlert.id);
      }
    }
  };

  // Resolve alert and move it to historical logs
  const handleResolve = (id) => {
    const targetAlert = alerts.find(a => a.id === id);
    if (!targetAlert) return;

    // Filter out active alerts
    const updatedActive = alerts.filter(a => a.id !== id);
    setAlerts(updatedActive);

    // Save back to historical resolved logs locally in state
    setResolvedAlerts(prev => [
      { ...targetAlert, fecha: "Resuelta hace un instante", resuelta: true },
      ...prev
    ]);

    // Save updated active alerts back to persistent store
    if (finca) {
      const activeFincas = apiService.getFincas();
      const matchIdx = activeFincas.findIndex(f => f.id === finca.id);
      if (matchIdx !== -1) {
        activeFincas[matchIdx].alertas = updatedActive;
        localStorage.setItem("aquaia_fincas", JSON.stringify(activeFincas));
        window.dispatchEvent(new Event("farm-updated"));
      }
    }
  };

  const getAlertStyle = (nivel) => {
    switch (nivel) {
      case "error":
      case "critico":
        return {
          bg: "bg-red-50 border-red-200 text-red-900",
          iconColor: "text-red-600",
          iconBg: "bg-red-100",
          badgeBg: "bg-red-600",
          iconName: "warning"
        };
      case "warning":
      case "observacion":
        return {
          bg: "bg-amber-50 border-amber-200 text-amber-900",
          iconColor: "text-amber-600",
          iconBg: "bg-amber-100",
          badgeBg: "bg-amber-500",
          iconName: "error"
        };
      default:
        return {
          bg: "bg-blue-50 border-blue-200 text-blue-900",
          iconColor: "text-blue-600",
          iconBg: "bg-blue-100",
          badgeBg: "bg-blue-500",
          iconName: "info"
        };
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-32">
      {/* Premium Navigation Header */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest">
        <div className="flex justify-between items-center w-full px-6 h-16 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary text-[28px] font-bold">
              notifications_active
            </span>
            <h1 className="text-xl font-headline-sm font-bold text-primary">
              Notificaciones de Precisión
            </h1>
          </div>
          {alerts.length > 0 && (
            <span className="bg-error text-white font-bold text-xs px-2.5 py-1 rounded-full animate-pulse-soft">
              {alerts.length} Activas
            </span>
          )}
        </div>
      </header>

      {/* Main Content Layout */}
      <main className="mt-6 px-6 max-w-2xl mx-auto space-y-6">
        
        {/* Success toast floating info */}
        {irrigationSuccessMessage && (
          <div className="bg-primary/95 text-white p-4 rounded-2xl shadow-lg border border-primary-container flex items-center justify-between animate-fade-in relative z-20">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined animate-bounce">water_drop</span>
              <p className="text-xs font-bold">{irrigationSuccessMessage}</p>
            </div>
            <button onClick={() => setIrrigationSuccessMessage("")} className="text-white/80 hover:text-white">
              <span className="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        )}

        {/* AI Smart Insight Callout Banner */}
        <section className="bg-white p-6 rounded-2xl border border-primary/20 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <span className="material-symbols-outlined text-[100px] text-primary">psychology</span>
          </div>
          <div className="flex gap-4 relative z-10">
            <div className="shrink-0">
              <div className="bg-primary-container/10 p-3 rounded-2xl flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-[32px]">
                  psychology
                </span>
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="font-bold text-sm text-primary uppercase tracking-wider">Recomendaciones AquaIA</h3>
              <p className="text-xs font-medium leading-relaxed text-on-surface-variant">
                {alerts.length > 0 
                  ? "Se han identificado alertas de humedad críticas en su finca. AquaIA recomienda activar los micro-riegos automáticos programados para evitar estrés térmico en el cultivo."
                  : "Todos los sensores satelitales y terrestres reportan lecturas normales. No hay intervenciones manuales requeridas en este momento."}
              </p>
            </div>
          </div>
        </section>

        {/* Dynamic Alerts Simulation Console */}
        <section className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-lg">science</span>
            <h4 className="font-bold text-xs text-on-surface uppercase tracking-wider font-extrabold">Centro de Pruebas de Telemetría</h4>
          </div>
          <p className="text-[10px] text-on-surface-variant font-semibold leading-normal">
            Simula alertas de sensores terrestres, pronósticos climáticos y novedades del cultivo para probar las acciones automáticas de la IA en tiempo real.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button 
              onClick={() => handleSimulateAlert("humidity")}
              className="py-2 px-3 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold text-[10px] rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-xs">water_drop</span>
              <span>+ Sequía</span>
            </button>
            <button 
              onClick={() => handleSimulateAlert("ph")}
              className="py-2 px-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-bold text-[10px] rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-xs">science</span>
              <span>+ pH Ácido</span>
            </button>
            <button 
              onClick={() => handleSimulateAlert("weather")}
              className="py-2 px-3 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 font-bold text-[10px] rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-xs">cloudy</span>
              <span>+ Clima</span>
            </button>
            <button 
              onClick={() => handleSimulateAlert("pest")}
              className="py-2 px-3 bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 font-bold text-[10px] rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <span className="material-symbols-outlined text-xs">eco</span>
              <span>+ Plagas</span>
            </button>
          </div>
        </section>

        {/* Dynamic Alerts List */}
        <section className="space-y-4">
          <h4 className="font-bold text-xs text-primary uppercase tracking-widest ml-1">
            Anomalías y Alertas Activas
          </h4>

          {alerts.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-surface-container-highest text-center space-y-3 shadow-sm">
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto text-primary">
                <span className="material-symbols-outlined text-3xl font-bold">done_all</span>
              </div>
              <div>
                <h3 className="text-sm font-bold text-on-surface">¡Excelente Trabajo!</h3>
                <p className="text-xs text-on-surface-variant/80 mt-1">
                  Tu finca se encuentra en óptimas condiciones. No se reportan anomalías de pH, humedad o temperatura.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => {
                const style = getAlertStyle(alert.nivel);
                return (
                  <div 
                    key={alert.id}
                    className={`p-5 rounded-2xl border ${style.bg} shadow-sm flex items-start gap-4 transition-all hover:scale-[1.01] duration-300`}
                  >
                    <div className="shrink-0">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${style.iconBg} ${style.iconColor}`}>
                        <span className="material-symbols-outlined font-bold">
                          {style.iconName}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-on-surface-variant/80 tracking-widest uppercase">
                          {alert.fecha}
                        </span>
                        <span className={`w-2 h-2 rounded-full ${style.badgeBg}`}></span>
                      </div>
                      
                      <p className="text-xs font-bold leading-relaxed">
                        {alert.mensaje}
                      </p>

                      {/* Dynamic Smart CTAs */}
                      <div className="flex gap-2.5 pt-1.5 flex-wrap">
                        {alert.actionRequired && !irrigationStatus && (
                          <button
                            onClick={handleQuickIrrigate}
                            className="px-4 py-1.5 bg-primary text-white rounded-full font-bold text-[10px] hover:bg-primary-container active:scale-95 shadow-sm transition-all flex items-center gap-1 cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-xs">water_drop</span>
                            <span>Activar Riego</span>
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleResolve(alert.id)}
                          className="px-4 py-1.5 bg-white/60 border border-primary/20 text-primary rounded-full font-bold text-[10px] hover:bg-primary/5 active:scale-95 transition-all cursor-pointer"
                        >
                          Marcar como Resuelta
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Resolved Event Log Timeline */}
        <section className="space-y-4 pt-2">
          <h4 className="font-bold text-xs text-on-surface-variant/60 uppercase tracking-widest ml-1">
            Historial de Notificaciones Resueltas
          </h4>

          {resolvedAlerts.length === 0 ? (
            <p className="text-[11px] font-bold text-on-surface-variant/50 italic text-center py-4 bg-white/40 border border-dashed border-surface-container-highest rounded-2xl">
              No hay alertas resueltas en la sesión actual.
            </p>
          ) : (
            <div className="space-y-3.5 relative before:absolute before:inset-y-0 before:left-5 before:w-0.5 before:bg-surface-container-highest">
              {resolvedAlerts.map((alert) => (
                <div 
                  key={alert.id}
                  className="bg-white/60 p-4 rounded-2xl border border-surface-container-highest flex items-start gap-4 opacity-70 relative hover:opacity-90 transition-opacity"
                >
                  <div className="shrink-0 relative z-10">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                      <span className="material-symbols-outlined text-lg">check_circle</span>
                    </div>
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-bold text-on-surface-variant/80 uppercase">
                        {alert.fecha}
                      </span>
                      <span className="text-[9px] font-extrabold text-primary bg-primary/5 px-2 py-0.5 rounded-full">
                        Resuelta
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-on-surface-variant leading-relaxed">
                      {alert.mensaje}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
