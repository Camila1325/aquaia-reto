import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiService } from "../services/api";

export default function Register() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!nombre || !email || !password) {
      setError("Por favor completa todos los campos requeridos.");
      return;
    }
    if (!termsAccepted) {
      setError("Debes aceptar los Términos y Condiciones.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const response = await apiService.register(nombre, email, password);
      if (response.success) {
        // Automatically route to farm registration for the new user!
        navigate("/registrar-finca");
      }
    } catch (err) {
      setError(err.message || "Error al registrar la cuenta.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await apiService.register("Juan Carlos Toro", "juan.carlos@gmail.com", "google_oauth_123");
      if (response.success) {
        navigate("/registrar-finca");
      }
    } catch (err) {
      setError("Fallo al iniciar sesión con Google.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center relative overflow-hidden pb-12">
      {/* Top AppBar */}
      <header className="w-full fixed top-0 z-50 bg-white/85 backdrop-blur-md shadow-[0_8px_24px_rgba(27,109,36,0.04)] h-14 flex items-center px-6 justify-between border-b border-surface-container-highest">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full active:scale-95 transition-transform hover:bg-surface-container-high text-on-surface-variant cursor-pointer"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="font-headline-sm text-lg font-bold text-on-surface">Crear Cuenta</h1>
        </div>
        <div className="w-10"></div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 w-full max-w-md px-6 pt-24 pb-8 z-10 fade-in">
        {/* Welcome Section */}
        <section className="mb-6 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 text-primary rounded-2xl mb-3 shadow-md shadow-primary/5">
            <span className="material-symbols-outlined text-[32px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
              eco
            </span>
          </div>
          <p className="font-body-md text-sm text-on-surface-variant max-w-[280px] mx-auto font-medium">
            Únete a la comunidad de agricultores inteligentes.
          </p>
        </section>

        {error && (
          <div className="mb-4 p-3 bg-error-container text-on-error-container text-xs rounded-xl flex items-center gap-2 border border-error/20">
            <span className="material-symbols-outlined text-error text-base">error</span>
            <span className="font-medium">{error}</span>
          </div>
        )}

        {/* Registration Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Name Input */}
          <div className="space-y-1.5">
            <label className="font-label-lg text-xs font-semibold text-on-surface-variant block ml-1" htmlFor="name">
              Nombre Completo
            </label>
            <div className="relative group">
              <input 
                className="w-full h-14 bg-white border-2 border-outline-variant/30 rounded-xl px-4 pr-12 font-body-md text-on-surface outline-none focus:border-primary focus:ring-0 transition-all duration-200 text-sm" 
                id="name" 
                name="name" 
                placeholder="Ingresa tu nombre completo" 
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline group-focus-within:text-primary">
                person
              </span>
            </div>
          </div>

          {/* Email Input */}
          <div className="space-y-1.5">
            <label className="font-label-lg text-xs font-semibold text-on-surface-variant block ml-1" htmlFor="email">
              Correo Electrónico
            </label>
            <div className="relative group">
              <input 
                className="w-full h-14 bg-white border-2 border-outline-variant/30 rounded-xl px-4 pr-12 font-body-md text-on-surface outline-none focus:border-primary focus:ring-0 transition-all duration-200 text-sm" 
                id="email" 
                name="email" 
                placeholder="nombre@ejemplo.com" 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-outline group-focus-within:text-primary">
                mail
              </span>
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <label className="font-label-lg text-xs font-semibold text-on-surface-variant block ml-1" htmlFor="password">
              Contraseña
            </label>
            <div className="relative group">
              <input 
                className="w-full h-14 bg-white border-2 border-outline-variant/30 rounded-xl px-4 pr-12 font-body-md text-on-surface outline-none focus:border-primary focus:ring-0 transition-all duration-200 text-sm" 
                id="password" 
                name="password" 
                placeholder="••••••••" 
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-outline hover:text-primary transition-colors cursor-pointer" 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
              >
                <span className="material-symbols-outlined">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="flex items-start gap-3 pt-2">
            <div className="flex items-center h-6">
              <input 
                className="w-5 h-5 rounded border-2 border-outline-variant/50 text-primary focus:ring-primary/20 transition-all cursor-pointer" 
                id="terms" 
                type="checkbox"
                checked={termsAccepted}
                onChange={() => setTermsAccepted(!termsAccepted)}
              />
            </div>
            <label className="font-label-sm text-xs font-medium text-on-surface-variant cursor-pointer select-none" htmlFor="terms">
              Acepto los <span className="text-primary font-bold">Términos y Condiciones</span> y la <span className="text-primary font-bold">Política de Privacidad</span>
            </label>
          </div>

          {/* CTA Primary */}
          <button 
            className="w-full h-14 bg-primary text-white font-label-lg rounded-full shadow-[0_8px_16px_rgba(13,99,27,0.2)] hover:bg-primary-container active:scale-95 transition-all duration-200 mt-4 font-bold cursor-pointer flex items-center justify-center"
            type="submit"
            disabled={loading}
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              "Registrarse"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-[1px] bg-outline-variant/30"></div>
          <span className="font-label-sm text-xs text-outline font-semibold">o regístrate con</span>
          <div className="flex-1 h-[1px] bg-outline-variant/30"></div>
        </div>

        {/* Social Buttons */}
        <button 
          onClick={handleGoogleSignup}
          className="w-full h-14 bg-white border-2 border-outline-variant/30 rounded-full flex items-center justify-center gap-3 font-label-lg font-semibold text-on-surface-variant hover:bg-surface-container-low active:scale-95 transition-all duration-200 shadow-sm cursor-pointer text-sm"
        >
          <img 
            alt="Google" 
            className="w-6 h-6 object-contain" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC_XNqclvpkz2nx2qU6DVfSjRmLTUp6Xdp89GyTNtUiQoxCbC4PJWMnhmkPNKwPncIllEIlIJ1SQKep7sxSulz9FrqmyN6ShJFqW_AfUbSHfLiJmwMGRglGpzf4XXv7Ri62t40EjRJu8QYvm-iSll0AErWtDp-B_Hvo8o7RAYjwWQGVKlR2-wOfiHQwo_Gwjv7mlmsUcUEEB8zGLTad8CvjlMxxoBbwnDwuQcp4kaKPVQs77m1aOApjMRHkC97tyXiMbWrL6iWQrnc_" 
          />
          Continuar con Google
        </button>

        {/* Footer */}
        <footer className="mt-8 text-center">
          <p className="font-body-md text-sm text-on-surface-variant">
            ¿Ya tienes una cuenta? 
            <Link className="text-primary font-bold hover:underline ml-1.5" to="/login">Iniciar Sesión</Link>
          </p>
        </footer>
      </main>

      {/* Atmospheric Visual Element (Masked Background detail) */}
      <div className="fixed bottom-0 left-0 w-full h-64 z-0 pointer-events-none opacity-20">
        <img 
          alt="Agriculture Landscape" 
          className="w-full h-full object-cover object-bottom mask-image-fade" 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBym5E7J1AMKz2xKRhuJ_zpU5Ufe3V7Tum-qXfvojbAJdV3if5kfFeUnc86BN9R0dwkrFa0FGTwS8RpqiBwCDs-xnyplb5umognL9Mx9rzsBPfCN_icOowvu_ZgvzR6pQhqMsGx3pYglyXfn1-I4z3bsKYETnia244gJhV0NfU_04FVq1oYRpiU2bGm4jGJUtY2BGjBsOE4pfzFvkjQOJtMrJO19VpCq0G8sYrGqlqW4q3mhbvUzzT_PptsaTY9rAB0k5WcjinL2tEC" 
        />
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .mask-image-fade {
          mask-image: linear-gradient(to top, rgba(0,0,0,1), rgba(0,0,0,0));
          -webkit-mask-image: linear-gradient(to top, rgba(0,0,0,1), rgba(0,0,0,0));
        }
      `}} />
    </div>
  );
}
