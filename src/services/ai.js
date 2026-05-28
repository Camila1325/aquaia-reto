// AI and Machine Learning Services Layer
// This file simulates standard AI tasks such as Natural Language Processing (NLP),
// Speech Recognition (STT), Text-to-Speech (TTS), and predictive agricultural analytics.
// You can integrate real models (e.g. Google Gemini API, OpenAI API, custom TensorFlow) here.

import { apiService } from "./api";

const CHAT_BOT_RESPONSES = [
  {
    keywords: ["riego", "regar", "agua"],
    response: (finca) => {
      if (finca.riegoActivo) {
        return `El sistema de riego está actualmente ACTIVO en la finca "${finca.nombre}". Quedan aproximadamente ${finca.riegoRestante} minutos para completar el ciclo programado.`;
      }
      if (finca.humedadSuelo < 55) {
        return `¡Atención! La humedad del suelo está en un nivel crítico del ${finca.humedadSuelo}%. Te recomiendo encarecidamente activar el riego manual para el Sector Norte de Maíz inmediatamente para evitar marchitamiento.`;
      }
      return `La humedad promedio de tu finca "${finca.nombre}" es óptima (${finca.humedadSuelo}%). Por ahora, no es necesario regar. El próximo ciclo automatizado se activará mañana a las 5:00 AM.`;
    }
  },
  {
    keywords: ["clima", "temperatura", "tiempo"],
    response: (finca) => {
      return `Actualmente en tu finca hace ${finca.temperatura}°C y está soleado. Los pronósticos meteorológicos indican un 20% de probabilidad de lluvia ligera en las próximas 48 horas. Se sugiere mantener los ciclos de riego regulares.`;
    }
  },
  {
    keywords: ["maiz", "maíz", "norte"],
    response: (finca) => {
      const cultivo = finca.cultivos.find(c => c.nombre.toLowerCase().includes("maiz") || c.nombre.toLowerCase().includes("maíz"));
      if (cultivo && cultivo.estado === "Crítico") {
        return `El cultivo de Maíz en el Sector Norte se encuentra en estado CRÍTICO. Las lecturas de los sensores registran baja humedad (${finca.humedadSuelo - 10}% local en el sector). Recomiendo una sesión de riego localizada de 30 minutos y verificar posibles fugas de tubería.`;
      }
      return `El cultivo de Maíz está progresando adecuadamente con niveles de humedad equilibrados.`;
    }
  },
  {
    keywords: ["papa", "sur"],
    response: (finca) => {
      return `El cultivo de Papa en el Sector Sur está en estado de OBSERVACIÓN. Hemos notado que el pH del suelo está rondando el 5.8, un poco ácido para el óptimo de la papa (que es entre 6.0 y 6.5). Se sugiere una enmienda orgánica leve y reducir ligeramente el flujo de riego para evitar encharcamientos.`;
    }
  },
  {
    keywords: ["tomate", "invernadero"],
    response: (finca) => {
      return `El invernadero de Tomate se encuentra en estado ÓPTIMO. La humedad ambiente está al 65% y la temperatura se mantiene en 24°C. No se requieren acciones en este momento. ¡Buen trabajo!`;
    }
  },
  {
    keywords: ["ph", "suelo", "acido", "ácido"],
    response: (finca) => {
      return `El pH promedio actual de tu finca "${finca.nombre}" es ${finca.ph}. Los niveles en general son saludables, a excepción del sector de la papa que presenta una ligera acidez (5.8). Recomiendo aplicar cal agrícola o compost orgánico maduro para regular el pH.`;
    }
  },
  {
    keywords: ["hola", "buenas", "saludos", "ayuda"],
    response: () => {
      const user = apiService.getUser();
      return `¡Hola, ${user.nombre}! Soy AquaIA, tu asistente agrícola inteligente. Puedo ayudarte a verificar la humedad de tu suelo, darte recomendaciones de riego, controlar los sistemas, analizar el estado de tus cultivos o redactar informes de producción. ¿Qué deseas consultar hoy?`;
    }
  }
];

export const aiService = {
  // Chat Bot Query Processing
  processChatQuery: async (message) => {
    // Simulate AI response delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const cleanMsg = message.toLowerCase().trim();
    const selectedFinca = apiService.getSelectedFinca();
    
    for (const item of CHAT_BOT_RESPONSES) {
      if (item.keywords.some(keyword => cleanMsg.includes(keyword))) {
        return item.response(selectedFinca);
      }
    }
    
    // Default generative response
    return `He analizado tu consulta sobre "${message}". En este momento, los sensores de la finca "${selectedFinca.nombre}" muestran un estado general saludable (${selectedFinca.humedadSuelo}% de humedad y pH de ${selectedFinca.ph}). ¿Podrías ser más específico con tu pregunta? Por ejemplo, puedes preguntarme "cómo está el maíz", "cuándo regar" o "el clima de hoy".`;
  },

  // Predictive Analytics: Soil & Irrigation Prediction
  getPredictiveInsights: (finca) => {
    // Generate AI predictions based on current farm variables
    const isCritical = finca.humedadSuelo < 55 || finca.cultivos.some(c => c.estado === "Crítico");
    
    return {
      riskLevel: isCritical ? "Alto" : "Bajo",
      evapotranspirationRate: "4.2 mm/día",
      irrigationEfficiency: "94%",
      recommendation: isCritical 
        ? `Se requiere riego urgente de 25 minutos en el Sector Norte para restaurar el estrés hídrico del Maíz. El pH de ${finca.ph} es apto, por lo que no es necesario aplicar fertilizantes químicos.`
        : `Tus suelos tienen reservas hídricas suficientes para las próximas 24 horas. Se pronostica clima nublado, lo cual reducirá la evaporación en un 15%. Mantén apagado el riego automático hoy para ahorrar agua.`,
      nextIrrigationTime: isCritical ? "Inmediatamente" : "Mañana a las 05:30 AM",
      cropYieldForecast: "Aumento del +8.4% respecto al ciclo anterior debido al control preciso de humedad."
    };
  },

  // Voice Command Processing
  processVoiceCommand: (speechText) => {
    const text = speechText.toLowerCase();
    
    if (text.includes("regar") || text.includes("riego") || text.includes("activa")) {
      const finca = apiService.getSelectedFinca();
      apiService.toggleRiego(finca.id);
      return {
        action: "TOGGLE_IRRIGATION",
        message: "Activando el sistema de riego según tu comando de voz.",
        speakText: "Entendido, activando el sistema de riego en Finca El Oasis por 45 minutos."
      };
    }
    
    if (text.includes("finca") || text.includes("cultivo")) {
      return {
        action: "NAVIGATE_FARMS",
        message: "Navegando a la sección de Fincas.",
        speakText: "Cargando tus fincas y cultivos registrados."
      };
    }

    if (text.includes("alerta") || text.includes("notificacion")) {
      return {
        action: "NAVIGATE_ALERTS",
        message: "Abriendo el centro de alertas.",
        speakText: "Abriendo tus alertas activas. Tienes una alerta crítica de humedad."
      };
    }
    
    return {
      action: "CHAT_RESPONSE",
      message: `Entendido. Consultando sobre: "${speechText}"`,
      speakText: `He recibido tu comando de voz. Analizando tu consulta sobre agricultura de precisión.`
    };
  }
};
