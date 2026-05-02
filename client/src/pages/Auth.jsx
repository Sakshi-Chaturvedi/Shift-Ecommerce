import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from '../context/StoreContext';
import { useGoogleLogin } from '@react-oauth/google';
import logo from '../assets/Logo.png';

export default function Auth() {
  const navigate = useNavigate();
  const { login, register, loginWithGoogle } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAuthenticatingProvider, setIsAuthenticatingProvider] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [rememberMe, setRememberMe] = useState(
    () => localStorage.getItem("rememberMePref") === "true"
  );
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (isRegistering && formData.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      if (isRegistering) {
        const regData = await register({ name: formData.name, email: formData.email, password: formData.password });
        toast.success("Account created successfully. Welcome to Shift.");
        setTimeout(() => {
          if (regData?.user?.role === 'admin') {
            navigate('/admin');
          } else {
            navigate('/shop');
          }
        }, 1500);
      } else {
        const loginData = await login(formData.email, formData.password, rememberMe);
        toast.success("Login successful!");
        setTimeout(() => {
          if (loginData?.user?.role === 'admin') {
            navigate('/admin');
          } else {
            navigate('/shop');
          }
        }, 1000);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Authentication failed. Please try again.";
      
      // If it's a client-side error (400, 401) or Rate Limit (429), show inline
      if (err.response && (err.response.status < 500)) {
        setError(msg);
      } 
      // Network/Server errors (500+) are already toasted by the api.js interceptor
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setIsAuthenticatingProvider(true);
        setError("");
        
        const loginData = await loginWithGoogle(tokenResponse.access_token);
        toast.success("Google Login successful!");
        setTimeout(() => {
          if (loginData?.user?.role === 'admin') navigate('/admin');
          else navigate('/shop');
        }, 1000);
      } catch (err) {
        const msg = err.response?.data?.message || "Google Authentication failed. Please try again.";
        setError(msg);
      } finally {
        setIsAuthenticatingProvider(false);
      }
    },
    onError: () => {
      setError("Google Authentication failed or was canceled.");
    }
  });

  return (
    <div className="bg-background text-on-background font-body antialiased min-h-screen">
      <main className="min-h-screen flex flex-col md:flex-row">
        {/* Left: Branding Canvas */}
        <section className="hidden md:flex w-1/2 relative bg-surface-container-low overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img
              className="w-full h-full object-cover"
              data-alt="Premium fashion lifestyle imagery"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuC2key98y82RFHM5xLzLFFzcLBql31oD451h2fe04NLIit3aU82HjqNsAaFazLtMAB9t0u4npH1f3cAGxqBW_UeyRgqSHl0pnBynPSDXgcQbyb7Wax2Uhg1cG53GCZXeQkKXbVe_zwpP5gak_24SyJxeF8EtfYE3HLu2BQuaRREp4qCHCMzRSv1HwcA96OHql8hRg7ptmrmCSdEXlZvuwsYX3Iz4dM46OZCYsBiHVYadGt79OSGlYY0oMS-y-Cl6CagZzPnL60_snc"
            />
            <div className="absolute inset-0 bg-primary/10 mix-blend-multiply"></div>
          </div>
          <div className="relative z-10 p-16 flex flex-col justify-between w-full h-full">
            <div>
              <img src={logo} alt="Shift Logo" className="h-8 object-contain" />
              <p className="mt-4 text-on-primary/80 font-label text-xs tracking-[0.3em] uppercase">
                Your Fashion Destination
              </p>
            </div>
            <div className="max-w-md">
              <h2 className="text-display-lg font-headline text-on-primary leading-tight mb-6">
                The art of <span className="italic">intentional</span> living
                starts here.
              </h2>
              <div className="w-12 h-[1px] bg-on-primary/40"></div>
            </div>
          </div>
        </section>

        {/* Right: The Authentication Form Canvas */}
        <section className="flex-1 flex items-center justify-center p-8 md:p-12 lg:p-24 bg-background">
          <div className="w-full max-w-md">
            <div className="md:hidden mb-8 flex flex-col items-center">
              <img src={logo} alt="Shift Logo" className="h-8 object-contain mb-4" />
            </div>
            <header className="mb-8">
              <h2 className="text-3xl font-headline font-normal text-on-surface mb-2">
                {isRegistering ? "Request Access" : "Welcome Back"}
              </h2>
              <p className="text-on-surface-variant font-body text-sm">
                {isRegistering ? "Please provide your details below to become a member." : "Please enter your details to access your account."}
              </p>
            </header>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-label uppercase tracking-widest text-center">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-6 p-4 bg-primary/10 border border-primary/20 text-primary text-[10px] font-label uppercase tracking-widest text-center">
                {success}
              </div>
            )}

            {import.meta.env.VITE_GOOGLE_CLIENT_ID && 
             import.meta.env.VITE_GOOGLE_CLIENT_ID !== 'dummy-client-id' && (
              <div className="mb-10">
                <button 
                  type="button"
                  onClick={() => handleGoogleLogin()}
                  disabled={isAuthenticatingProvider || isLoading}
                  className="w-full flex items-center justify-center gap-3 py-4 px-6 border border-outline-variant/20 hover:bg-surface-container-low transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg width="18" height="18" viewBox="0 0 48 48" className="shrink-0" aria-hidden="true">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
                    <path fill="none" d="M0 0h48v48H0z"/>
                  </svg>
                  <span className="font-label text-[10px] tracking-widest uppercase text-on-surface whitespace-nowrap">
                    Continue with Google
                  </span>
                </button>
              </div>
            )}

            <div className="relative mb-8 flex items-center">
              <div className="flex-grow border-t border-outline-variant/10"></div>
              <span className="mx-4 font-label text-[9px] tracking-[0.4em] uppercase text-outline">
                Or use email
              </span>
              <div className="flex-grow border-t border-outline-variant/10"></div>
            </div>

            <form className="space-y-8" onSubmit={handleSubmit}>
              {isRegistering && (
                <div className="relative group">
                  <label
                    className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors"
                    htmlFor="name"
                  >
                    Full Name
                  </label>
                  <input
                    className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 placeholder:text-outline/30 font-body text-base outline-none"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Jane Doe"
                    type="text"
                    required
                  />
                </div>
              )}
              <div className="relative group">
                <label
                  className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors"
                  htmlFor="email"
                >
                  Email Address
                </label>
                <input
                  className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 placeholder:text-outline/30 font-body text-base outline-none"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="contact@shift.com"
                  type="email"
                  required
                />
              </div>
              <div className="relative group">
                <label
                  className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors"
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 pr-8 focus:ring-0 focus:border-primary transition-all duration-300 font-body text-base outline-none"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    type={isPasswordVisible ? "text" : "password"}
                    required
                  />
                  <button
                    className="absolute right-0 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface outline-none cursor-pointer p-1"
                    type="button"
                    onClick={() => setIsPasswordVisible((prev) => !prev)}
                    aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                  >
                    <span
                      className="material-symbols-outlined text-base"
                    >
                      {isPasswordVisible ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>
              
              {!isRegistering && (
                <div className="flex items-center justify-between mt-6">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <div className="relative flex items-center justify-center">
                      <input
                        className="peer appearance-none w-4 h-4 border border-outline-variant/40 checked:bg-primary checked:border-primary transition-all outline-none cursor-pointer"
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                        id="rememberMe"
                      />
                      <span
                        className="material-symbols-outlined text-[10px] text-white absolute opacity-0 peer-checked:opacity-100"
                        data-icon="check"
                      >
                        check
                      </span>
                    </div>
                    <span className="font-label text-[10px] tracking-widest uppercase text-on-surface-variant group-hover:text-on-surface transition-colors">
                      Remember Me
                    </span>
                  </label>
                  <Link
                    className="font-label text-[10px] tracking-widest uppercase text-outline hover:text-primary transition-colors"
                    to="/forgot-password"
                  >
                    Forgot Password?
                  </Link>
                </div>
              )}

              <div className="pt-8">
                <button
                  className="w-full bg-primary text-on-primary py-5 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim active:scale-[0.98] transition-all duration-300 shadow-[0_20px_40px_rgba(47,51,49,0.06)] disabled:opacity-50 disabled:cursor-not-allowed"
                  type="submit"
                  disabled={isLoading}
                >
                  {isLoading ? "Processing..." : (isRegistering ? "Sign Up" : "Sign In to Shift")}
                </button>
              </div>
            </form>

            <footer className="mt-12 md:mt-16 text-center">
              <p className="font-body text-xs text-on-surface-variant">
                {isRegistering ? "Already a member?" : "Don't have an account?"}
                <button
                  className="text-on-surface font-bold underline underline-offset-4 hover:text-primary transition-colors ml-1 bg-transparent border-none appearance-none cursor-pointer"
                  onClick={() => setIsRegistering(!isRegistering)}
                >
                  {isRegistering ? "Sign In" : "Request Access"}
                </button>
              </p>
            </footer>
          </div>
        </section>
      </main>

      <div className="fixed bottom-8 left-0 w-full md:w-1/2 px-16 hidden md:block pointer-events-none">
        <p className="font-label text-[9px] tracking-[0.2em] uppercase text-on-primary/40">
          © 2024 SHIFT. ALL RIGHTS RESERVED.
        </p>
      </div>
    </div>
  );
}
