// Services layer for backend integration
// This file simulates a real backend API, using localStorage for full persistence.
// You can replace these methods with fetch/axios calls to a real API in the future.

const DEFAULT_USER = {
  id: "user_01",
  nombre: "Juan",
  email: "juan12@aquaia.com",
  avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDbntbUtIRr9D6WfDU1GxH5E9GpkAZRz9eWt10LUGtLA5z4DaKd2I2xRJro1RvTgj1d5UuwXtOYrmWE_ofvb5BxjK5H-DfaYxmqVVCXbgROkGnkYxae1LfzBcOIBXCv0hlIGFKZkbn1i4PFpcoHQXs46w8spVKAfSmBMWL9kYTLadlgBapJs9g5eMkc_BKE1N7V5rBWpiWBPbvE8vtdmu6aD-S6fQ5rjGk3zlFhS4bgsKCI7fnO-95L_1fPQEh45ZprgqNcDmmIje-N",
  clima: "28°C, Soleado"
};

const DEFAULT_FARMS = [
  {
    id: "finca_01",
    nombre: "Finca El Oasis",
    ubicacion: "Fredonia, Antioquia",
    tamaño: "12 Hectáreas",
    cultivosCount: 3,
    humedadSuelo: 72,
    ambiente: 65,
    temperatura: 24,
    ph: 6.5,
    riegoActivo: true,
    riegoRestante: 38,
    cultivos: [
      { id: "c_01", nombre: "Maíz", sector: "Sector Norte", estado: "Crítico", tipo: "agriculture" },
      { id: "c_02", nombre: "Papa", sector: "Sector Sur", estado: "Observación", tipo: "spa" },
      { id: "c_03", nombre: "Tomate", sector: "Invernadero 1", estado: "Óptimo", tipo: "energy_savings_leaf" }
    ],
    alertas: [
      { id: "a_01", mensaje: "Baja humedad detectada en Sector Norte (Maíz)", nivel: "error", fecha: "Hace 10 min" },
      { id: "a_02", mensaje: "pH de suelo ligeramente ácido en Papa", nivel: "warning", fecha: "Hace 1 hora" }
    ]
  },
  {
    id: "finca_02",
    nombre: "El Porvenir",
    ubicacion: "Jerico, Antioquia",
    tamaño: "8 Hectáreas",
    cultivosCount: 3,
    humedadSuelo: 50,
    ambiente: 70,
    temperatura: 22,
    ph: 6.8,
    riegoActivo: false,
    riegoRestante: 0,
    cultivos: [
      { id: "c_04", nombre: "Café", sector: "Ladera Alta", estado: "Óptimo", tipo: "coffee" },
      { id: "c_05", nombre: "Plátano", sector: "Valle Bajo", estado: "Observación", tipo: "eco" },
      { id: "c_06", nombre: "Cacao", sector: "Loma Baja", estado: "Crítico", tipo: "spa" }
    ],
    alertas: [
      { id: "a_03", mensaje: "Humedad crítica baja detectada en Cacao", nivel: "error", fecha: "Hace 15 min" }
    ]
  }
];

// Initialize localStorage if empty or force seed if legacy structure is detected
if (!localStorage.getItem("aquaia_user")) {
  localStorage.setItem("aquaia_user", JSON.stringify(DEFAULT_USER));
}

const localFincas = localStorage.getItem("aquaia_fincas");
if (!localFincas || JSON.parse(localFincas).length < 2 || !JSON.parse(localFincas)[1].cultivos.some(c => c.estado === "Crítico")) {
  localStorage.setItem("aquaia_fincas", JSON.stringify(DEFAULT_FARMS));
  localStorage.setItem("aquaia_selected_finca_id", "finca_01");
}

