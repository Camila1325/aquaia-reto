import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { aiService } from "../services/ai";
import { apiService } from "../services/api";

export default function Chat() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "ai",
      text: "¡Hola! Soy AquaIA. He estado monitoreando tus cultivos. Las condiciones de hoy son ideales para el crecimiento, pero noto una ligera disminución de humedad en la finca. ¿En qué puedo ayudarte hoy?",
      time: "08:45 AM"
    }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef(null);

  const activeFinca = apiService.getSelectedFinca() || { nombre: "Finca El Paraíso" };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = (text) => {
    if (!text.trim()) return;

    const newMsg = {
      id: Date.now(),
      sender: "user",
      text: text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputValue("");

    // Simulate AI thinking and replying
    setTimeout(() => {
      let aiText = "Entendido. Procesando análisis de suelo satelital para tu finca...";
      let hasData = false;

      // Custom smart rules for agricultural inquiries
      const query = text.toLowerCase();
      if (query.includes("regar") || query.includes("riego")) {
        aiText = `Para la ${activeFinca.nombre}, la humedad de suelo está en un nivel aceptable. Te recomiendo programar un riego corto de 15 minutos al final del día (6:00 PM) para evitar la evaporación por el sol.`;
      } else if (query.includes("clima") || query.includes("llover") || query.includes("lluvia")) {
        aiText = `El reporte climatológico indica cielos parcialmente despejados con 20% de probabilidad de lloviznas ligeras hacia el atardecer. Mantendremos el plan de irrigación preventivo.`;
      } else if (query.includes("alerta") || query.includes("reporte") || query.includes("sensor")) {
        aiText = `Aquí tienes el reporte en tiempo real de los sensores activos de la finca:`;
        hasData = true;
      } else {
        // Fallback to NLP service
        const aiResponse = aiService.processVoiceCommand(text);
        aiText = aiResponse.message;
      }

      const replyMsg = {
        id: Date.now() + 1,
        sender: "ai",
        text: aiText,
        hasWidget: hasData,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, replyMsg]);
    }, 1000);
  };

  const handleMicClick = () => {
    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    if ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();
      rec.lang = "es-CO";
      rec.onresult = (e) => {
        const txt = e.results[0][0].transcript;
        handleSendMessage(txt);
      };
      rec.onend = () => setIsListening(false);
      rec.onerror = () => setIsListening(false);
      rec.start();
    } else {
      setTimeout(() => {
        setIsListening(false);
        handleSendMessage("¿Debo activar el riego ahora?");
      }, 1500);
    }
  };

  const suggestionPills = [
    "¿Debo regar hoy?",
    "¿Va a llover?",
    "Mostrar sensores",
    "Ver reporte"
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-32 flex flex-col justify-between">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-surface-container-highest flex items-center justify-between h-16 px-6">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high active:scale-95 transition-all text-on-surface cursor-pointer"
          >
            <span className="material-symbols-outlined font-bold">arrow_back</span>
          </button>
          <div className="flex items-center gap-2">
            <div className="relative">
              <img 
                alt="AquaIA chatbot assistant representation logo avatar" 
                className="w-9 h-9 rounded-full object-cover border border-primary" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuA60yDwMvxiajzQV3DPePSJ2QGdenmjwE3Z-tSQOPO4Md6mhiArsoDzQBAzaATJe0z6DchO1erK9fXIhAFZPi03EoYoUfOOGwGZDy0f-d6MnxHisXjFuTTFLBOawcUL9I_GQqKFTB6HBW5B48z7uKpsVGbbeD4-1h1kw0OBw7D8JUnT4a-Dbeas3GpIHvh-E6Am8QbryDUVQQJ_r2XuOB2GDX346NL7pW1zael4HL8T6kjCwZxoGp_8TpgA7hKM4Ef8Bbq9LGhK-rUf" 
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-primary border-2 border-white rounded-full"></span>
            </div>
            <div>
              <h2 className="text-xs font-bold text-on-surface">AquaIA Chatbot</h2>
              <span className="text-[9px] font-bold text-primary">En línea</span>
            </div>
          </div>
        </div>

        {/* Small weather widget */}
        <div className="hidden sm:flex items-center gap-3 bg-primary/5 px-3.5 py-1 rounded-full text-primary text-[10px] font-bold">
          <span className="material-symbols-outlined text-xs">cloudy</span>
          <span>24°C • Valle</span>
        </div>
      </header>

      {/* Main chat history list */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-6 py-6 overflow-y-auto space-y-6">
        {messages.map((msg) => {
          const isAi = msg.sender === "ai";
          return (
            <div 
              key={msg.id} 
              className={`flex flex-col gap-1 max-w-[85%] ${!isAi ? "self-end items-end ml-auto" : ""}`}
            >
              <div 
                className={`p-4 rounded-2xl ${
                  isAi 
                    ? "bg-white text-on-surface rounded-tl-none border border-surface-container-highest" 
                    : "bg-primary text-white rounded-tr-none shadow-sm"
                }`}
              >
                <p className="text-xs font-semibold leading-relaxed">{msg.text}</p>

                {/* Optional sensor data chart widget inside chat */}
                {isAi && msg.hasWidget && (
                  <div className="mt-4 p-3 bg-surface-container-low rounded-xl border border-surface-container-highest space-y-3">
                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white p-2.5 rounded-lg flex items-center gap-2 border">
                        <span className="material-symbols-outlined text-primary text-sm">water_drop</span>
                        <div>
                          <p className="text-[9px] text-on-surface-variant font-semibold">Humedad</p>
                          <p className="text-xs font-bold">42% (Aceptable)</p>
                        </div>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg flex items-center gap-2 border">
                        <span className="material-symbols-outlined text-secondary text-sm">check_circle</span>
                        <div>
                          <p className="text-[9px] text-on-surface-variant font-semibold">Sistema</p>
                          <p className="text-xs font-bold text-primary">Óptimo</p>
                        </div>
                      </div>
                    </div>
                    <div className="pt-2 border-t">
                      <p className="text-[9px] text-on-surface-variant italic font-semibold">
                        Recomendación: Riego preventivo nocturno aconsejado.
                      </p>
                    </div>
                  </div>
                )}
              </div>
              <span className="text-[9px] font-bold text-on-surface-variant/70 px-1">
                {isAi ? "AquaIA" : "Tú"} • {msg.time}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </main>

      {/* Bottom control interaction stream */}
      <footer className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-surface-container-highest pt-4 pb-8 z-30">
        <div className="max-w-2xl mx-auto px-6 space-y-3">
          
          {/* Quick pills scrollable list */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {suggestionPills.map((pill, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(pill)}
                className="whitespace-nowrap px-4 py-2 bg-surface-container border border-surface-container-highest text-[10px] font-bold rounded-full hover:bg-primary hover:text-white transition-all active:scale-95 cursor-pointer"
              >
                {pill}
              </button>
            ))}
          </div>

          {/* Text Input Row */}
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <input 
                type="text"
                placeholder="Escribe tu consulta sobre el cultivo..."
                className="w-full h-12 pl-4 pr-16 bg-surface-container-highest rounded-xl border border-transparent focus:border-primary focus:outline-none text-xs font-semibold"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSendMessage(inputValue);
                }}
              />
              <button 
                onClick={handleMicClick}
                className={`absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                  isListening ? "bg-red-500 text-white animate-pulse" : "text-on-surface-variant hover:text-primary"
                }`}
              >
                <span className="material-symbols-outlined text-lg">mic</span>
              </button>
            </div>
            
            <button 
              onClick={() => handleSendMessage(inputValue)}
              className="w-12 h-12 bg-primary text-white rounded-xl flex items-center justify-center hover:bg-primary-container active:scale-95 transition-all shadow-md cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg font-bold">send</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
