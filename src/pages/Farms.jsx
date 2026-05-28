import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../services/api";

export default function Farms() {
  const navigate = useNavigate();
  const [fincas, setFincas] = useState([]);
  const [selectedId, setSelectedId] = useState("");

  const loadFincas = () => {
    setFincas(apiService.getFincas());
    const current = apiService.getSelectedFinca();
    if (current) setSelectedId(current.id);
  };

  useEffect(() => {
    loadFincas();
  }, []);

  const handleSelectFinca = (id) => {
    apiService.selectFinca(id);
    setSelectedId(id);
    // Dispatch event to update the layout and other subscribers
    window.dispatchEvent(new Event("farm-updated"));
    // Redirect to show all metrics, crops, and alerts of this finca in the dashboard
    navigate("/panel-control");
  };

  return (
    <div className="space-y-6 fade-in">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-extrabold text-on-surface tracking-tight">Mis Fincas</h2>
          <p className="text-sm font-semibold text-on-surface-variant/80 mt-1">
            Gestiona tus cultivos y recursos hídricos en cada terreno.
          </p>
        </div>
        <button 
          onClick={() => navigate("/registrar-finca")}
          className="flex items-center justify-center gap-2 h-14 px-6 bg-secondary-container text-on-secondary-container font-label-lg font-bold rounded-xl hover:bg-secondary-fixed transition-all active:scale-[0.98] cursor-pointer shadow-sm border border-secondary-container/20 text-sm"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Agregar Finca +
        </button>
      </div>

      {/* Bento Grid / Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fincas.map((finca) => {
          const isSelected = finca.id === selectedId;
          const isCritico = finca.cultivos.some(c => c.estado === "Crítico");
          
          // Image Fallbacks to make the app look stunning
          const farmImage = finca.id === "finca_01" 
            ? "https://lh3.googleusercontent.com/aida-public/AB6AXuCeADFdlD__XDUUpXOZ6lJ8WDlR-hzF5OCWR0oBgpE3qzJRG9BABeICEJdfZFKpQN9Cg3swmqoxrHGSHUHqdVoa-c3QorfDtEOVX2vYd_KKHA7cOrzEskMYeovt1tWO6EkFb6LtYjW03qRzpxiHOnkjMLZHXJ0XYG6Cbn5Rm8YVT81U16iv6Ig5CUvccUROiQ9uPQTk3MuDbEc3zzbmz-VcngQnkp4h5IxPtaqtZFBDpeaSTFgpUCgoJa2QnRcrV8mpnqAetVsHgV-z"
            : finca.id === "finca_02"
            ? "https://lh3.googleusercontent.com/aida-public/AB6AXuAYKXmRqRk5lvPIf-Ss7TGqu2PwY05QOFRpxoCZIVREm-ZAzLu7noOh6hJYl3vaR2khJSwlIqMoTSu3VeQRSurxdgKQV-dNU3y2LHonyh9aH5yZBOQDuxOnPU2El9tu-GYn28HLdianjKcK-XNdPr-oYn61o9OF7l0zBFkViKKP_0IjZTa5PXmDkwEPJSuFxH9SAD6kgTlPueBE47l6f2MSDu11HrWkltx5LXuJwazmMS0ZBQkHsyxgeHGxocPhu7vFb5ubVW5YET8M"
            : "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&q=80&w=800";

          return (
            <div 
              key={finca.id}
              onClick={() => handleSelectFinca(finca.id)}
              className={`bg-white rounded-2xl overflow-hidden plot-card-shadow border-2 transition-all duration-300 group hover:translate-y-[-4px] hover:shadow-md cursor-pointer ${
                isSelected ? "border-primary shadow-primary/10" : "border-outline-variant/10 hover:border-outline-variant/40"
              }`}
            >
              <div className="relative h-48 w-full">
                <img 
                  alt={finca.nombre} 
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700" 
                  src={farmImage} 
                />
                
                {/* Active/Status badge */}
                <div className="absolute top-4 right-4 glass-indicator px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/50 bg-white/80 backdrop-blur-md">
                  <div className={`w-2.5 h-2.5 rounded-full ${isCritico ? 'bg-error animate-pulse' : 'bg-primary'}`}></div>
                  <span className={`text-xs font-bold ${isCritico ? 'text-error' : 'text-primary'}`}>
                    {isCritico ? 'Revisión Requerida' : 'Estado Óptimo'}
                  </span>
                </div>

                {isSelected && (
                  <div className="absolute bottom-4 left-4 bg-primary text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-[14px]">check_circle</span>
                    Activa
                  </div>
                )}
              </div>

              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-on-surface">{finca.nombre}</h3>
                    <p className="text-xs font-semibold text-on-surface-variant flex items-center gap-1 mt-0.5">
                      <span className="material-symbols-outlined text-xs">location_on</span>
                      {finca.ubicacion}
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-primary text-xl">
                    {finca.riegoActivo ? 'rainy' : 'partly_cloudy_day'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-surface-container-low p-4 rounded-xl border border-surface-container-highest/20">
                    <div className="flex items-center gap-2 text-on-surface-variant mb-1 font-semibold text-xs">
                      <span className="material-symbols-outlined text-base">straighten</span>
                      <span>Tamaño</span>
                    </div>
                    <span className="text-lg font-bold text-on-surface">{finca.tamaño}</span>
                  </div>
                  
                  <div className="bg-surface-container-low p-4 rounded-xl border border-surface-container-highest/20">
                    <div className="flex items-center gap-2 text-on-surface-variant mb-1 font-semibold text-xs">
                      <span className="material-symbols-outlined text-base">eco</span>
                      <span>Cultivos</span>
                    </div>
                    <span className="text-lg font-bold text-on-surface">
                      {finca.cultivosCount > 0 
                        ? finca.cultivos.map(c => c.nombre).join(", ") 
                        : "Ninguno"
                      }
                    </span>
                  </div>
                </div>

                {/* Progress/Growth */}
                <div className="mt-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-semibold text-on-surface-variant">Saturación / Humedad Promedio</span>
                    <span className={`text-xs font-bold ${finca.humedadSuelo < 55 ? 'text-error' : 'text-primary'}`}>
                      {finca.humedadSuelo}%
                    </span>
                  </div>
                  <div className="h-3 w-full bg-surface-container rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-1000 ${finca.humedadSuelo < 55 ? 'bg-error' : 'bg-primary'}`}
                      style={{ width: `${finca.humedadSuelo}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
