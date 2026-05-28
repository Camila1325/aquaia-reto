import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiService } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) {
      setError("Por favor completa todos los campos.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const response = await apiService.login(identifier, password);
      if (response.success) {
        navigate("/panel-control");
      }
    } catch (err) {
      setError(err.message || "Error al iniciar sesión. Inténtalo de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async (type) => {
    try {
      setLoading(true);
      setError("");
      // Autofill for bio testing demo
      setIdentifier("juan12@aquaia.com");
      setPassword("aquaia123");
      const response = await apiService.login("juan12@aquaia.com", "aquaia123");
      if (response.success) {
        navigate("/panel-control");
      }
    } catch (err) {
      setError("Fallo en la autenticación biométrica.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-hero relative overflow-hidden" style={{
      backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuD7U7mnJA1UCecQOd4UPojiJL1nMoDLZL8J00rNB-vu4x_cy1LuJweI1EJdYgGYE9K3I-0NubBh3MrQAfzIvdNDBRz3GzrPumMKKCdGPnuUMlHt1n3KxhUydkHRhzfwg3HmVDvDHJKwPIqxrmCjO5pS8f3wxTy_dDJzweC6dXPuPZf7XaDZ9vRD0XYQX234YkDPxLdtwqKwk45l0su8udqirm_N7PrNSw7GIWUSTQaNbY3XWMf7W29oa6yMkFwt1Lhr-BR-Oxa4gh6L')",
      backgroundSize: "cover",
      backgroundPosition: "center"
    }}>
      {/* Subtle animated overlay for atmospheric effect */}
      <div className="fixed inset-0 bg-primary/10 pointer-events-none z-0"></div>

      <main className="w-full max-w-md relative z-10 fade-in">
        {/* Brand Identity Container */}
        <div className="flex flex-col items-center mb-8 space-y-2">
          <div className="w-16 h-16 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 transition-transform hover:scale-105">
            <span className="material-symbols-outlined text-white text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              water_drop
            </span>
          </div>
          <h1 className="font-headline-md text-3xl font-extrabold text-primary tracking-tight">AquaIA</h1>
          <p className="font-label-lg text-sm text-on-surface-variant/80 font-semibold uppercase tracking-wider">
            Gestión inteligente de cultivos
          </p>
        </div>

        {/* Login Form Card (Glassmorphism) */}
        <section className="glass-panel rounded-2xl p-8 shadow-2xl shadow-primary/15 bg-white/70 border border-white/40">
          <header className="mb-6">
            <h2 className="font-headline-sm text-2xl font-bold text-on-surface">Bienvenido</h2>
            <p className="font-body-md text-sm text-on-surface-variant">Inicia sesión para continuar</p>
            <div className="mt-3 p-3 bg-primary-container/10 border border-primary/20 rounded-xl flex items-start gap-2.5">
              <span className="material-symbols-outlined text-primary text-sm mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>info</span>
              <div className="text-[11px] text-on-surface-variant font-medium leading-relaxed text-left">
                Por favor escribe tu correo y contraseña. Puedes usar el usuario demo: <strong className="text-primary">juan12@aquaia.com</strong> con clave <strong className="text-primary">aquaia123</strong>, o registrarte gratis.
              </div>
            </div>
          </header>

          {error && (
            <div className="mb-4 p-3 bg-error-container text-on-error-container text-xs rounded-xl flex items-center gap-2 border border-error/20">
              <span className="material-symbols-outlined text-error text-base">error</span>
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Input Group: Identifier */}
            <div className="space-y-1.5">
              <label className="font-label-lg text-xs font-semibold text-on-surface-variant block ml-1" htmlFor="identifier">
                Correo o Teléfono
              </label>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors text-lg">
                  person
                </span>
                <input 
                  className="w-full h-14 pl-12 pr-4 bg-white/95 border-2 border-surface-container-highest rounded-xl font-body-md focus:outline-none focus:border-primary focus:ring-0 transition-all placeholder:text-on-surface-variant/30 text-sm" 
                  id="identifier" 
                  name="identifier" 
                  placeholder="correo@ejemplo.com o teléfono" 
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                />
              </div>
            </div>

            {/* Input Group: Password */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center px-1">
                <label className="font-label-lg text-xs font-semibold text-on-surface-variant block" htmlFor="password">
                  Contraseña
                </label>
                <a className="font-label-sm text-xs font-semibold text-primary hover:underline" href="#forgot">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <div className="relative group">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors text-lg">
                  lock
                </span>
                <input 
                  className="w-full h-14 pl-12 pr-12 bg-white/95 border-2 border-surface-container-highest rounded-xl font-body-md focus:outline-none focus:border-primary focus:ring-0 transition-all placeholder:text-on-surface-variant/30 text-sm" 
                  id="password" 
                  name="password" 
                  placeholder="••••••••" 
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button 
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer" 
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {/* Remember Me Toggle */}
            <div className="flex items-center space-x-3 px-1">
              <label className="relative inline-flex items-center cursor-pointer select-none">
                <input 
                  className="sr-only peer" 
                  type="checkbox" 
                  checked={rememberMe}
                  onChange={() => setRememberMe(!rememberMe)}
                />
                <div className="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                <span className="ml-3 font-label-lg text-xs font-semibold text-on-surface-variant">Recordarme</span>
              </label>
            </div>

            {/* Primary Action Button */}
            <button 
              className="w-full h-14 bg-primary text-white font-label-lg rounded-xl shadow-lg shadow-primary/20 hover:bg-primary-container active:scale-95 transition-all flex items-center justify-center space-x-2 font-bold cursor-pointer" 
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Iniciar Sesión</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-surface-container-highest"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase font-bold text-on-surface-variant bg-transparent">
              <span className="bg-transparent px-4 text-on-surface-variant font-label-sm tracking-wider">Acceso Biométrico</span>
            </div>
          </div>

          {/* Biometric Options */}
          <div className="grid grid-cols-2 gap-4">
            <button 
              onClick={() => handleBiometricLogin("fingerprint")}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-primary-container/10 border-2 border-transparent hover:border-primary/20 hover:bg-primary-container/20 transition-all group active:scale-95 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center mb-1.5 shadow-sm group-hover:shadow-md transition-shadow">
                <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  fingerprint
                </span>
              </div>
              <span className="font-label-sm text-[11px] font-semibold text-on-surface-variant text-center leading-tight">Huella</span>
            </button>
            <button 
              onClick={() => handleBiometricLogin("faceid")}
              className="flex flex-col items-center justify-center p-3 rounded-xl bg-primary-container/10 border-2 border-transparent hover:border-primary/20 hover:bg-primary-container/20 transition-all group active:scale-95 cursor-pointer"
            >
              <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center mb-1.5 shadow-sm group-hover:shadow-md transition-shadow">
                <span className="material-symbols-outlined text-primary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                  face_retouching_natural
                </span>
              </div>
              <span className="font-label-sm text-[11px] font-semibold text-on-surface-variant text-center leading-tight">Face ID</span>
            </button>
          </div>
        </section>

        {/* Footer Actions */}
        <footer className="mt-8 text-center space-y-4">
          <p className="font-body-md text-sm text-on-surface-variant">
            ¿No tienes una cuenta? 
            <Link className="text-primary font-bold hover:underline ml-1.5" to="/crear-cuenta">Regístrate gratis</Link>
          </p>
          <div className="flex justify-center space-x-6">
            <a className="text-on-surface-variant/60 hover:text-primary transition-colors" href="#help">
              <span className="material-symbols-outlined">help_outline</span>
            </a>
            <a className="text-on-surface-variant/60 hover:text-primary transition-colors" href="#lang">
              <span className="material-symbols-outlined">language</span>
            </a>
          </div>
        </footer>
      </main>

      {/* Floating Decorative Elements */}
      <div className="fixed top-10 right-10 w-64 h-64 bg-secondary-container/20 blur-3xl rounded-full animate-pulse-slow z-0"></div>
      <div className="fixed bottom-10 left-10 w-96 h-96 bg-primary-container/10 blur-3xl rounded-full animate-pulse-slow z-0" style={{ animationDelay: "2s" }}></div>
    </div>
  );
}
