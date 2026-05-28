import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiService } from "../services/api";

const CROP_OPTIONS = [
  { id: "maiz", nombre: "Maíz", icon: "grass", type: "agriculture" },
  { id: "papa", nombre: "Papa", icon: "radio_button_checked", type: "spa" },
  { id: "tomate", nombre: "Tomate", icon: "nutrition", type: "energy_savings_leaf" },
  { id: "cafe", nombre: "Café", icon: "eco", type: "coffee" }
];

const IRRIGATION_OPTIONS = [
  { 
    id: "goteo", 
    nombre: "Riego por Goteo", 
    desc: "Uso eficiente de agua directo a la raíz.", 
    icon: "water_drop", 
    bg: "bg-secondary-container/40" 
  },
  { 
    id: "manual", 
    nombre: "Riego Manual", 
    desc: "Intervención directa con manguera o regadera.", 
    icon: "hand_gesture", 
    bg: "bg-surface-container" 
  },
  { 
    id: "aspersion", 
    nombre: "Riego por Aspersión", 
    desc: "Distribución de lluvia artificial por aspersores.", 
    icon: "sprinkler", 
    bg: "bg-surface-container" 
  }
];

export default function RegisterFarm() {
  const navigate = useNavigate();
  const [step, setStep] = useState(2); // Start at Step 2 (Information)
  const [loading, setLoading] = useState(false);

  // Form State
  const [nombre, setNombre] = useState("");
  const [departamento, setDepartamento] = useState("Antioquia");
  const [municipio, setMunicipio] = useState("Fredonia");
  const [tamaño, setTamaño] = useState(5.0);
  const [selectedCrops, setSelectedCrops] = useState(["cafe"]);
  const [selectedIrrigation, setSelectedIrrigation] = useState("goteo");

  const handleNextStep = () => {
    if (step === 2) {
      if (!nombre.trim()) {
        alert("Por favor ingresa un nombre para tu finca.");
        return;
      }
      setStep(3);
    }
  };

  const handleBackStep = () => {
    if (step === 3) {
      setStep(2);
    } else {
      navigate(-1);
    }
  };

  const toggleCrop = (cropId) => {
    setSelectedCrops(prev => 
      prev.includes(cropId) 
        ? prev.filter(c => c !== cropId) 
        : [...prev, cropId]
    );
  };

  const handleFinish = async () => {
    if (selectedCrops.length === 0) {
      alert("Por favor selecciona al menos un cultivo.");
      return;
    }

    try {
      setLoading(true);
      
      // 1. Add Farm
      const fincaData = {
        nombre,
        ubicacion: `${municipio}, ${departamento}`,
        tamaño: `${tamaño} Hectáreas`,
        humedadSuelo: 68,
        ambiente: 65,
        temperatura: departamento === "Antioquia" ? 24 : 28,
        ph: 6.4,
      };

      const newFinca = await apiService.addFinca(fincaData);

      // 2. Add configured crops
      for (const cropId of selectedCrops) {
        const option = CROP_OPTIONS.find(c => c.id === cropId);
        if (option) {
          await apiService.addCultivoToSelectedFinca({
            nombre: option.nombre,
            sector: `Sector ${option.nombre}`,
            estado: "Óptimo",
            tipo: option.type
          });
        }
      }

      // Trigger app refresh
      window.dispatchEvent(new Event("farm-updated"));
      
      // Navigate to dashboard
      navigate("/panel-control");
    } catch (e) {
      console.error(e);
      alert("Error registrando finca. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-start pb-24">
      {/* Header */}
      <header className="w-full h-16 max-w-7xl mx-auto px-6 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-surface-container-highest">
        <div className="flex items-center gap-4">
          <button 
            onClick={handleBackStep}
            className="p-2 hover:bg-primary-container/10 rounded-full transition-transform active:scale-95 text-primary cursor-pointer"
          >
            <span className="material-symbols-outlined font-bold">arrow_back</span>
          </button>
          <h1 className="text-xl font-bold text-primary tracking-tight">AquaIA</h1>
        </div>
        <div className="text-xs font-bold text-on-surface-variant/80 tracking-wide bg-surface-container-high px-3 py-1 rounded-full border">
          Paso {step} de 3
        </div>
      </header>

      {/* Progress Bar */}
      <div className="w-full max-w-xl px-6 mt-4">
        <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500 ease-out shadow-[0_0_8px_rgba(13,99,27,0.3)]" 
            style={{ width: step === 2 ? "66%" : "100%" }}
          ></div>
        </div>
      </div>

      <main className="w-full max-w-2xl px-6 mt-6 flex-1 flex flex-col gap-6 fade-in" key={step}>
        {step === 2 ? (
          <>
            {/* STEP 2: Farm Basics */}
            <section className="flex flex-col gap-1.5">
              <h2 className="text-2xl font-extrabold text-on-surface tracking-tight">Registrar Nueva Finca</h2>
              <p className="text-xs font-semibold text-on-surface-variant/80">Información básica del terreno y ubicación geográfica.</p>
            </section>

            {/* Farm Name */}
            <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm space-y-3">
              <label className="block text-sm font-bold text-on-surface-variant" htmlFor="farm-name">
                Nombre de la Finca
              </label>
              <div className="relative group">
                <input 
                  className="w-full h-14 bg-surface-container-low border-2 border-outline-variant/30 rounded-xl px-4 pr-12 font-body-md text-sm outline-none focus:border-primary focus:ring-0 transition-all" 
                  id="farm-name" 
                  placeholder="Ej: Finca La Esperanza" 
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                />
                <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-primary">
                  agriculture
                </span>
              </div>
              <p className="text-[11px] font-semibold text-on-surface-variant/70">Usa un nombre que reconozcas fácilmente.</p>
            </section>

            {/* Location Section */}
            <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                  location_on
                </span>
                <h3 className="font-bold text-sm text-on-surface">Ubicación Geográfica</h3>
              </div>

              {/* Map Illustration Placeholder */}
              <div className="relative w-full h-44 rounded-xl overflow-hidden bg-surface-container-high group border border-outline-variant/20">
                <img 
                  alt="Cartography Location map"
                  className="w-full h-full object-cover brightness-95 group-hover:brightness-100 transition-all duration-700" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuBLUTvFfqa2k6546YYxSYR0rx9wXOtzxF2YaslvORZ3QBvZnltjVrdNUhNjoJDutDHyPOKjTXxBP7LZbpU5M5Ild6NLOvTl3jB2vNrmzGbNCgkUvPWXo4wEHe9GlSaztdRsdbnqHUQjq3WFi5F0mpILLHf7DXwgxESZmqw4tylGOYneuxBGdwlNE2HhCeL2qmVDYcUQ3tmCmVkQo9YP85Uvcwt77gUrd9kZJiGNvLd17nLOXbed59KjYKFfc3rNUOYMpovrznfVGPBO" 
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/10">
                  <button 
                    type="button"
                    onClick={() => {
                      setDepartamento("Antioquia");
                      setMunicipio("Fredonia");
                    }}
                    className="bg-primary text-white px-5 h-11 rounded-full flex items-center gap-2 text-xs font-bold shadow-lg hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">my_location</span>
                    Detectar Ubicación Actual
                  </button>
                </div>
              </div>

              {/* Regional selection drops */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-on-surface-variant">Departamento</label>
                  <select 
                    value={departamento}
                    onChange={(e) => setDepartamento(e.target.value)}
                    className="w-full h-12 bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 text-xs font-semibold focus:border-primary focus:ring-0 transition-colors"
                  >
                    <option value="Antioquia">Antioquia</option>
                    <option value="Cundinamarca">Cundinamarca</option>
                    <option value="Huila">Huila</option>
                    <option value="Quindío">Quindío</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-on-surface-variant">Municipio</label>
                  <input 
                    className="w-full h-12 bg-surface-container-low border border-outline-variant/50 rounded-xl px-3 text-xs font-semibold focus:border-primary focus:ring-0 transition-colors" 
                    type="text"
                    value={municipio}
                    onChange={(e) => setMunicipio(e.target.value)}
                    placeholder="Municipio"
                  />
                </div>
              </div>
            </section>

            {/* Land Size */}
            <section className="bg-white p-6 rounded-2xl border border-surface-container-highest shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary">straighten</span>
                  <h3 className="font-bold text-sm text-on-surface">Tamaño de Terreno</h3>
                </div>
                <div className="bg-secondary-container/60 text-on-secondary-container px-3 py-1 rounded-full text-xs font-bold">
                  {tamaño.toFixed(1)} Ha
                </div>
              </div>

              <input 
                className="w-full h-2 bg-surface-container rounded-full appearance-none cursor-pointer accent-primary my-4" 
                max="100" 
                min="0.5" 
                step="0.5" 
                type="range"
                value={tamaño}
                onChange={(e) => setTamaño(Number(e.target.value))}
              />

              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: "Pequeña", size: 2.0 },
                  { label: "Mediana", size: 15.0 },
                  { label: "Grande", size: 50.0 }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setTamaño(preset.size)}
                    className={`p-3 rounded-xl text-center border-2 transition-all cursor-pointer ${
                      tamaño === preset.size 
                        ? "border-primary bg-primary/5 text-primary" 
                        : "border-transparent bg-surface-container-low hover:bg-surface-container-high"
                    }`}
                  >
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">{preset.label}</p>
                    <p className="font-bold text-sm text-primary mt-0.5">{preset.size} Ha</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Step 2 CTA */}
            <footer className="mt-2">
              <button 
                type="button"
                onClick={handleNextStep}
                className="w-full h-14 bg-primary text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
              >
                <span>Continuar al Paso 3</span>
                <span className="material-symbols-outlined text-base">chevron_right</span>
              </button>
            </footer>
          </>
        ) : (
          <>
            {/* STEP 3: Crops and Irrigation Setup */}
            <section className="flex flex-col gap-1.5">
              <h2 className="text-2xl font-extrabold text-on-surface tracking-tight">¿Qué cultivas y cómo riegas?</h2>
              <p className="text-xs font-semibold text-on-surface-variant/80">Configura tus cultivos principales y sistemas de riego existentes.</p>
            </section>

            {/* Crops Selection */}
            <section className="space-y-3">
              <h3 className="text-xs font-bold text-primary uppercase tracking-widest">Tus Cultivos</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {CROP_OPTIONS.map((crop) => {
                  const isSelected = selectedCrops.includes(crop.id);
                  return (
                    <button
                      key={crop.id}
                      type="button"
                      onClick={() => toggleCrop(crop.id)}
                      className={`flex flex-col items-center justify-center p-4 bg-white border-2 rounded-xl transition-all duration-300 group cursor-pointer ${
                        isSelected 
                          ? "border-primary bg-primary/5 shadow-sm" 
                          : "border-outline-variant/30 hover:border-primary/40"
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                        isSelected ? "bg-primary text-white" : "bg-surface-container group-hover:bg-primary-container/20"
                      }`}>
                        <span 
                          className="material-symbols-outlined text-xl"
                          style={{ fontVariationSettings: isSelected ? "'FILL' 1" : "'FILL' 0" }}
                        >
                          {crop.icon}
                        </span>
                      </div>
                      <span className={`text-xs font-bold ${isSelected ? "text-primary" : "text-on-surface"}`}>
                        {crop.nombre}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Irrigation Methods */}
            <section className="space-y-3">
              <h3 className="text-xs font-bold text-primary uppercase tracking-widest">Método de Riego</h3>
              <div className="flex flex-col gap-3">
                {IRRIGATION_OPTIONS.map((method) => {
                  const isSelected = selectedIrrigation === method.id;
                  return (
                    <label 
                      key={method.id}
                      className={`relative flex items-center p-4 bg-white border-2 rounded-xl cursor-pointer hover:border-primary/40 transition-all ${
                        isSelected ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-outline-variant/30"
                      }`}
                    >
                      <input 
                        type="radio" 
                        name="irrigation" 
                        value={method.id} 
                        checked={isSelected}
                        onChange={() => setSelectedIrrigation(method.id)}
                        className="sr-only"
                      />
                      
                      <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center mr-4 transition-colors ${
                        isSelected ? "bg-primary text-white" : "bg-surface-container"
                      }`}>
                        <span className="material-symbols-outlined text-lg">{method.icon}</span>
                      </div>

                      <div className="flex-grow">
                        <span className={`block text-xs font-bold ${isSelected ? 'text-primary' : 'text-on-surface'}`}>
                          {method.nombre}
                        </span>
                        <span className="block text-[11px] font-semibold text-on-surface-variant/80 mt-0.5">
                          {method.desc}
                        </span>
                      </div>

                      <div className="flex-shrink-0">
                        <div className={`w-5 h-5 border-2 rounded-full flex items-center justify-center ${isSelected ? 'border-primary' : 'border-outline-variant/50'}`}>
                          {isSelected && <div className="w-2.5 h-2.5 bg-primary rounded-full"></div>}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Info Banner */}
            <section className="relative w-full h-36 rounded-2xl overflow-hidden group border border-outline-variant/20">
              <img 
                alt="Sunrise Andes mountain Coffee crop row" 
                className="w-full h-full object-cover grayscale-[10%] group-hover:grayscale-0 transition-all duration-700" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPO65l9R-1-vBchIh1y7XZ85FNoHbWkbsx2UQx5nLSEpjWc7W5Km2TKkUgrO4h20_nA2V-H9ywprKhnvXhRzKbCvJ4OrsMreaXimDKxK5FbtCkYixfpExcSL2DjLfJnjqIgE6JZ7R6mjlH76o8rjfKUDmM2QMS4e6THlU0s5T5ZJH-vp88qm4mG0OYJ7AaWWUd5kvxAvzgH33CQIgrgGZhFxAGf4Hld3zH1pyUU9KgMRKuaeCXYia75wcXYFyriuFHVA3vS5z_IBBm" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent"></div>
              <div className="absolute bottom-3 left-3 right-3 p-3 bg-white/90 backdrop-blur-md rounded-xl shadow border border-white/20">
                <p className="text-[11px] font-semibold text-primary flex items-center gap-1.5 leading-normal">
                  <span className="material-symbols-outlined text-xs">info</span>
                  <span>AquaIA optimiza hasta un 40% tu consumo de agua mediante recomendaciones de precisión en tus cultivos.</span>
                </p>
              </div>
            </section>

            {/* Step 3 CTA */}
            <footer>
              <button 
                type="button"
                onClick={handleFinish}
                disabled={loading}
                className="w-full h-14 bg-primary text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:bg-primary-container active:scale-95 transition-all cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Finalizar Configuración</span>
                    <span className="material-symbols-outlined text-base">check_circle</span>
                  </>
                )}
              </button>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
