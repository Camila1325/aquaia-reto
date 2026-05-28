import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../services/api";

export default function ManualEntry() {
  const navigate = useNavigate();
  const [humidity, setHumidity] = useState(35);
  const [temperature, setTemperature] = useState(24);
  const [ph, setPh] = useState(6.5);
  const [weatherToday] = useState({ temp: 28, desc: "Soleado", icon: "wb_sunny" });
  
  const [isListening, setIsListening] = useState(false);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [aiRecommendation, setAiRecommendation] = useState("");

  // Determine soil state parameters
  const getSoilBadgeInfo = (val) => {
    if (val < 30) {
      return { text: "Muy seca", class: "bg-error-container text-on-error-container text-xs font-bold px-3.5 py-1.5 rounded-full" };
    }
    if (val < 70) {
      return { text: "Óptima", class: "bg-secondary-container text-on-secondary-container text-xs font-bold px-3.5 py-1.5 rounded-full" };
    }
    return { text: "Húmeda", class: "bg-primary-fixed text-on-primary-fixed-variant text-xs font-bold px-3.5 py-1.5 rounded-full" };
  };

  const badge = getSoilBadgeInfo(humidity);

  // SVG Plant transforms based on soil moisture
  const scale = 0.6 + (humidity / 100) * 0.6;
  const leafSpread = 10 + (humidity / 100) * 45;
  const stemScaleY = 0.7 + (humidity / 100) * 0.5;
  const waterPulseOpacity = humidity / 100;
  const waterPulseWidth = 10 + (humidity * 1.2);

  // Voice capture simulation
  const startListening = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.lang = "es-CO";
      rec.continuous = false;
      rec.onresult = (event) => {
        const text = event.results[0][0].transcript.toLowerCase();
        // Parse numbers
        const match = text.match(/\d+/);
        if (match) {
          const num = Math.min(100, Math.max(0, parseInt(match[0], 10)));
          setHumidity(num);
          
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(`Humedad establecida al ${num} por ciento.`);
            utterance.lang = "es-CO";
            window.speechSynthesis.speak(utterance);
          }
        }
        setIsListening(false);
      };
      rec.onerror = () => setIsListening(false);
      rec.onend = () => setIsListening(false);
      rec.start();
    } else {
      setTimeout(() => {
        const mockVals = [45, 60, 75, 80];
        const randomVal = mockVals[Math.floor(Math.random() * mockVals.length)];
        setHumidity(randomVal);
        setIsListening(false);
        alert(`Simulación de voz: Humedad establecida al ${randomVal}%`);
      }, 1500);
    }
  };

  // Submit and show AI advice
  const handleSubmit = () => {
    // Generate tailored diagnostic advice based on entered values
    let advice = "";
    if (humidity < 30) {
      advice = "El suelo tiene un déficit crítico de agua. Se recomienda activar el Riego Automático por Goteo inmediatamente por 25 minutos para reactivar la absorción de nutrientes.";
    } else if (humidity > 75) {
      advice = "Niveles de agua muy elevados. Se recomienda suspender los próximos riegos programados para evitar encharcamiento y asfixia radicular en el cultivo.";
    } else {
      advice = "Excelente. Los niveles de humedad se encuentran en el rango óptimo. Mantener el ciclo pasivo de irrigación según el pronóstico climático de hoy.";
    }

    if (ph < 5.8) {
      advice += " Además, el pH es ligeramente ácido. Sugerimos dosificar cal agrícola diluida durante la fertilización de la próxima semana.";
    } else if (ph > 7.2) {
      advice += " El suelo presenta tendencia alcalina. Considere aplicar correctores orgánicos a base de azufre para optimizar la salud radicular.";
    }

    setAiRecommendation(advice);
    setShowAiDialog(true);

    // Save metrics persistently in active farm
    const active = apiService.getSelectedFinca();
    if (active) {
      apiService.updateFincaMetrics(active.id, {
        humedadSuelo: humidity,
        temperatura,
        ph: Number(ph),
        ambiente: 65
      });
      window.dispatchEvent(new Event("farm-updated"));
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-32">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest">
        <div className="max-w-7xl mx-auto flex justify-between items-center h-16 px-6">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-primary-container/10 transition-transform active:scale-95 text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined font-bold">arrow_back</span>
          </button>
          <h1 className="text-lg font-bold text-primary tracking-tight">Ingreso Manual</h1>
          <div className="flex items-center gap-4 text-primary">
            <span className="material-symbols-outlined">cloudy</span>
          </div>
        </div>
      </header>

      {/* Main Form container */}
      <main className="mt-6 px-6 max-w-2xl mx-auto space-y-6">
        
        {/* Character Dialog */}
        <section className="flex items-start gap-4">
          <div className="relative flex-shrink-0">
            <img 
              alt="Friendly campesino farmer avatar portrait" 
              className="w-12 h-12 rounded-full border-2 border-primary-fixed-dim object-cover shadow-sm" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuABwRrWygOIUYMfLQ6BjCAg_DuT5zFYHW-QDL78LPoMirL7KelXwm6jWK5XDPr3clImJ5xcuFHCWRZrX9u_TWhHGl6VyTL_2qAjZHBHI1O0Ikf1TbJnEq49YeHcoyySrjwSKa52u8sTihZeCsAFYUPYyDgC4Rk0bdG5TaFAhMKJ0Jw6J4AYSAQB045bNSMUs_uwGVFknElzIYNihtoekX1kJ8QFN4WOYfrpKAD5wM8rrNZ_2vai_VWn8nH33Xb8gyHPc8bDUkqfz1Ie" 
            />
            <div className="absolute -bottom-1 -right-1 bg-primary w-3.5 h-3.5 rounded-full border-2 border-white"></div>
          </div>
          <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-surface-container-highest shadow-sm">
            <p className="text-xs font-semibold text-on-surface-variant leading-relaxed">
              Hola. ¿Cómo siente la tierra hoy? Ingrese las lecturas manuales o use el control deslizante para actualizar el diagnóstico.
            </p>
          </div>
        </section>

        {/* Dynamic Plant Visualizer */}
        <section className="flex flex-col items-center justify-center bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm">
          <div className="relative w-36 h-36 flex items-end justify-center">
            {/* Dynamic Plant Stem and Leaves */}
            <svg 
              className="w-24 h-24 transition-all duration-300" 
              viewBox="0 0 120 120"
              style={{ transform: `scale(${scale * 0.9})` }}
            >
              <path 
                d="M60 110C60 110 60 70 60 40" 
                stroke="#24502c" 
                strokeLinecap="round" 
                strokeWidth="6"
                style={{ transform: `scaleY(${stemScaleY})`, transformOrigin: "bottom" }}
              ></path>
              <path 
                d="M60 70C30 70 20 40 20 40C20 40 30 20 60 70Z" 
                fill="#3c6842"
                style={{ transform: `rotate(${-leafSpread}deg)`, transformOrigin: "60px 70px" }}
              ></path>
              <path 
                d="M60 60C90 60 100 30 100 30C100 30 90 10 60 60Z" 
                fill="#0d631b"
                style={{ transform: `rotate(${leafSpread}deg)`, transformOrigin: "60px 60px" }}
              ></path>
            </svg>
            {/* Water Pulse ring */}
            <div 
              className="absolute bottom-2 left-1/2 -translate-x-1/2 h-3 bg-primary/10 rounded-full blur-md transition-all duration-300" 
              style={{ opacity: waterPulseOpacity, width: `${waterPulseWidth}px` }}
            ></div>
          </div>
          <div className="mt-4">
            <span className={badge.class}>
              {humidity}% · {badge.text}
            </span>
          </div>
        </section>

        {/* Humidity Input Range */}
        <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Humedad de Suelo</label>
            <span className="text-xl font-extrabold text-primary">{humidity}%</span>
          </div>
          <input 
            className="w-full h-2 rounded-full appearance-none cursor-pointer bg-gradient-to-r from-red-500 via-yellow-400 to-primary my-2" 
            max="100" 
            min="0" 
            type="range"
            value={humidity}
            onChange={(e) => setHumidity(Number(e.target.value))}
          />
          <div className="flex justify-between text-[10px] font-bold text-on-surface-variant/80">
            <span>Muy seca</span>
            <span>Óptima</span>
            <span>Húmeda</span>
          </div>
        </section>

        {/* Temperature Input Range */}
        <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <label className="text-xs font-bold text-on-surface-variant uppercase tracking-wider">Temperatura</label>
            <span className="text-xl font-extrabold text-secondary">{temperature}°C</span>
          </div>
          <input 
            className="w-full h-2 rounded-full appearance-none cursor-pointer bg-secondary-container/60 accent-secondary my-2" 
            max="45" 
            min="10" 
            type="range"
            value={temperature}
            onChange={(e) => setTemperature(Number(e.target.value))}
          />
        </section>

        {/* pH Card & Weather Indicators */}
        <section className="grid grid-cols-2 gap-4">
          {/* pH Input Card */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm flex flex-col justify-between">
            <span className="text-[10px] font-bold text-on-surface-variant/80 uppercase tracking-wider">Acidez (pH)</span>
            <div className="mt-4 flex items-center gap-3">
              <input 
                className="w-16 bg-transparent border-b-2 border-primary focus:outline-none text-xl font-extrabold text-on-surface" 
                step="0.1" 
                min="0"
                max="14"
                type="number"
                value={ph}
                onChange={(e) => setPh(e.target.value)}
              />
              <span className="material-symbols-outlined text-secondary">science</span>
            </div>
          </div>

          {/* Weather Indicator Card */}
          <div className="bg-primary text-white p-5 rounded-2xl shadow-sm flex flex-col justify-between">
            <span className="text-[10px] font-bold opacity-80 uppercase tracking-wider">Clima Regional</span>
            <div className="mt-4 flex items-center justify-between">
              <div>
                <p className="text-xl font-extrabold">{weatherToday.temp}°C</p>
                <p className="text-[10px] font-bold opacity-90 mt-0.5">{weatherToday.desc}</p>
              </div>
              <span className="material-symbols-outlined text-3xl">{weatherToday.icon}</span>
            </div>
          </div>
        </section>

        {/* Action Button */}
        <div className="pt-2">
          <button 
            type="button"
            onClick={handleSubmit}
            className="w-full h-14 bg-primary text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
          >
            <span>Ver Recomendación IA</span>
            <span className="material-symbols-outlined text-base">auto_awesome</span>
          </button>
        </div>
      </main>

      {/* Mic FAB simulation */}
      <button 
        onClick={startListening}
        className={`fixed bottom-24 right-6 w-16 h-16 rounded-full shadow-lg flex flex-col items-center justify-center z-50 cursor-pointer transition-all ${
          isListening 
            ? "bg-red-500 text-white animate-pulse" 
            : "bg-secondary-container text-primary hover:bg-secondary-container/80"
        }`}
      >
        <span className="material-symbols-outlined text-2xl">mic</span>
        <span className="text-[8px] font-bold uppercase tracking-wider mt-0.5">{isListening ? "Habla..." : "Voz"}</span>
      </button>

      {/* AI Recommendation Overlay Dialog */}
      {showAiDialog && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white p-6 rounded-2xl max-w-md w-full space-y-4 shadow-xl border border-surface-container-highest">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2 text-primary">
                <span className="material-symbols-outlined">auto_awesome</span>
                <h3 className="font-bold text-sm">Diagnóstico AquaIA</h3>
              </div>
              <button onClick={() => setShowAiDialog(false)} className="text-on-surface-variant hover:opacity-80">
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>
            <p className="text-xs font-semibold text-on-surface-variant leading-relaxed bg-surface-container-low p-4 rounded-xl border">
              {aiRecommendation}
            </p>
            <button 
              onClick={() => {
                setShowAiDialog(false);
                navigate("/panel-control");
              }}
              className="w-full h-11 bg-primary text-white rounded-lg font-bold text-xs hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
            >
              Aplicar Diagnóstico y Volver al Panel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
