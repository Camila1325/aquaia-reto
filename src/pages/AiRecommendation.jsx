import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../services/api";
import { aiService } from "../services/ai";

export default function AiRecommendation() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [finca, setFinca] = useState(null);
  const [insights, setInsights] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [riegoStatus, setRiegoStatus] = useState("");

  useEffect(() => {
    const loadData = () => {
      const currentUser = apiService.getUser();
      const currentFinca = apiService.getSelectedFinca();
      setUser(currentUser);
      setFinca(currentFinca);
      if (currentFinca) {
        setInsights(aiService.getPredictiveInsights(currentFinca));
      }
    };
    loadData();
    window.addEventListener("farm-updated", loadData);
    return () => window.removeEventListener("farm-updated", loadData);
  }, []);

  const handlePlayAudio = () => {
    if (!insights || !finca) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    if ("speechSynthesis" in window) {
      const textToSpeak = `Mire ${user?.nombre || "Juan"}, su finca ${finca.nombre} tiene recomendaciones. ${insights.recommendation} Además, el próximo riego está sugerido para ${insights.nextIrrigationTime}.`;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = "es-CO";
      
      utterance.onend = () => {
        setIsPlaying(false);
      };
      
      utterance.onerror = () => {
        setIsPlaying(false);
      };

      setIsPlaying(true);
      window.speechSynthesis.speak(utterance);
    } else {
      setIsPlaying(true);
      alert("La síntesis de voz no está soportada en este navegador.");
      setTimeout(() => setIsPlaying(false), 3000);
    }
  };

  const handleApplyIrrigation = () => {
    if (!finca) return;
    apiService.toggleRiego(finca.id);
    setRiegoStatus(finca.riegoActivo ? "Apagando el sistema..." : "¡Sistema de riego activado con éxito!");
    setTimeout(() => {
      setRiegoStatus("");
      navigate("/panel-control");
    }, 2000);
  };

  const handleMicClick = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = "es-CO";
      recognition.continuous = false;

      recognition.onresult = async (event) => {
        const text = event.results[0][0].transcript;
        const cmdResult = aiService.processVoiceCommand(text);
        
        if (cmdResult.action === "TOGGLE_IRRIGATION") {
          apiService.toggleRiego(finca.id);
        }
        
        if ("speechSynthesis" in window) {
          const u = new SpeechSynthesisUtterance(cmdResult.speakText);
          u.lang = "es-CO";
          window.speechSynthesis.speak(u);
        } else {
          alert(cmdResult.message);
        }

        setIsListening(false);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
      recognition.start();
    } else {
      setTimeout(() => {
        setIsListening(false);
        alert("Simulación de voz: 'Activar riego programado'.");
        apiService.toggleRiego(finca.id);
      }, 2000);
    }
  };

  if (!user || !finca || !insights) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-background">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-32">
      {/* Top App Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-surface-container-highest">
        <div className="max-w-7xl mx-auto flex justify-between items-center h-16 px-6">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-primary-container/10 transition-transform active:scale-95 text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined font-bold">arrow_back</span>
          </button>
          <h1 className="text-lg font-bold text-primary tracking-tight">Consejo AquaIA</h1>
          <div className="flex items-center gap-4 text-primary">
            <span className="material-symbols-outlined">cloudy</span>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="mt-6 px-6 max-w-md mx-auto space-y-6 fade-in animate-fade-in">
        {/* Header Title */}
        <section className="space-y-1">
          <h2 className="text-2xl font-extrabold text-on-surface tracking-tight">Consejo de AquaIA</h2>
          <p className="text-xs font-bold text-on-surface-variant/80 uppercase tracking-widest">Asistente Virtual de Riego</p>
        </section>

        {/* AI Character Suggestion Bubble */}
        <section className="flex items-end gap-3 relative">
          <div className="w-16 h-16 rounded-2xl flex-shrink-0 overflow-hidden shadow-md border-2 border-primary-container">
            <img 
              alt="Farmer AI Avatar" 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDu3XKbs97ywCuZJx_p-FmHgyLOd0PO5rI0oNQ4s0xTVPlf3Tc2J46I0wi0oMIBEfTK_44Up17UjiBRUNbG3ZCWJT1y93BrbdC9YehXA3qUTa9BDpqvQ7u8Ade1-zyuiYWLyNGX3qXDyM2ArRTPwqZqTYUCvF-M-6L73ElkSFCZKyO_6h3FEiuA4LBqbC-u77gHNkI6ATNDajH1YH3-CpNCATn-0vzqEUWgTXsuBaAaGQ2y9r491wSm0xg6EtWPlOcwhp8QwyY3FRZa"
            />
          </div>
          
          <div className="glass-panel relative p-5 rounded-2xl rounded-bl-none shadow-md bg-white border border-surface-container-highest flex-1">
            <div className="flex justify-between items-start mb-2">
              <span className="text-primary font-bold text-xs uppercase tracking-wider">Sugerencia Personalizada</span>
              <button 
                onClick={handlePlayAudio}
                className="flex items-center gap-2 text-primary bg-primary-container/10 px-3 py-1.5 rounded-full active:scale-95 transition-transform cursor-pointer hover:bg-primary-container/20"
                id="playAudio"
              >
                <div className="audio-wave flex gap-0.5 items-center h-4">
                  {[...Array(5)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-0.5 bg-primary rounded-full transition-all`} 
                      style={{ 
                        animationDelay: `${i * 0.15}s`, 
                        height: isPlaying ? "100%" : "4px",
                        animationName: isPlaying ? "audio-bar-wave" : "none",
                        animationDuration: "0.8s",
                        animationIterationCount: "infinite",
                        animationTimingFunction: "ease-in-out"
                      }}
                    />
                  ))}
                </div>
                <span className="material-symbols-outlined text-sm font-bold">
                  {isPlaying ? "stop" : "volume_up"}
                </span>
              </button>
            </div>
            
            <p className="text-sm text-on-surface leading-relaxed font-medium">
              "Mire <span className="text-primary font-bold">{user.nombre}</span>, analizando su finca <span className="font-bold">{finca.nombre}</span>, noto lo siguiente: <span className="text-primary-fixed-dim font-bold">{insights.recommendation}</span>"
            </p>
          </div>
        </section>

        {/* Prediction Data Cards */}
        <section className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm space-y-4">
          <div className="flex justify-between items-center border-b pb-2.5">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Nivel de Riesgo</span>
            <span className={`text-xs font-bold px-3 py-1 rounded-full ${
              insights.riskLevel === "Alto" 
                ? "bg-error-container text-on-error-container" 
                : "bg-secondary-container text-on-secondary-container"
            }`}>
              {insights.riskLevel}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-surface-container-low rounded-xl border border-surface-container-highest">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">Eficiencia Hídrica</span>
              <span className="text-base font-extrabold text-primary block mt-1">{insights.irrigationEfficiency}</span>
            </div>
            <div className="p-3 bg-surface-container-low rounded-xl border border-surface-container-highest">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block">Tasa Evapotranspiración</span>
              <span className="text-base font-extrabold text-secondary block mt-1">{insights.evapotranspirationRate}</span>
            </div>
          </div>

          <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest block">Próximo Ciclo Sugerido</span>
            <p className="text-xs font-bold text-on-surface mt-1 leading-normal">{insights.nextIrrigationTime}</p>
          </div>

          <div className="p-4 bg-secondary-container/10 rounded-xl border border-secondary/15">
            <span className="text-[10px] font-bold text-secondary uppercase tracking-widest block">Proyección de Cosecha</span>
            <p className="text-xs font-bold text-on-surface mt-1 leading-normal">{insights.cropYieldForecast}</p>
          </div>
        </section>

        {riegoStatus && (
          <div className="p-3.5 bg-secondary-container text-on-secondary-container text-xs font-bold rounded-xl text-center animate-pulse">
            {riegoStatus}
          </div>
        )}

        {/* Main Action Call */}
        <section>
          <button 
            onClick={handleApplyIrrigation}
            className="w-full h-14 bg-primary text-white rounded-2xl font-bold text-sm flex items-center justify-center gap-3 shadow-lg shadow-primary/20 hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
              water_drop
            </span>
            {finca.riegoActivo ? "Apagar riego ahora" : "Aplicar riego recomendado ahora"}
          </button>
        </section>

        {/* Weather Forecast Strip */}
        <section className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm">
          <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest mb-4">Pronóstico para Hoy</h3>
          <div className="flex justify-between items-center px-2">
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase">Mañana</span>
              <span className="material-symbols-outlined text-primary text-xl">sunny</span>
              <span className="text-xs font-bold">24°C</span>
            </div>
            <div className="w-px h-8 bg-surface-container-highest"></div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase">Tarde</span>
              <span className="material-symbols-outlined text-error text-xl animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>wb_sunny</span>
              <span className="text-xs font-bold">31°C</span>
            </div>
            <div className="w-px h-8 bg-surface-container-highest"></div>
            <div className="flex flex-col items-center gap-1">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase">Noche</span>
              <span className="material-symbols-outlined text-on-surface-variant text-xl">cloud</span>
              <span className="text-xs font-bold">19°C</span>
            </div>
          </div>
        </section>

        {/* Voice Assistant Trigger */}
        <section className="flex justify-center pt-2">
          <button 
            onClick={handleMicClick}
            className={`w-20 h-20 rounded-full flex flex-col items-center justify-center shadow-lg transition-all active:scale-[0.95] cursor-pointer ${
              isListening 
                ? "bg-red-500 text-white animate-pulse" 
                : "bg-secondary-container text-primary hover:bg-secondary-container/85"
            }`}
          >
            <span className="material-symbols-outlined text-3xl">mic</span>
            <span className="text-[9px] font-bold uppercase tracking-wider mt-0.5">
              {isListening ? "Escuchando..." : "Comando"}
            </span>
          </button>
        </section>
      </main>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes audio-bar-wave {
          0%, 100% { height: 4px; }
          50% { height: 16px; }
        }
      `}} />
    </div>
  );
}
