import React, { useState } from "react";

export default function Reports() {
  const [period, setPeriod] = useState("30"); // "7", "30", "90"
  const [speaking, setSpeaking] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState("");

  // Period specific statistics
  const stats = {
    "7": {
      ahorrado: "105L",
      usado: "650L",
      productividad: "+8%",
      dias: "5/7",
      eficienciaActual: 92,
      eficienciaAnterior: 80,
      bars: [
        { label: "Lun", val: "45L", height: "40%" },
        { label: "Mar", val: "90L", height: "70%" },
        { label: "Mié", val: "60L", height: "50%" },
        { label: "Jue", val: "110L", height: "85%" },
        { label: "Vie", val: "85L", height: "65%" }
      ]
    },
    "30": {
      ahorrado: "450L",
      usado: "2,800L",
      productividad: "+12%",
      dias: "22/30",
      eficienciaActual: 88,
      eficienciaAnterior: 72,
      bars: [
        { label: "Sem 1", val: "120L", height: "66%" },
        { label: "Sem 2", val: "280L", height: "80%" },
        { label: "Sem 3", val: "90L", height: "50%" },
        { label: "Sem 4", val: "350L", height: "100%" }
      ]
    },
    "90": {
      ahorrado: "1,420L",
      usado: "8,900L",
      productividad: "+18%",
      dias: "68/90",
      eficienciaActual: 95,
      eficienciaAnterior: 75,
      bars: [
        { label: "Mes 1", val: "410L", height: "70%" },
        { label: "Mes 2", val: "520L", height: "90%" },
        { label: "Mes 3", val: "490L", height: "80%" }
      ]
    }
  };

  const currentStats = stats[period];

  const handleHearAI = () => {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const text = `¡Excelente trabajo! Este mes has ahorrado un 15 por ciento más de agua que el mes pasado, equivalentes a ${currentStats.ahorrado} litros. Tu eficiencia promedio es del ${currentStats.eficienciaActual} por ciento. ¡Sigue así!`;
    
    if ('speechSynthesis' in window) {
      setSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "es-CO";
      utterance.onend = () => setSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      alert(text);
    }
  };

  const handleExportPDF = () => {
    setExporting(true);
    setExportMessage("Compilando métricas y análisis de suelo satelital...");
    
    setTimeout(() => {
      setExportMessage("Generando firma digital de AquaIA con sello de precisión...");
      setTimeout(() => {
        setExportMessage("¡Reporte PDF descargado con éxito!");
        setTimeout(() => {
          setExporting(false);
        }, 1500);
      }, 1200);
    }, 1200);
  };

  const handleShare = () => {
    const text = `¡Miras mis logros con AquaIA! He ahorrado ${currentStats.ahorrado} de agua con una eficiencia de riego del ${currentStats.eficienciaActual}%. AquaIA, Inteligencia Artificial para el agro Colombiano.`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-32">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest">
        <div className="flex justify-between items-center w-full px-6 h-16 max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-primary overflow-hidden">
              <img 
                alt="Farmer Profile" 
                className="w-full h-full object-cover" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuB0G7SNgKtSwi4AVAqk9gB_R_iFnzO7eAh1on_KjyS-xcT_Gwsde1cAHgBgCACl11u6R0ttktyHg62Aza8thjq0W2dKkmdXERdhpHOAIsa2XIwBnV6TQdKiw-shna7ne1Q1Rp8tSZvK4d6WNwFBgpvBtrKb0Z3FPXle7ozTvRk5vilkNyM4smAO_1UY5yyc7ujat1XF0WFlavSW2Qyc8XPc3cm-IHYdroVvsvfFh2-spmDRUiWiCElPfJZFc5N4j_y72oe0DVjJkrIb" 
              />
            </div>
            <h1 className="text-xl font-bold text-primary tracking-tight">Reportes</h1>
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-surface-container-high transition-all active:scale-95 text-primary">
            <span className="material-symbols-outlined font-bold">cloud</span>
          </button>
        </div>
      </header>

      {/* Main content container */}
      <main className="mt-6 px-6 max-w-2xl mx-auto space-y-6">
        
        {/* Time Selector Pills */}
        <div className="bg-surface-container-low p-1.5 rounded-full flex gap-1 border border-surface-container-highest">
          {[
            { id: "7", label: "7 días" },
            { id: "30", label: "30 días" },
            { id: "90", label: "3 meses" }
          ].map((item) => {
            const isActive = period === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPeriod(item.id)}
                className={`flex-1 py-2 rounded-full font-bold text-xs transition-all cursor-pointer ${
                  isActive 
                    ? "bg-primary text-white shadow-sm" 
                    : "text-on-surface-variant hover:bg-white"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* AI Insight Summary */}
        <section className="bg-white p-6 rounded-2xl border border-primary/20 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <span className="material-symbols-outlined text-[120px] text-primary">psychology</span>
          </div>
          <div className="flex items-start gap-4 relative z-10">
            <div className="shrink-0">
              <div className="w-14 h-14 rounded-full bg-secondary-container flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
                <img 
                  className="w-full h-full object-cover" 
                  alt="Colombia Campesino Farmer avatar avatar representation" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuC6MYuECik2vdU0Wc1VyHpAVGnZJfjkZhnOa5k6TVJOJgsJ0Jl_mZM6clt_E3YuTcTNN1uALwDScKSfmuCH7Um1yvp6KOs-zQhQcPFFZ4gpisubp9rLBh0OvqVq-ne3klZbcDhWFNEeKavEYJvL8KCkDft73aU79S13bymqSPl961HHSrtMbrExSItPBZ7ZZmW26O_2VtLrR7XKEG9ZxK-a68UVAJX0ex5cxNaatRRcNkPvYSxKMZIBJ1q70BcvSl9GBlu5L6Lo3_kO" 
                />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold leading-relaxed text-on-surface-variant">
                ¡Excelente trabajo! Durante este ciclo has ahorrado un <span className="font-bold text-primary">15% más de agua</span> que en la temporada previa, manteniendo la salud de tus cultivos al máximo.
              </p>
              <button 
                onClick={handleHearAI}
                className={`flex items-center gap-2 font-bold text-xs transition-colors cursor-pointer ${
                  speaking ? "text-red-500 animate-pulse" : "text-primary hover:text-primary-container"
                }`}
              >
                <span className="material-symbols-outlined text-base">
                  {speaking ? "volume_off" : "volume_up"}
                </span>
                <span>{speaking ? "Detener audio" : "Escuchar análisis inteligente"}</span>
              </button>
            </div>
          </div>
        </section>

        {/* Dynamic metrics grid */}
        <section className="grid grid-cols-2 gap-4">
          {/* Card 1 */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <span className="material-symbols-outlined text-primary bg-primary/10 p-2 rounded-full text-lg">water_drop</span>
              <span className="text-primary font-bold flex items-center text-[10px] bg-primary/5 px-2 py-0.5 rounded-full">
                <span className="material-symbols-outlined text-xs mr-0.5">trending_up</span>
                Óptimo
              </span>
            </div>
            <div>
              <p className="text-on-surface-variant font-bold text-[10px] uppercase tracking-wider">Agua Ahorrada</p>
              <h3 className="text-2xl font-extrabold text-primary mt-1">{currentStats.ahorrado}</h3>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm flex flex-col justify-between">
            <div className="flex items-center mb-3">
              <span className="material-symbols-outlined text-blue-500 bg-blue-500/10 p-2 rounded-full text-lg">opacity</span>
            </div>
            <div>
              <p className="text-on-surface-variant font-bold text-[10px] uppercase tracking-wider">Litros Usados</p>
              <h3 className="text-2xl font-extrabold text-on-surface mt-1">{currentStats.usado}</h3>
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm flex flex-col justify-between">
            <div className="flex items-center mb-3">
              <span className="material-symbols-outlined text-secondary bg-secondary-container/30 p-2 rounded-full text-lg">potted_plant</span>
            </div>
            <div>
              <p className="text-on-surface-variant font-bold text-[10px] uppercase tracking-wider">Productividad</p>
              <h3 className="text-2xl font-extrabold text-primary mt-1">{currentStats.productividad}</h3>
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm flex flex-col justify-between">
            <div className="flex items-center mb-3">
              <span className="material-symbols-outlined text-amber-500 bg-amber-500/10 p-2 rounded-full text-lg">calendar_today</span>
            </div>
            <div>
              <p className="text-on-surface-variant font-bold text-[10px] uppercase tracking-wider">Días de Riego</p>
              <h3 className="text-2xl font-extrabold text-on-surface mt-1">{currentStats.dias}</h3>
            </div>
          </div>
        </section>

        {/* Dynamic bar chart */}
        <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-sm text-on-surface">Consumo vs Ahorro</h3>
              <p className="text-[10px] text-on-surface-variant font-semibold mt-0.5">Distribución acumulada del periodo</p>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant text-lg">legend_toggle</span>
          </div>

          <div className="h-48 w-full flex items-end justify-around pb-2 px-2 relative">
            {currentStats.bars.map((bar, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5 w-12 z-10">
                <span className="text-[9px] font-bold text-primary">{bar.val}</span>
                {/* Fixed height wrapper to prevent percentage height collapse */}
                <div className="h-28 w-8 flex items-end">
                  <div 
                    className="w-full bg-primary rounded-t-full relative shadow-sm transition-all duration-700 ease-out" 
                    style={{ height: bar.height }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent rounded-t-full"></div>
                  </div>
                </div>
                <span className="text-[9px] font-bold text-on-surface-variant/80">{bar.label}</span>
              </div>
            ))}
            <div className="w-full h-px bg-surface-container-highest absolute bottom-6 left-0"></div>
          </div>
        </section>

        {/* comparative progress bars */}
        <section className="space-y-3">
          <h4 className="font-bold text-xs text-primary uppercase tracking-widest ml-1">Periodo vs Anterior</h4>
          <div className="bg-white p-5 rounded-2xl border border-surface-container-highest shadow-sm space-y-4">
            <div>
              <div className="flex justify-between mb-1.5 text-xs font-bold">
                <span className="text-on-surface-variant">Eficiencia del Ciclo Actual</span>
                <span className="text-primary">{currentStats.eficienciaActual}%</span>
              </div>
              <div className="h-3 w-full bg-surface-container rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-1000" 
                  style={{ width: `${currentStats.eficienciaActual}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1.5 text-xs font-bold">
                <span className="text-on-surface-variant">Eficiencia del Ciclo Anterior</span>
                <span className="text-on-surface-variant/70">{currentStats.eficienciaAnterior}%</span>
              </div>
              <div className="h-3 w-full bg-surface-container rounded-full overflow-hidden">
                <div 
                  className="h-full bg-secondary rounded-full transition-all duration-1000" 
                  style={{ width: `${currentStats.eficienciaAnterior}%` }}
                ></div>
              </div>
            </div>
          </div>
        </section>

        {/* PDF Export overlay / banner actions */}
        <section className="grid grid-cols-2 gap-4">
          <button 
            onClick={handleExportPDF}
            disabled={exporting}
            className="h-12 bg-surface-container-high text-on-surface rounded-full font-bold text-xs flex items-center justify-center gap-2 hover:bg-surface-container-highest active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">picture_as_pdf</span>
            <span>{exporting ? "Exportando..." : "Exportar PDF"}</span>
          </button>
          
          <button 
            onClick={handleShare}
            className="h-12 bg-[#25D366] text-white rounded-full font-bold text-xs flex items-center justify-center gap-2 hover:brightness-95 active:scale-95 transition-all shadow-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">share</span>
            <span>Compartir</span>
          </button>
        </section>
      </main>

      {/* Export Loader Modal */}
      {exporting && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6 animate-fade-in">
          <div className="bg-white p-6 rounded-2xl max-w-sm w-full text-center space-y-4 shadow-xl border border-surface-container-highest">
            <span className="material-symbols-outlined text-primary text-5xl animate-spin">sync</span>
            <h3 className="font-bold text-base text-on-surface">Generando Reporte</h3>
            <p className="text-xs font-semibold text-on-surface-variant leading-relaxed">{exportMessage}</p>
          </div>
        </div>
      )}
    </div>
  );
}
