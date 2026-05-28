import React from "react";
import { useNavigate } from "react-router-dom";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-6 py-12 bg-background relative overflow-hidden text-center">
      {/* Soft Glow behind illustration */}
      <div className="absolute inset-0 bg-primary/5 blur-[120px] rounded-full scale-75 pointer-events-none"></div>

      <main className="relative z-10 max-w-md w-full flex flex-col items-center gap-6">
        {/* Animated Agriculture illustration container */}
        <div className="relative w-48 h-48 rounded-full border-4 border-white/60 p-4 shadow-2xl bg-white/20 backdrop-blur-md overflow-hidden flex items-center justify-center">
          <span className="material-symbols-outlined text-primary text-[96px] animate-bounce" style={{ animationDuration: "3s" }}>
            nature_people
          </span>
        </div>

        {/* Text Area */}
        <div className="space-y-2">
          <h1 className="text-8xl font-black text-primary/30 tracking-widest font-headline-lg">404</h1>
          <h2 className="text-2xl font-extrabold text-on-surface tracking-tight">Terreno Desconocido</h2>
          <p className="text-sm font-semibold text-on-surface-variant max-w-xs mx-auto leading-relaxed">
            Parece que te has desviado del camino. La página que estás buscando no se encuentra en nuestros cultivos.
          </p>
        </div>

        {/* Navigation Buttons */}
        <div className="w-full flex flex-col gap-3">
          <button
            onClick={() => navigate("/panel-control")}
            className="w-full h-14 bg-primary text-white font-label-lg rounded-full shadow-lg shadow-primary/20 hover:bg-primary-container active:scale-[0.98] transition-all flex items-center justify-center gap-2 font-bold cursor-pointer"
          >
            <span className="material-symbols-outlined text-lg">home</span>
            <span>Volver al Panel Principal</span>
          </button>
          
          <button
            onClick={() => navigate(-1)}
            className="w-full h-14 bg-white/40 border-2 border-primary/10 text-primary font-label-lg rounded-full backdrop-blur-md hover:bg-white/60 active:scale-[0.98] transition-all font-bold cursor-pointer"
          >
            Regresar a la Página Anterior
          </button>
        </div>
      </main>

      {/* Floating decorative agricultural icons */}
      <div className="absolute top-[15%] left-[10%] bg-white/80 p-3 rounded-2xl shadow-sm animate-pulse opacity-40">
        <span className="material-symbols-outlined text-primary font-bold">eco</span>
      </div>
      <div className="absolute bottom-[20%] right-[10%] bg-white/80 p-3 rounded-2xl shadow-sm animate-pulse opacity-40" style={{ animationDelay: "1s" }}>
        <span className="material-symbols-outlined text-primary font-bold">water_drop</span>
      </div>
    </div>
  );
}
