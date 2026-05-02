import React, { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import logo from "../assets/Logo.png";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      if (res.data.success) {
        toast.success("Reset link sent to your email.");
        setIsSent(true);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-background text-on-background font-body antialiased overflow-hidden h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="mb-12 flex flex-col items-center">
          <Link to="/">
            <img src={logo} alt="Shift Logo" className="h-8 object-contain mb-4" />
          </Link>
        </div>

        <header className="mb-8">
          <h2 className="text-3xl font-headline font-normal text-on-surface mb-2 text-center">
            Password Recovery
          </h2>
          <p className="text-on-surface-variant font-body text-sm text-center">
            {isSent 
              ? "Check your inbox. We've sent a recovery link to your email address." 
              : "Enter your email address and we'll send you a link to reset your password."}
          </p>
        </header>

        {!isSent ? (
          <form className="space-y-8" onSubmit={handleSubmit}>
            <div className="relative group">
              <label
                className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors"
                htmlFor="email"
              >
                Email Address
              </label>
              <input
                className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 placeholder:text-outline/30 font-body outline-none"
                id="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@shift.com"
                type="email"
                required
              />
            </div>

            <div className="pt-4">
              <button
                className="w-full bg-primary text-on-primary py-5 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim active:scale-[0.98] transition-all duration-300 shadow-[0_20px_40px_rgba(47,51,49,0.06)] disabled:opacity-50 disabled:cursor-not-allowed"
                type="submit"
                disabled={isLoading}
              >
                {isLoading ? "Processing..." : "Send Reset Link"}
              </button>
            </div>
          </form>
        ) : (
          <div className="pt-4">
            <button
              onClick={() => setIsSent(false)}
              className="w-full border border-outline-variant/20 text-on-surface py-5 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-surface-container-low transition-all duration-300"
            >
              Didn't receive it? Try again
            </button>
          </div>
        )}

        <footer className="mt-16 text-center">
          <Link
            to="/auth"
            className="font-label text-[10px] tracking-widest uppercase text-outline hover:text-primary transition-colors flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            Back to Sign In
          </Link>
        </footer>
      </div>
    </div>
  );
}
