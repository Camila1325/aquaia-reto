import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiService } from "../services/api";
import { aiService } from "../services/ai";

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [finca, setFinca] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [showAiConsole, setShowAiConsole] = useState(false);
  const voiceTimeout = useRef(null);

  // Web Speech API references
  const recognitionRef = useRef(null);

  useEffect(() => {
    // Load initial user and selected farm details
    setUser(apiService.getUser());
    setFinca(apiService.getSelectedFinca());

    // Initialize Web Speech Recognition if available
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.lang = "es-CO"; // Colombian Spanish
      rec.continuous = false;
      rec.interimResults = false;

      rec.onstart = () => {
        setIsListening(true);
        setAiMessage("Escuchando tu voz...");
        setShowAiConsole(true);
      };

      rec.onresult = (event) => {
        const text = event.results[0][0].transcript;
        setAiMessage(`Dijiste: "${text}"`);
        
        // Process command
        setTimeout(() => {
          const result = aiService.processVoiceCommand(text);
          setAiMessage(result.message);
          
          // Audio synthesis (Read back)
          if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(result.speakText);
            utterance.lang = 'es-MX'; // Neutral Spanish
            window.speechSynthesis.speak(utterance);
          }

          // Execute action based on voice command
          setTimeout(() => {
            if (result.action === "TOGGLE_IRRIGATION") {
              const updated = apiService.toggleRiego(finca.id);
              if (updated) {
                // Refresh local farm reference
                setFinca(updated);
                // Dispatch event so active pages refresh
                window.dispatchEvent(new Event("farm-updated"));
              }
            } else if (result.action === "NAVIGATE_FARMS") {
              navigate("/mis-fincas");
            } else if (result.action === "NAVIGATE_ALERTS") {
              navigate("/alertas");
            }
            
            // Auto close console after a few seconds
            voiceTimeout.current = setTimeout(() => {
              setShowAiConsole(false);
              setIsListening(false);
            }, 3000);

          }, 1500);

        }, 1000);
      };

      rec.onerror = (e) => {
        console.error("Speech Recognition Error:", e);
        setAiMessage("No logré escucharte bien. Intenta de nuevo.");
        setIsListening(false);
        voiceTimeout.current = setTimeout(() => setShowAiConsole(false), 2500);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }

    // Listener for external farm updates (e.g. from sub-screens)
    const handleFarmUpdate = () => {
      setFinca(apiService.getSelectedFinca());
    };
    window.addEventListener("farm-updated", handleFarmUpdate);

    return () => {
      window.removeEventListener("farm-updated", handleFarmUpdate);
      if (voiceTimeout.current) clearTimeout(voiceTimeout.current);
    };
  }, [navigate, finca?.id]);

  const handleMicClick = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setShowAiConsole(false);
    } else {
      if (recognitionRef.current) {
        if (voiceTimeout.current) clearTimeout(voiceTimeout.current);
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.warn("Recognition already started or error:", e);
        }
      } else {
        // Mock speech assistant if not supported by browser
        setShowAiConsole(true);
        setIsListening(true);
        setAiMessage("Escuchando... (Simulado)");
        
        setTimeout(() => {
          setAiMessage('Dijiste: "activar riego"');
          setTimeout(() => {
            const result = aiService.processVoiceCommand("activar riego");
            setAiMessage(result.message);
            apiService.toggleRiego(finca?.id || "finca_01");
            window.dispatchEvent(new Event("farm-updated"));
            
            if ('speechSynthesis' in window) {
              const utterance = new SpeechSynthesisUtterance(result.speakText);
              utterance.lang = 'es-MX';
              window.speechSynthesis.speak(utterance);
            }
            
            setTimeout(() => {
              setIsListening(false);
              setShowAiConsole(false);
            }, 3000);
          }, 1500);
        }, 2000);
      }
    }
  };

  if (!user || !finca) return <div className="p-8 text-center">Cargando aplicación...</div>;

  const navItems = [
    { label: "Inicio", path: "/panel-control", icon: "home", fill: true },
    { label: "Monitoreo", path: "/monitoreo", icon: "monitoring", fill: false },
    { label: "Fincas", path: "/mis-fincas", icon: "agriculture", fill: false },
    { label: "Alertas", path: "/alertas", icon: "notifications", fill: false, badge: finca.alertas?.length > 0 },
    { label: "Reportes", path: "/reportes", icon: "analytics", fill: false },
    { label: "Perfil", path: "/perfil", icon: "person", fill: false }
  ];

  return (
    <div className="min-h-screen flex flex-col pb-24 md:pb-0 md:pt-16 ripple-bg">
      {/* TopAppBar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-md shadow-sm border-b border-surface-container-highest">
        <div className="flex justify-between items-center w-full px-6 h-16 max-w-7xl mx-auto">
          <Link to="/panel-control" className="flex items-center gap-3 hover:opacity-90">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20">
              <img 
                alt={user.nombre} 
                className="w-full h-full object-cover" 
                src={user.avatar} 
              />
            </div>
            <span className="text-headline-md font-headline-md font-bold text-primary tracking-tight">AquaIA</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to="/chat" className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-all cursor-pointer" title="Asistente AquaIA">
              <span className="material-symbols-outlined text-lg">forum</span>
            </Link>
            <div className="hidden sm:flex items-center gap-2 text-on-surface-variant font-medium text-sm bg-surface-container-low px-3 py-1.5 rounded-full border border-surface-container-highest">
              <span className="material-symbols-outlined text-primary text-lg">location_on</span>
              <span>{finca.nombre}</span>
            </div>
            <div className="flex items-center gap-2 text-on-surface-variant font-medium bg-secondary-container/30 px-3 py-1.5 rounded-full">
              <span className="material-symbols-outlined text-primary animate-pulse">cloudy</span>
              <span className="text-label-sm font-label-sm text-on-secondary-container">{user.clima}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-6 mt-16 md:mt-4 mb-8">
        {children}
      </main>

      {/* Voice Assistant UI Console */}
      {showAiConsole && (
        <div className="fixed bottom-32 right-6 z-50 w-80 max-w-[90vw] glass-panel bg-white/90 p-4 rounded-2xl shadow-xl border-2 border-primary/20 fade-in flex items-center gap-3">
          <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-primary text-white ${isListening ? 'animate-ping' : ''}`}>
            <span className="material-symbols-outlined">
              {isListening ? 'hearing' : 'record_voice_over'}
            </span>
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-sm text-primary">AquaIA Voice Assistant</h4>
            <p className="text-xs text-on-surface-variant leading-relaxed mt-0.5">{aiMessage}</p>
          </div>
        </div>
      )}

      {/* AI Voice Assistant FAB */}
      <button 
        id="voice-assistant-fab"
        onClick={handleMicClick}
        aria-label="Asistente de voz AquaIA"
        className={`fixed bottom-24 md:bottom-8 right-6 w-16 h-16 rounded-full shadow-2xl flex items-center justify-center z-40 transition-all duration-300 transform active:scale-95 ${
          isListening 
            ? "bg-error text-white hover:bg-error/90 animate-bounce" 
            : "bg-primary text-white hover:bg-primary-container hover:scale-105 shadow-primary/30 mic-pulse"
        }`}
      >
        <span className="material-symbols-outlined text-3xl font-bold" style={{ fontVariationSettings: "'FILL' 1" }}>
          {isListening ? 'stop' : 'mic'}
        </span>
      </button>

      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-4 pb-6 pt-3 bg-white/90 backdrop-blur-lg border-t-2 border-surface-container-highest shadow-[0_-8px_24px_rgba(13,99,27,0.04)] md:relative md:border-t-0 md:bg-transparent md:backdrop-blur-none md:pb-8 md:pt-4 md:shadow-none md:justify-center md:gap-8">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center justify-center px-4 py-1.5 transition-all duration-300 rounded-xl relative ${
                isActive
                  ? "bg-secondary-container text-on-secondary-container font-semibold scale-100"
                  : "text-on-surface-variant hover:bg-surface-variant/30 hover:text-primary"
              }`}
            >
              <span 
                className="material-symbols-outlined text-2xl" 
                style={{ fontVariationSettings: isActive || item.fill ? "'FILL' 1" : "'FILL' 0" }}
              >
                {item.icon}
              </span>
              <span className="text-[11px] mt-0.5 font-medium">{item.label}</span>
              
              {item.badge && (
                <div className="absolute top-1.5 right-6 w-2 h-2 bg-error rounded-full ring-2 ring-white"></div>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