export const apiService = {
  // Authentication
  login: async (identifier, password) => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // 1. Validate primary user credentials (Juan)
    if (identifier === "juan12@aquaia.com" && password === "aquaia123") {
      const user = {
        id: "user_01",
        nombre: "Juan",
        email: "juan12@aquaia.com",
        avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDbntbUtIRr9D6WfDU1GxH5E9GpkAZRz9eWt10LUGtLA5z4DaKd2I2xRJro1RvTgj1d5UuwXtOYrmWE_ofvb5BxjK5H-DfaYxmqVVCXbgROkGnkYxae1LfzBcOIBXCv0hlIGFKZkbn1i4PFpcoHQXs46w8spVKAfSmBMWL9kYTLadlgBapJs9g5eMkc_BKE1N7V5rBWpiWBPbvE8vtdmu6aD-S6fQ5rjGk3zlFhS4bgsKCI7fnO-95L_1fPQEh45ZprgqNcDmmIje-N",
        clima: "28°C, Soleado"
      };
      localStorage.setItem("aquaia_user", JSON.stringify(user));
      return { success: true, user };
    }
    
    // 2. Validate against dynamically registered accounts in localStorage
    const registeredUsers = JSON.parse(localStorage.getItem("aquaia_registered_users") || "[]");
    const matched = registeredUsers.find(
      u => (u.email === identifier || u.nombre === identifier) && u.password === password
    );
    
    if (matched) {
      // Remove password key before setting active session for security simulation
      const { password: _, ...activeUserProfile } = matched;
      localStorage.setItem("aquaia_user", JSON.stringify(activeUserProfile));
      return { success: true, user: activeUserProfile };
    }
    
    // 3. Strict rejection
    throw new Error("Correo o contraseña incorrectos. Por favor, ingresa los datos correctos o regístrate.");
  },

  register: async (nombre, email, password) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newUser = {
      id: "user_" + Date.now(),
      nombre,
      email,
      password, // Save password in list for strict verification on subsequent logins
      avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDbntbUtIRr9D6WfDU1GxH5E9GpkAZRz9eWt10LUGtLA5z4DaKd2I2xRJro1RvTgj1d5UuwXtOYrmWE_ofvb5BxjK5H-DfaYxmqVVCXbgROkGnkYxae1LfzBcOIBXCv0hlIGFKZkbn1i4PFpcoHQXs46w8spVKAfSmBMWL9kYTLadlgBapJs9g5eMkc_BKE1N7V5rBWpiWBPbvE8vtdmu6aD-S6fQ5rjGk3zlFhS4bgsKCI7fnO-95L_1fPQEh45ZprgqNcDmmIje-N",
      clima: "25°C, Nublado"
    };

    // Save newUser inside registered users list
    const usersList = JSON.parse(localStorage.getItem("aquaia_registered_users") || "[]");
    usersList.push(newUser);
    localStorage.setItem("aquaia_registered_users", JSON.stringify(usersList));

    // Set as the current active user session
    const { password: _, ...activeUserProfile } = newUser;
    localStorage.setItem("aquaia_user", JSON.stringify(activeUserProfile));
    return { success: true, user: activeUserProfile };
  },

  getUser: () => {
    return JSON.parse(localStorage.getItem("aquaia_user"));
  },

  updateUser: (userData) => {
    const current = JSON.parse(localStorage.getItem("aquaia_user"));
    const updated = { ...current, ...userData };
    localStorage.setItem("aquaia_user", JSON.stringify(updated));
    return updated;
  },

  // Farms (Fincas)
  getFincas: () => {
    return JSON.parse(localStorage.getItem("aquaia_fincas"));
  },

  getSelectedFinca: () => {
    const fincas = JSON.parse(localStorage.getItem("aquaia_fincas"));
    const selectedId = localStorage.getItem("aquaia_selected_finca_id");
    return fincas.find(f => f.id === selectedId) || fincas[0];
  },

  selectFinca: (fincaId) => {
    localStorage.setItem("aquaia_selected_finca_id", fincaId);
    return apiService.getSelectedFinca();
  },

  addFinca: async (fincaData) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const fincas = JSON.parse(localStorage.getItem("aquaia_fincas"));
    const newFinca = {
      id: "finca_" + Date.now(),
      riegoActivo: false,
      riegoRestante: 0,
      humedadSuelo: 60,
      ambiente: 65,
      temperatura: 25,
      ph: 7.0,
      cultivos: [],
      alertas: [],
      ...fincaData,
      cultivosCount: 0
    };
    fincas.push(newFinca);
    localStorage.setItem("aquaia_fincas", JSON.stringify(fincas));
    localStorage.setItem("aquaia_selected_finca_id", newFinca.id);
    return newFinca;
  },

  addCultivoToSelectedFinca: async (cultivoData) => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const fincas = JSON.parse(localStorage.getItem("aquaia_fincas"));
    const selectedId = localStorage.getItem("aquaia_selected_finca_id");
    
    const index = fincas.findIndex(f => f.id === selectedId);
    if (index !== -1) {
      const estados = ["Óptimo", "Observación", "Crítico"];
      const currentCropsCount = fincas[index].cultivos ? fincas[index].cultivos.length : 0;
      const assignedEstado = estados[currentCropsCount % 3];

      const newCultivo = {
        id: "c_" + Date.now(),
        estado: assignedEstado,
        tipo: cultivoData.nombre.toLowerCase().includes("maiz") || cultivoData.nombre.toLowerCase().includes("maíz") ? "agriculture" : 
              cultivoData.nombre.toLowerCase().includes("papa") ? "spa" : 
              cultivoData.nombre.toLowerCase().includes("tomate") ? "energy_savings_leaf" : 
              cultivoData.nombre.toLowerCase().includes("cafe") || cultivoData.nombre.toLowerCase().includes("café") ? "coffee" : "eco",
        ...cultivoData
      };
      
      // Override status for diversity guarantee
      newCultivo.estado = assignedEstado;

      fincas[index].cultivos = fincas[index].cultivos || [];
      fincas[index].cultivos.push(newCultivo);
      fincas[index].cultivosCount = fincas[index].cultivos.length;

      // Add a matching warning alert in real-time if crop status is critical or warning
      fincas[index].alertas = fincas[index].alertas || [];
      if (assignedEstado === "Crítico") {
        fincas[index].alertas.unshift({
          id: "alert_c_" + Date.now(),
          mensaje: `Alerta: Cultivo de ${newCultivo.nombre} en ${newCultivo.sector} entró en estado crítico (humedad muy baja).`,
          nivel: "error",
          fecha: "Hace un momento"
        });
      } else if (assignedEstado === "Observación") {
        fincas[index].alertas.unshift({
          id: "alert_c_" + Date.now(),
          mensaje: `Advertencia: El cultivo de ${newCultivo.nombre} en ${newCultivo.sector} requiere observación por cambios leves en pH.`,
          nivel: "warning",
          fecha: "Hace un momento"
        });
      }

      localStorage.setItem("aquaia_fincas", JSON.stringify(fincas));
      return fincas[index];
    }
    throw new Error("Finca no encontrada");
  },

  // Manual Data Entry (Ingreso manual de lecturas de sensores)
  saveLecturaManual: async (lectura) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const fincas = JSON.parse(localStorage.getItem("aquaia_fincas"));
    const selectedId = localStorage.getItem("aquaia_selected_finca_id");
    
    const index = fincas.findIndex(f => f.id === selectedId);
    if (index !== -1) {
      fincas[index].humedadSuelo = Number(lectura.humedadSuelo || fincas[index].humedadSuelo);
      fincas[index].ambiente = Number(lectura.ambiente || fincas[index].ambiente);
      fincas[index].temperatura = Number(lectura.temperatura || fincas[index].temperatura);
      fincas[index].ph = Number(lectura.ph || fincas[index].ph);
      
      // Dynamic alerts generation based on inputs
      const newAlerts = [];
      if (fincas[index].humedadSuelo < 50) {
        newAlerts.push({
          id: "alert_" + Date.now() + "_1",
          mensaje: `Baja humedad detectada (${fincas[index].humedadSuelo}%) en su finca. Se recomienda riego inmediato.`,
          nivel: "error",
          fecha: "Hace un momento"
        });
      }
      if (fincas[index].ph < 5.5 || fincas[index].ph > 7.5) {
        newAlerts.push({
          id: "alert_" + Date.now() + "_2",
          mensaje: `Nivel de pH anómalo (${fincas[index].ph}) en suelo.`,
          nivel: "warning",
          fecha: "Hace un momento"
        });
      }
      
      fincas[index].alertas = [...newAlerts, ...fincas[index].alertas.slice(0, 5)];
      
      localStorage.setItem("aquaia_fincas", JSON.stringify(fincas));
      return fincas[index];
    }
    throw new Error("Finca no encontrada");
  },

  // Toggle Riego Activo
  toggleRiego: (fincaId) => {
    const fincas = JSON.parse(localStorage.getItem("aquaia_fincas"));
    const index = fincas.findIndex(f => f.id === fincaId);
    if (index !== -1) {
      const active = !fincas[index].riegoActivo;
      fincas[index].riegoActivo = active;
      fincas[index].riegoRestante = active ? 45 : 0;
      localStorage.setItem("aquaia_fincas", JSON.stringify(fincas));
      return fincas[index];
    }
    return null;
  },

  // Get Crops for a Farm
  getCultivos: (fincaId) => {
    const fincas = JSON.parse(localStorage.getItem("aquaia_fincas"));
    const finca = fincas.find(f => f.id === fincaId);
    return finca ? finca.cultivos || [] : [];
  },

  // Update sensor readings in storage
  updateFincaMetrics: (fincaId, metrics) => {
    const fincas = JSON.parse(localStorage.getItem("aquaia_fincas"));
    const index = fincas.findIndex(f => f.id === fincaId);
    if (index !== -1) {
      fincas[index] = { ...fincas[index], ...metrics };
      localStorage.setItem("aquaia_fincas", JSON.stringify(fincas));
      return fincas[index];
    }
    return null;
  }
};
