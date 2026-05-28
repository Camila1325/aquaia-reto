import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../services/api";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    nombre: "Camila Toro",
    email: "camila.toro@aquaia.co",
    region: "Valle del Cauca",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuB0G7SNgKtSwi4AVAqk9gB_R_iFnzO7eAh1on_KjyS-xcT_Gwsde1cAHgBgCACl11u6R0ttktyHg62Aza8thjq0W2dKkmdXERdhpHOAIsa2XIwBnV6TQdKiw-shna7ne1Q1Rp8tSZvK4d6WNwFBgpvBtrKb0Z3FPXle7ozTvRk5vilkNyM4smAO_1UY5yyc7ujat1XF0WFlavSW2Qyc8XPc3cm-IHYdroVvsvfFh2-spmDRUiWiCElPfJZFc5N4j_y72oe0DVjJkrIb"
  });

  // Settings states
  const [voiceAssistant, setVoiceAssistant] = useState(true);
  const [audioNotifs, setAudioNotifs] = useState(false);
  const [easyReading, setEasyReading] = useState(false);
  
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [fincasCount, setFincasCount] = useState(1);

  useEffect(() => {
    // Load actual fincas count
    const list = apiService.getFincas();
    setFincasCount(list.length || 1);

    // Load any user data if present
    const storedUser = localStorage.getItem("aquaia_user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {}
    }
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem("aquaia_user", JSON.stringify(user));
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 2000);
  };

  const avatarsList = [
    "https://lh3.googleusercontent.com/aida-public/AB6AXuB0G7SNgKtSwi4AVAqk9gB_R_iFnzO7eAh1on_KjyS-xcT_Gwsde1cAHgBgCACl11u6R0ttktyHg62Aza8thjq0W2dKkmdXERdhpHOAIsa2XIwBnV6TQdKiw-shna7ne1Q1Rp8tSZvK4d6WNwFBgpvBtrKb0Z3FPXle7ozTvRk5vilkNyM4smAO_1UY5yyc7ujat1XF0WFlavSW2Qyc8XPc3cm-IHYdroVvsvfFh2-spmDRUiWiCElPfJZFc5N4j_y72oe0DVjJkrIb",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuC6MYuECik2vdU0Wc1VyHpAVGnZJfjkZhnOa5k6TVJOJgsJ0Jl_mZM6clt_E3YuTcTNN1uALwDScKSfmuCH7Um1yvp6KOs-zQhQcPFFZ4gpisubp9rLBh0OvqVq-ne3klZbcDhWFNEeKavEYJvL8KCkDft73aU79S13bymqSPl961HHSrtMbrExSItPBZ7ZZmW26O_2VtLrR7XKEG9ZxK-a68UVAJX0ex5cxNaatRRcNkPvYSxKMZIBJ1q70BcvSl9GBlu5L6Lo3_kO",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuABwRrWygOIUYMfLQ6BjCAg_DuT5zFYHW-QDL78LPoMirL7KelXwm6jWK5XDPr3clImJ5xcuFHCWRZrX9u_TWhHGl6VyTL_2qAjZHBHI1O0Ikf1TbJnEq49YeHcoyySrjwSKa52u8sTihZeCsAFYUPYyDgC4Rk0bdG5TaFAhMKJ0Jw6J4AYSAQB045bNSMUs_uwGVFknElzIYNihtoekX1kJ8QFN4WOYfrpKAD5wM8rrNZ_2vai_VWn8nH33Xb8gyHPc8bDUkqfz1Ie"
  ];

  const cycleAvatar = () => {
    const idx = avatarsList.indexOf(user.avatar);
    const nextIdx = (idx + 1) % avatarsList.length;
    setUser({ ...user, avatar: avatarsList[nextIdx] });
  };

  const handleLogout = () => {
    localStorage.removeItem("aquaia_user");
    localStorage.removeItem("aquaia_selected_finca_id");
    // Clear storage and dispatch update
    window.dispatchEvent(new Event("farm-updated"));
    navigate("/login");
  };

  return (
    <div className={`bg-surface text-on-surface min-h-screen pb-32 transition-all ${easyReading ? "text-lg font-bold" : ""}`}>
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 bg-surface/90 backdrop-blur-md border-b border-surface-container-highest">
        <div className="flex justify-between items-center w-full px-6 h-16 max-w-7xl mx-auto">
          <h1 className="text-xl font-extrabold text-primary tracking-tight">Perfil del Agricultor</h1>
          <span className="material-symbols-outlined text-primary font-bold">eco</span>
        </div>
      </header>

      {/* Main Container */}
      <main className="mt-6 px-6 max-w-2xl mx-auto space-y-6">
        
        {/* Profile Card Header */}
        <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm text-center relative overflow-hidden">
          <div className="absolute top-4 right-4">
            <button 
              onClick={cycleAvatar} 
              className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-all cursor-pointer"
              title="Cambiar avatar"
            >
              <span className="material-symbols-outlined text-sm font-bold">cached</span>
            </button>
          </div>
          
          <div className="w-24 h-24 rounded-full border-4 border-primary mx-auto overflow-hidden relative group">
            <img 
              alt="Farmer Profile Avatar" 
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" 
              src={user.avatar} 
            />
          </div>

          <h2 className="text-xl font-extrabold text-on-surface mt-4">{user.nombre}</h2>
          <p className="text-xs font-semibold text-on-surface-variant/80 mt-1">{user.email}</p>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-surface-container-highest">
            <div className="text-center">
              <span className="text-xl font-extrabold text-primary">{fincasCount}</span>
              <p className="text-[10px] font-bold text-on-surface-variant uppercase mt-1">Fincas</p>
            </div>
            <div className="text-center border-x border-surface-container-highest">
              <span className="text-xl font-extrabold text-on-surface">320L</span>
              <p className="text-[10px] font-bold text-on-surface-variant uppercase mt-1">Ahorro Prom</p>
            </div>
            <div className="text-center">
              <span className="text-xl font-extrabold text-primary">94%</span>
              <p className="text-[10px] font-bold text-on-surface-variant uppercase mt-1">Eficiencia</p>
            </div>
          </div>

          <button 
            type="button"
            onClick={handleLogout}
            className="mt-6 w-full h-11 border-2 border-error text-error font-bold text-xs rounded-xl flex items-center justify-center gap-2 hover:bg-error-container/10 active:scale-[0.98] transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm font-bold">logout</span>
            <span>Cerrar Sesión</span>
          </button>
        </section>

        {/* Accessibility & Voice Settings */}
        <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-primary border-b border-surface-container-highest pb-3">
            <span className="material-symbols-outlined">accessibility_new</span>
            <h3 className="font-bold text-xs uppercase tracking-wider">Acesibilidad y Asistencia</h3>
          </div>

          {/* Switch 1 */}
          <div className="flex justify-between items-center py-1">
            <div>
              <h4 className="font-bold text-xs text-on-surface">Asistente de Voz Activo</h4>
              <p className="text-[10px] font-semibold text-on-surface-variant mt-0.5">Habilita lectura y comandos inteligentes</p>
            </div>
            <button 
              onClick={() => setVoiceAssistant(!voiceAssistant)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                voiceAssistant ? "bg-primary" : "bg-surface-container-highest"
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-sm transition-transform ${
                voiceAssistant ? "right-0.5" : "left-0.5"
              }`}></div>
            </button>
          </div>

          {/* Switch 2 */}
          <div className="flex justify-between items-center py-1">
            <div>
              <h4 className="font-bold text-xs text-on-surface">Notificaciones Auditivas</h4>
              <p className="text-[10px] font-semibold text-on-surface-variant mt-0.5">Dicta lecturas de sensores automáticamente</p>
            </div>
            <button 
              onClick={() => setAudioNotifs(!audioNotifs)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                audioNotifs ? "bg-primary" : "bg-surface-container-highest"
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-sm transition-transform ${
                audioNotifs ? "right-0.5" : "left-0.5"
              }`}></div>
            </button>
          </div>

          {/* Switch 3 */}
          <div className="flex justify-between items-center py-1">
            <div>
              <h4 className="font-bold text-xs text-on-surface">Modo Lectura Fácil</h4>
              <p className="text-[10px] font-semibold text-on-surface-variant mt-0.5">Agranda las fuentes para mayor legibilidad</p>
            </div>
            <button 
              onClick={() => setEasyReading(!easyReading)}
              className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                easyReading ? "bg-primary" : "bg-surface-container-highest"
              }`}
            >
              <div className={`w-5 h-5 rounded-full bg-white absolute top-0.5 shadow-sm transition-transform ${
                easyReading ? "right-0.5" : "left-0.5"
              }`}></div>
            </button>
          </div>
        </section>

        {/* User Account Settings Form */}
        <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm">
          <div className="flex justify-between items-center border-b border-surface-container-highest pb-3 mb-4">
            <div className="flex items-center gap-2 text-primary">
              <span className="material-symbols-outlined">settings</span>
              <h3 className="font-bold text-xs uppercase tracking-wider">Datos de la Cuenta</h3>
            </div>
            {!isEditing && (
              <button 
                onClick={() => setIsEditing(true)}
                className="text-xs font-bold text-primary hover:opacity-85 cursor-pointer flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
                <span>Editar</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">Nombre Completo</label>
              <input 
                type="text" 
                disabled={!isEditing}
                className="w-full bg-surface-container-low border border-surface-container-highest rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-primary disabled:opacity-70 disabled:cursor-not-allowed"
                value={user.nombre}
                onChange={(e) => setUser({ ...user, nombre: e.target.value })}
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">Correo Electrónico</label>
              <input 
                type="email" 
                disabled={!isEditing}
                className="w-full bg-surface-container-low border border-surface-container-highest rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-primary disabled:opacity-70 disabled:cursor-not-allowed"
                value={user.email}
                onChange={(e) => setUser({ ...user, email: e.target.value })}
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider block mb-1">Región de Cultivo</label>
              <input 
                type="text" 
                disabled={!isEditing}
                className="w-full bg-surface-container-low border border-surface-container-highest rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:border-primary disabled:opacity-70 disabled:cursor-not-allowed"
                value={user.region}
                onChange={(e) => setUser({ ...user, region: e.target.value })}
              />
            </div>

            {isEditing && (
              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 h-11 bg-surface-container-high text-on-surface rounded-xl font-bold text-xs active:scale-95 transition-all cursor-pointer"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="flex-1 h-11 bg-primary text-white rounded-xl font-bold text-xs hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
                >
                  Guardar Datos
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Status Toast */}
        {saveSuccess && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-primary text-white px-5 py-3 rounded-full font-bold text-xs shadow-lg animate-bounce z-50">
            ¡Perfil actualizado con éxito!
          </div>
        )}
      </main>
    </div>
  );
}
