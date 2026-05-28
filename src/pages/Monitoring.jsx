import React, { useState, useEffect } from "react";
import { apiService } from "../services/api";
import { aiService } from "../services/ai";

export default function Monitoring() {
  const [finca, setFinca] = useState(null);
  const [crops, setCrops] = useState([]);
  const [activeCropId, setActiveCropId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [warningMessage, setWarningMessage] = useState("");

  // Live sensor metrics for active crop
  const [metrics, setMetrics] = useState({
    humedadSuelo: 72,
    temperatura: 24,
    ph: 6.5,
    humedadAmbiente: 65,
  });

  // Load active farm and crops
  const loadData = () => {
    const activeFinca = apiService.getSelectedFinca();
    setFinca(activeFinca);
    if (activeFinca) {
      const activeCrops = apiService.getCultivos(activeFinca.id);
      setCrops(activeCrops);
      if (activeCrops.length > 0) {
        // Set first crop active if none chosen
        if (!activeCropId) {
          setActiveCropId(activeCrops[0].id);
        }
      }
    }
  };

  useEffect(() => {
    loadData();
    window.addEventListener("farm-updated", loadData);
    return () => window.removeEventListener("farm-updated", loadData);
  }, []);

  // Update metrics when active crop changes
  useEffect(() => {
    if (activeCropId) {
      const selected = crops.find(c => c.id === activeCropId);
      if (selected) {
        // Use realistic parameters per crop type
        const cropType = selected.nombre.toLowerCase();
        if (cropType.includes("cafe")) {
          setMetrics({ humedadSuelo: 68, temperatura: 22, ph: 6.2, humedadAmbiente: 70 });
          setWarningMessage("");
        } else if (cropType.includes("maiz")) {
          setMetrics({ humedadSuelo: 74, temperatura: 27, ph: 6.8, humedadAmbiente: 60 });
          setWarningMessage("Aviso: Temperatura superior al rango ideal por 15 minutos.");
        } else if (cropType.includes("papa")) {
          setMetrics({ humedadSuelo: 80, temperatura: 16, ph: 5.8, humedadAmbiente: 85 });
          setWarningMessage("");
        } else {
          setMetrics({ humedadSuelo: 71, temperatura: 25, ph: 6.4, humedadAmbiente: 63 });
          setWarningMessage("");
        }
      }
    }
  }, [activeCropId, crops]);

  // Synchronize/trigger manual sensor simulation
  const handleSyncSensors = () => {
    setLoading(true);
    setTimeout(() => {
      // Create new randomized but appropriate metrics
      const current = crops.find(c => c.id === activeCropId);
      const isMaiz = current?.nombre.toLowerCase().includes("maiz");
      
      const newMoisture = Math.floor(60 + Math.random() * 25);
      const newTemp = Math.floor(15 + Math.random() * 15);
      const newPH = Number((5.5 + Math.random() * 1.5).toFixed(1));
      const newAmb = Math.floor(55 + Math.random() * 30);

      setMetrics({
        humedadSuelo: newMoisture,
        temperatura: newTemp,
        ph: newPH,
        humedadAmbiente: newAmb,
      });

      // Update state in active farm in storage too!
      if (finca) {
        apiService.updateFincaMetrics(finca.id, {
          humedadSuelo: newMoisture,
          ambiente: newAmb,
          temperatura: newTemp,
          ph: newPH
        });
      }

      setLoading(false);
      
      // Announce completion using Speech Synthesis if available
      if ('speechSynthesis' in window) {
        const text = `Sincronización completa para el cultivo de ${current?.nombre || "su finca"}. Humedad del suelo en ${newMoisture} por ciento, temperatura de ${newTemp} grados.`;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "es-CO";
        window.speechSynthesis.speak(utterance);
      }
    }, 1200);
  };

  // Trigger audio AI advice
  const handleHearAI = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const currentCrop = crops.find(c => c.id === activeCropId);
    const cropName = currentCrop ? currentCrop.nombre : "Cultivo";
    
    // Call custom AI engine prompt response
    const aiText = `Hola. AquaIA ha analizado tus sensores de ${cropName}. La humedad del suelo está en un nivel de ${metrics.humedadSuelo} por ciento. Para optimizar el agua, recomendamos programar el riego para las 18:00 horas hoy. El nivel de pH de ${metrics.ph} es excelente para el rendimiento.`;
    
    if ('speechSynthesis' in window) {
      setSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(aiText);
      utterance.lang = "es-CO";
      utterance.onend = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      alert(aiText);
    }
  };

  // SVGs for gauges
  const calculateStrokeOffset = (percentage) => {
    const circumference = 2 * Math.PI * 40; // 251.2
    return circumference - (percentage / 100) * circumference;
  };

  if (!finca) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] p-6 text-center">
        <span className="material-symbols-outlined text-6xl text-primary-fixed-dim animate-bounce">agriculture</span>
        <h2 className="text-xl font-bold mt-4 text-on-surface">No hay fincas disponibles</h2>
        <p className="text-sm text-on-surface-variant mt-2 max-w-sm">Registra tu primera finca para comenzar el monitoreo satelital e inteligente.</p>
      </div>
    );
  }

  const activeCrop = crops.find(c => c.id === activeCropId);

  return (
    <div className="text-on-surface antialiased overflow-x-hidden min-h-screen bg-surface pb-32">
      {/* Header Shell */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest">
        <div className="flex justify-between items-center w-full px-6 h-16 max-w-7xl mx-auto">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-headline-sm font-bold text-primary">
              Monitoreo: <span className="text-on-surface">{finca.nombre}</span>
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-on-surface">{finca.ubicacion}</p>
              <p className="text-[10px] text-on-surface-variant font-semibold">{finca.tamaño}</p>
            </div>
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20">
              <img 
                className="w-full h-full object-cover" 
                alt="Farmer profile portrait" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBSpyv2UZ0oNRLMcw_noZ7m1g-GGyljpNhE8rszBQLEClA8KhQjSQHwmIqOrrZaJ-gryn--ShywqzLkE6xnJuiZIIpTHndIiwfYwtAQ17XbyyZSNaYYc-fY8QroRI7iADvepirpywYX0hwDOJf0dW-zHpPvEUWcEaSpKjO_Yk8MOFcm8ksZ_uk-_8t92OHN63yaa90s9MTNWE94B3yXMe14fGKNeJDFmUm54gjsWSCYWyoI2qhsTS_eJjNh4anDTZUKYVPqXsUL9LtV" 
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Panel Canvas */}
      <main className="px-6 mt-6 max-w-7xl mx-auto space-y-6">
        
        {/* Horizontal Crop Tabs Selection */}
        {crops.length > 0 && (
          <section className="bg-white p-3 rounded-2xl border border-surface-container-highest shadow-sm">
            <p className="text-[10px] font-bold text-primary uppercase tracking-widest px-2 mb-2">Selecciona Sector de Cultivo</p>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {crops.map((crop) => {
                const isActive = crop.id === activeCropId;
                return (
                  <button
                    key={crop.id}
                    onClick={() => setActiveCropId(crop.id)}
                    className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all cursor-pointer ${
                      isActive 
                        ? "bg-primary text-white shadow-sm" 
                        : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high"
                    }`}
                  >
                    <span className="material-symbols-outlined text-base">
                      {crop.nombre.toLowerCase().includes("cafe") ? "eco" :
                       crop.nombre.toLowerCase().includes("maiz") ? "grass" :
                       crop.nombre.toLowerCase().includes("papa") ? "radio_button_checked" : "nutrition"}
                    </span>
                    <span>{crop.nombre}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Real-time Status banner */}
        <section className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-secondary-container/30 border border-secondary/20 text-on-secondary-container p-4 rounded-2xl shadow-sm gap-3">
          <div className="flex items-center gap-3">
            <div className="relative flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-primary"></span>
            </div>
            <div>
              <p className="font-bold text-sm text-primary">Estado de Sensores: Óptimo</p>
              <p className="text-[10px] font-semibold text-on-surface-variant/80">Última lectura: Hace unos instantes</p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button 
              onClick={handleSyncSensors}
              disabled={loading}
              className="flex-1 sm:flex-initial h-10 px-4 bg-primary text-white rounded-full font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-primary-container active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              {loading ? (
                <span className="material-symbols-outlined text-sm animate-spin">sync</span>
              ) : (
                <span className="material-symbols-outlined text-sm">sync</span>
              )}
              <span>{loading ? "Sincronizando..." : "Sincronizar"}</span>
            </button>
            
            <button 
              onClick={handleHearAI}
              className={`flex-1 sm:flex-initial h-10 px-4 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                speaking 
                  ? "bg-red-500 text-white animate-pulse" 
                  : "bg-white text-primary border-2 border-primary/20 hover:bg-primary/5"
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                {speaking ? "volume_off" : "volume_up"}
              </span>
              <span>{speaking ? "Detener" : "Escuchar IA"}</span>
            </button>
          </div>
        </section>

        {/* Warning messages */}
        {warningMessage && (
          <div className="bg-error-container/60 border border-error/20 text-on-error-container px-4 py-3.5 rounded-2xl flex items-center justify-between shadow-sm animate-pulse-soft">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-error">warning</span>
              <p className="font-bold text-xs">{warningMessage}</p>
            </div>
            <button onClick={() => setWarningMessage("")} className="text-on-error-container hover:opacity-80">
              <span className="material-symbols-outlined text-lg cursor-pointer">close</span>
            </button>
          </div>
        )}

        {/* Sensory Bento Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Soil Moisture */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm hover:scale-[1.02] transition-transform duration-300">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="relative w-20 h-20">
                <svg className="w-full h-full -rotate-90">
                  <circle className="text-surface-container" cx="40" cy="40" fill="transparent" r="32" stroke="currentColor" strokeWidth="6.5"></circle>
                  <circle className="text-primary rounded-full transition-all duration-1000" cx="40" cy="40" fill="transparent" r="32" stroke="currentColor" strokeDasharray="201" strokeDashoffset={calculateStrokeOffset(metrics.humedadSuelo) * 0.8} strokeWidth="6.5"></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-primary text-2xl">water_drop</span>
                </div>
              </div>
              <div>
                <h3 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Humedad Suelo</h3>
                <p className="text-2xl font-extrabold text-primary mt-0.5">{metrics.humedadSuelo}%</p>
              </div>
            </div>
          </div>

          {/* Card 2: Temperature */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm hover:scale-[1.02] transition-transform duration-300">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="relative w-20 h-20">
                <svg className="w-full h-full -rotate-90">
                  <circle className="text-surface-container" cx="40" cy="40" fill="transparent" r="32" stroke="currentColor" strokeWidth="6.5"></circle>
                  <circle className="text-amber-500 rounded-full transition-all duration-1000" cx="40" cy="40" fill="transparent" r="32" stroke="currentColor" strokeDasharray="201" strokeDashoffset={calculateStrokeOffset(metrics.temperatura * 2) * 0.8} strokeWidth="6.5"></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-amber-500 text-2xl">thermometer</span>
                </div>
              </div>
              <div>
                <h3 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Temperatura</h3>
                <p className="text-2xl font-extrabold text-on-surface mt-0.5">{metrics.temperatura}°C</p>
              </div>
            </div>
          </div>

          {/* Card 3: pH Level */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm hover:scale-[1.02] transition-transform duration-300">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="relative w-20 h-20">
                <svg className="w-full h-full -rotate-90">
                  <circle className="text-surface-container" cx="40" cy="40" fill="transparent" r="32" stroke="currentColor" strokeWidth="6.5"></circle>
                  <circle className="text-secondary rounded-full transition-all duration-1000" cx="40" cy="40" fill="transparent" r="32" stroke="currentColor" strokeDasharray="201" strokeDashoffset={calculateStrokeOffset(metrics.ph * 7) * 0.8} strokeWidth="6.5"></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-secondary text-2xl">science</span>
                </div>
              </div>
              <div>
                <h3 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Nivel pH</h3>
                <p className="text-2xl font-extrabold text-secondary mt-0.5">{metrics.ph}</p>
              </div>
            </div>
          </div>

          {/* Card 4: Ambient Humidity */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm hover:scale-[1.02] transition-transform duration-300">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="relative w-20 h-20">
                <svg className="w-full h-full -rotate-90">
                  <circle className="text-surface-container" cx="40" cy="40" fill="transparent" r="32" stroke="currentColor" strokeWidth="6.5"></circle>
                  <circle className="text-blue-500 rounded-full transition-all duration-1000" cx="40" cy="40" fill="transparent" r="32" stroke="currentColor" strokeDasharray="201" strokeDashoffset={calculateStrokeOffset(metrics.humedadAmbiente) * 0.8} strokeWidth="6.5"></circle>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="material-symbols-outlined text-blue-500 text-2xl">air</span>
                </div>
              </div>
              <div>
                <h3 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Humedad Amb.</h3>
                <p className="text-2xl font-extrabold text-blue-500 mt-0.5">{metrics.humedadAmbiente}%</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic SVG Sensor Chart */}
        <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-base font-bold text-on-surface">Historial de Humedad de Suelo</h2>
              <p className="text-[11px] font-semibold text-on-surface-variant/80 mt-0.5">Últimas 24 horas para el sector {activeCrop ? activeCrop.nombre : ""}</p>
            </div>
            <span className="text-xs font-bold text-primary bg-primary/5 border border-primary/20 px-3 py-1 rounded-full">
              Promedio: {metrics.humedadSuelo - 3}%
            </span>
          </div>

          <div className="h-44 w-full relative">
            <svg className="w-full h-full" viewBox="0 0 800 180" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#0d631b" stopOpacity="0.25"></stop>
                  <stop offset="100%" stopColor="#0d631b" stopOpacity="0"></stop>
                </linearGradient>
              </defs>
              {/* Horizontal helper lines */}
              <line stroke="#f0f0f0" strokeWidth="1" x1="0" x2="800" y1="45" y2="45"></line>
              <line stroke="#f0f0f0" strokeWidth="1" x1="0" x2="800" y1="90" y2="90"></line>
              <line stroke="#f0f0f0" strokeWidth="1" x1="0" x2="800" y1="135" y2="135"></line>
              
              {/* Filled area */}
              <path 
                d={`M0 120 C 120 110, 240 ${160 - metrics.humedadSuelo}, 380 90 S 600 ${140 - metrics.humedadSuelo / 2}, 800 100 V 180 H 0 Z`} 
                fill="url(#chartFill)"
                className="transition-all duration-700"
              ></path>
              
              {/* Stroke line path */}
              <path 
                className="chart-path transition-all duration-700" 
                d={`M0 120 C 120 110, 240 ${160 - metrics.humedadSuelo}, 380 90 S 600 ${140 - metrics.humedadSuelo / 2}, 800 100`} 
                fill="none" 
                stroke="#0d631b" 
                strokeLinecap="round" 
                strokeWidth="4.5"
              ></path>
              
              {/* Data points */}
              <circle className="animate-pulse" cx="380" cy="90" fill="#0d631b" r="6"></circle>
              <circle cx="800" cy="100" fill="#0d631b" r="5"></circle>
            </svg>
            <div className="flex justify-between mt-3 text-[10px] font-bold text-on-surface-variant/80">
              <span>00:00</span>
              <span>06:00</span>
              <span>12:00</span>
              <span>18:00</span>
              <span className="text-primary font-extrabold">Ahora</span>
            </div>
          </div>
        </section>

        {/* Soil Analysis & Action triggers */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-2xl border-l-4 border-primary border-t border-r border-b border-surface-container-highest shadow-sm">
            <h4 className="font-bold text-xs text-primary mb-1 uppercase tracking-wider">Recomendación de Riego</h4>
            <p className="text-[11px] font-semibold text-on-surface-variant leading-relaxed">
              El suelo se mantiene óptimo. El sistema inteligente tiene programado un micro-riego de mantenimiento a las 18:00 para conservar la humedad ante el pronóstico de sol.
            </p>
          </div>
          <div className="bg-white p-5 rounded-2xl border-l-4 border-secondary border-t border-r border-b border-surface-container-highest shadow-sm">
            <h4 className="font-bold text-xs text-secondary mb-1 uppercase tracking-wider">Análisis Nutricional NPK</h4>
            <p className="text-[11px] font-semibold text-on-surface-variant leading-relaxed">
              La concentración de Nitrógeno, Fósforo y Potasio se encuentra en niveles normales de absorción. Se recomienda esperar al próximo ciclo para fertilización suplementaria.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
