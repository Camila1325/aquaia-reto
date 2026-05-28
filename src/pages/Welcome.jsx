import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import farmerImg from "../assets/images/farmer.png";
import digitalFarmImg from "../assets/images/digital_farm.png";
import waterDropImg from "../assets/images/water_drop.png";

const ONBOARDING_STEPS = [
  {
    title: "AquaIA",
    subtitle: "TECNOLOGÍA QUE GUÍA",
    description: "Estamos diseñados para el bienestar de tu tierra.",
    buttonText: "Comenzar",
    tagline: "AGRICULTURA DE PRECISIÓN",
    image: farmerImg,
    imageAlt: "Friendly Colombian farmer in a golden coffee plantation using a tablet"
  },
  {
    title: "Monitoreo en Vivo",
    subtitle: "DATOS REALES AL INSTANTE",
    description: "Visualiza lecturas precisas de humedad del suelo, temperatura y pH de tus cultivos.",
    buttonText: "Continuar",
    tagline: "SENSORES INTELIGENTES",
    image: digitalFarmImg,
    imageAlt: "Lush sunset green coffee plantation cinematographic landscape"
  },
  {
    title: "Consejos con IA",
    subtitle: "OPTIMIZACIÓN DE RIEGO",
    description: "Nuestra inteligencia artificial predice las necesidades de agua y automatiza el riego ahorrando hasta un 40%.",
    buttonText: "Crear Cuenta",
    tagline: "DECISIONES INTELIGENTES",
    image: waterDropImg,
    imageAlt: "Representation of smart agriculture drop and data insights"
  }
];

export default function Welcome() {
  const [currentStep, setCurrentStep] = useState(0);
  const [ripples, setRipples] = useState({ x: 0, y: 0 });
  const navigate = useNavigate();

  // Mouse move ripple effect (parallax)
  useEffect(() => {
    const handleMouseMove = (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 50;
      const y = (e.clientY / window.innerHeight - 0.5) * 50;
      setRipples({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      navigate("/crear-cuenta");
    }
  };

  const handleSkip = () => {
    navigate("/login");
  };

  const step = ONBOARDING_STEPS[currentStep];

  return (
    <div className="ripple-bg min-h-screen flex flex-col justify-between items-center px-6 py-12 overflow-hidden bg-background">
      {/* Atmospheric Ripples */}
      <div 
        className="water-ripple w-[300px] h-[300px] top-[10%] left-[5%]" 
        style={{ 
          transform: `translate(${ripples.x}px, ${ripples.y}px) scale(1.1)`,
          animationDelay: "0s"
        }}
      ></div>
      <div 
        className="water-ripple w-[500px] h-[500px] bottom-[5%] right-[-10%]" 
        style={{ 
          transform: `translate(${ripples.x * 2}px, ${ripples.y * 2}px) scale(1.1)`,
          animationDelay: "2s"
        }}
      ></div>

      {/* Header/Logo Section */}
      <header className="z-10 text-center fade-in">
        <div className="flex items-center justify-center gap-3 mb-2">
          <div className="bg-primary p-2.5 rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <span className="material-symbols-outlined text-white text-[32px]" style={{ fontVariationSettings: "'FILL' 1" }}>
              water_drop
            </span>
          </div>
          <h1 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-primary tracking-tight font-extrabold">
            {step.title}
          </h1>
        </div>
        <p className="font-label-lg text-xs md:text-sm text-on-surface-variant/80 tracking-widest uppercase font-bold">
          {step.subtitle}
        </p>
      </header>

      {/* Center Hero Illustration */}
      <main className="relative z-10 w-full max-w-lg flex flex-col items-center justify-center py-stack-lg my-auto">
        <div className="relative group fade-in" style={{ animationDelay: "0.2s" }} key={currentStep}>
          {/* Soft Glow Behind Character */}
          <div className="absolute inset-0 bg-primary/10 blur-[80px] rounded-full scale-110"></div>
          
          <div className="relative rounded-full border-4 border-white/60 p-4 shadow-2xl bg-white/20 backdrop-blur-md overflow-hidden aspect-square w-64 h-64 md:w-80 md:h-80 flex items-center justify-center transition-all duration-500">
            <img 
              alt={step.imageAlt} 
              className="w-full h-full object-cover rounded-full transition-transform duration-700 hover:scale-105" 
              src={step.image} 
            />
          </div>

          {/* Floating Decorative Elements */}
          <div className="absolute -top-2 -right-2 bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-md animate-bounce" style={{ animationDuration: "4s" }}>
            <span className="material-symbols-outlined text-primary font-bold">opacity</span>
          </div>
          <div className="absolute -bottom-2 -left-4 bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-md animate-bounce" style={{ animationDuration: "5s", animationDelay: "1s" }}>
            <span className="material-symbols-outlined text-primary font-bold">eco</span>
          </div>
        </div>

        <div className="text-center mt-8 fade-in px-4" style={{ animationDelay: "0.4s" }} key={`desc-${currentStep}`}>
          <div className="inline-block px-3 py-1 bg-primary/10 text-primary font-label-sm text-xs rounded-full uppercase tracking-wider mb-3 font-semibold">
            {step.tagline}
          </div>
          <p className="font-body-lg text-base md:text-lg text-on-surface-variant max-w-sm mx-auto leading-relaxed">
            {step.description}
          </p>
        </div>
      </main>

      {/* Footer Actions Section */}
      <footer className="w-full max-w-md flex flex-col gap-4 z-10 fade-in" style={{ animationDelay: "0.6s" }}>
        <button 
          onClick={handleNext}
          className="w-full h-14 bg-primary text-white font-label-lg text-label-lg rounded-full shadow-lg shadow-primary/20 hover:bg-primary-container transition-all active:scale-[0.98] flex items-center justify-center gap-2 font-bold cursor-pointer"
        >
          {step.buttonText}
          <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
        </button>
        
        <button 
          onClick={handleSkip}
          className="w-full h-14 bg-white/40 border-2 border-primary/10 text-primary font-label-lg text-label-lg rounded-full backdrop-blur-md hover:bg-white/60 transition-all active:scale-[0.98] font-bold cursor-pointer"
        >
          Iniciar sesión
        </button>

        {/* Carousel Indicators */}
        <div className="mt-4 flex justify-center gap-3">
          {ONBOARDING_STEPS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                currentStep === idx ? "w-10 bg-primary" : "w-2.5 bg-primary/20"
              }`}
              aria-label={`Go to step ${idx + 1}`}
            ></button>
          ))}
        </div>
      </footer>
    </div>
  );
}
