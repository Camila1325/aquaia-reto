import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiService } from "../services/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [finca, setFinca] = useState(null);
  const [irrigationTime, setIrrigationTime] = useState(38);

  const loadData = () => {
    const selected = apiService.getSelectedFinca();
    setFinca(selected);
    if (selected) {
      setIrrigationTime(selected.riegoRestante || 38);
    }
  };

  useEffect(() => {
    loadData();

    // Listen for farm updates triggered by the voice assistant layout
    window.addEventListener("farm-updated", loadData);

    // Irrigation countdown timer effect
    let timer;
    if (finca && finca.riegoActivo && irrigationTime > 0) {
      timer = setInterval(() => {
        setIrrigationTime((prev) => {
          if (prev <= 1) {
            // Turn off irrigation when it reaches zero
            const updated = apiService.toggleRiego(finca.id);
            setFinca(updated);
            window.dispatchEvent(new Event("farm-updated"));
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 60000); // decrement every minute
    }

    return () => {
      window.removeEventListener("farm-updated", loadData);
      if (timer) clearInterval(timer);
    };
  }, [finca?.riegoActivo, finca?.id, irrigationTime]);

  const handleToggleRiego = () => {
    if (!finca) return;
    const updated = apiService.toggleRiego(finca.id);
    setFinca(updated);
    setIrrigationTime(updated.riegoRestante);
    window.dispatchEvent(new Event("farm-updated"));
  };

  const speakRecommendation = () => {
    if ('speechSynthesis' in window) {
      const text = "Recomendación: El sector C estará hidratado en 15 minutos.";
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-MX";
      window.speechSynthesis.speak(utterance);
    }
  };

  if (!finca) return <div className="p-8 text-center">Cargando tablero...</div>;

  return (
    <div className="space-y-6 fade-in">
      {/* Greeting Section */}
      <section className="animate-fade-in flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">
            ¡Hola, {apiService.getUser()?.nombre || "Juan"}!
          </h2>
          <p className="text-sm font-semibold text-on-surface-variant/80 mt-1">
            Tus cultivos en la <span className="text-primary font-bold">{finca.nombre}</span> están prosperando.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-on-surface-variant font-medium">Ubicación:</span>
          <span className="text-xs text-primary bg-primary/10 px-3 py-1 rounded-full font-bold">
            {finca.ubicacion}
          </span>
        </div>
      </section>

      {/* AI Recommendation Alert Card */}
      <section className="bg-primary/5 border border-primary/20 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary flex-shrink-0">
            <span className="material-symbols-outlined text-lg">auto_awesome</span>
          </div>
          <div>
            <h4 className="text-xs font-bold text-primary uppercase tracking-wider">Recomendación de Riego por IA</h4>
            <p className="text-xs text-on-surface-variant font-medium mt-0.5">AquaIA ha calculado las necesidades hídricas óptimas para tu cultivo hoy.</p>
          </div>
        </div>
        <Link to="/recomendacion-ia" className="flex items-center gap-1.5 bg-primary text-white text-xs font-bold px-4 py-2 rounded-full shadow hover:bg-primary-container active:scale-95 transition-all cursor-pointer">
          <span>Ver Consejo</span>
          <span className="material-symbols-outlined text-xs">arrow_forward</span>
        </Link>
      </section>

      {/* Active Irrigation Banner */}
      <section className={`relative overflow-hidden rounded-2xl p-6 shadow-lg transition-all duration-300 ${
        finca.riegoActivo 
          ? "bg-primary text-white shadow-primary/20" 
          : "bg-surface-container-high text-on-surface-variant shadow-sm border border-surface-container-highest"
      }`}>
        <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4">
          <span className="material-symbols-outlined text-[140px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            water_drop
          </span>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="glass-card bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 inline-flex flex-col gap-1 max-w-sm">
            <div className="flex items-center gap-2 font-bold">
              <span className={`material-symbols-outlined ${finca.riegoActivo ? 'text-white' : 'text-primary'}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                {finca.riegoActivo ? 'sync' : 'water_drop'}
              </span>
              <span className={`text-xs uppercase tracking-wider ${finca.riegoActivo ? 'text-white' : 'text-primary'}`}>
                {finca.riegoActivo ? 'Riego ACTIVO' : 'Sistema en Espera'}
              </span>
            </div>
            
            <div className="text-2xl font-bold font-headline-sm mt-1">
              {finca.riegoActivo ? `${irrigationTime} min restantes` : 'Suelo hidratado'}
            </div>

            {finca.riegoActivo && (
              <div className="w-full bg-white/20 h-2 rounded-full mt-2.5 overflow-hidden">
                <div className="bg-white h-full w-2/3 rounded-full pulse-progress"></div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 z-10">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined">campaign</span>
              <span className="text-xs font-semibold">
                {finca.riegoActivo 
                  ? "Recomendación: El sector C estará hidratado en 15 min."
                  : "Humedad óptima. Siguiente ciclo programado para mañana."
                }
              </span>
              <button 
                onClick={speakRecommendation}
                className="material-symbols-outlined cursor-pointer hover:scale-115 active:scale-95 transition-transform p-1 rounded-full hover:bg-white/10"
              >
                volume_up
              </button>
            </div>

            <button 
              onClick={handleToggleRiego}
              className={`px-6 h-12 rounded-full font-bold shadow-md cursor-pointer flex items-center gap-2 self-start sm:self-auto ${
                finca.riegoActivo 
                  ? "bg-white text-primary hover:bg-surface-bright" 
                  : "bg-primary text-white hover:bg-primary-container"
              }`}
            >
              <span className="material-symbols-outlined text-lg">
                {finca.riegoActivo ? 'power_settings_new' : 'play_arrow'}
              </span>
              <span>{finca.riegoActivo ? 'Apagar Riego' : 'Iniciar Riego'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Soil Moisture */}
        <div className="bg-white p-5 rounded-2xl plot-shadow flex flex-col gap-3 transition-all hover:translate-y-[-4px] hover:shadow-md border border-surface-container-high">
          <div className="w-10 h-10 rounded-full bg-secondary-fixed flex items-center justify-center">
            <span className="material-symbols-outlined text-on-secondary-fixed text-xl font-bold">humidity_low</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-on-surface-variant block">Humedad Suelo</span>
            <span className="text-2xl font-bold text-on-surface mt-0.5 block">{finca.humedadSuelo}%</span>
          </div>
          <div className={`text-[11px] font-bold flex items-center gap-1 ${finca.humedadSuelo >= 60 ? 'text-primary' : 'text-error'}`}>
            <span className="material-symbols-outlined text-sm font-bold">
              {finca.humedadSuelo >= 60 ? 'trending_up' : 'trending_down'}
            </span> 
            {finca.humedadSuelo >= 60 ? 'Óptimo' : 'Bajo'}
          </div>
        </div>

        {/* Humidity */}
        <div className="bg-white p-5 rounded-2xl plot-shadow flex flex-col gap-3 transition-all hover:translate-y-[-4px] hover:shadow-md border border-surface-container-high">
          <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center">
            <span className="material-symbols-outlined text-on-primary-fixed text-xl">water_lux</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-on-surface-variant block">Ambiente</span>
            <span className="text-2xl font-bold text-on-surface mt-0.5 block">{finca.ambiente}%</span>
          </div>
          <div className="text-[11px] font-bold text-on-surface-variant/80 flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">remove</span> Estable
          </div>
        </div>

        {/* Temperature */}
        <div className="bg-white p-5 rounded-2xl plot-shadow flex flex-col gap-3 transition-all hover:translate-y-[-4px] hover:shadow-md border border-surface-container-high">
          <div className="w-10 h-10 rounded-full bg-tertiary-fixed flex items-center justify-center">
            <span className="material-symbols-outlined text-on-tertiary-fixed text-xl">thermostat</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-on-surface-variant block">Temperatura</span>
            <span className="text-2xl font-bold text-on-surface mt-0.5 block">{finca.temperatura}°C</span>
          </div>
          <div className="text-[11px] font-bold text-primary flex items-center gap-1">
            <span className="material-symbols-outlined text-sm">sunny</span> Templado
          </div>
        </div>

        {/* pH */}
        <div className="bg-white p-5 rounded-2xl plot-shadow flex flex-col gap-3 transition-all hover:translate-y-[-4px] hover:shadow-md border border-surface-container-high">
          <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center">
            <span className="material-symbols-outlined text-on-secondary-container text-xl">science</span>
          </div>
          <div>
            <span className="text-xs font-semibold text-on-surface-variant block">Nivel pH</span>
            <span className="text-2xl font-bold text-on-surface mt-0.5 block">{finca.ph}</span>
          </div>
          <div className={`text-[11px] font-bold flex items-center gap-1 ${finca.ph >= 6.0 && finca.ph <= 7.2 ? 'text-primary' : 'text-amber-600'}`}>
            <span className="material-symbols-outlined text-sm">check_circle</span> 
            {finca.ph >= 6.0 && finca.ph <= 7.2 ? 'Neutro' : 'Ácido'}
          </div>
        </div>
      </section>

      {/* Crop Status "Semáforo" */}
      <section className="bg-white p-6 rounded-2xl plot-shadow border border-surface-container-high space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-on-surface">Estado de Cultivos</h3>
          <Link to="/monitoreo" className="text-xs text-primary font-bold cursor-pointer hover:underline">
            Ver todo
          </Link>
        </div>

        <div className="space-y-3">
          {finca.cultivos.length > 0 ? (
            finca.cultivos.map((cultivo) => {
              const isCritico = cultivo.estado === "Crítico";
              const isObs = cultivo.estado === "Observación";
              
              const borderClass = isCritico 
                ? "border-error" 
                : isObs 
                ? "border-amber-400" 
                : "border-primary";

              const badgeBg = isCritico 
                ? "bg-error-container text-on-error-container" 
                : isObs 
                ? "bg-amber-100 text-amber-800" 
                : "bg-secondary-fixed text-on-secondary-fixed";

              const dotClass = isCritico 
                ? "bg-error animate-pulse" 
                : isObs 
                ? "bg-amber-400" 
                : "bg-primary";

              return (
                <div 
                  key={cultivo.id}
                  onClick={() => navigate("/monitoreo")}
                  className={`flex items-center justify-between p-4 bg-surface rounded-xl border-l-4 ${borderClass} transition-all duration-200 hover:bg-surface-container-low hover:translate-x-1 cursor-pointer`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      isCritico 
                        ? 'bg-error-container/30 text-error' 
                        : isObs 
                        ? 'bg-amber-100/50 text-amber-700' 
                        : 'bg-primary-container/20 text-primary'
                    }`}>
                      <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {cultivo.tipo}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-on-surface">{cultivo.nombre}</p>
                      <p className="text-xs text-on-surface-variant font-medium">{cultivo.sector}</p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-2 px-3 py-1 rounded-full font-bold text-xs ${badgeBg}`}>
                    <div className={`w-2 h-2 rounded-full ${dotClass}`}></div>
                    <span>{cultivo.estado}</span>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="text-center py-6 text-on-surface-variant font-medium text-sm">
              No hay cultivos registrados en esta finca.
              <div className="mt-2">
                <Link to="/registrar-finca" className="text-primary font-bold underline">Configurar cultivo ahora</Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
