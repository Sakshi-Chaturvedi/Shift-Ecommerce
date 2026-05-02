import React, { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../services/api";
import logo from "../assets/Logo.png";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.put(`/auth/reset-password/${token}`, {
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      if (res.data.success) {
        toast.success("Password reset successful. Please sign in with your new password.");
        navigate("/auth");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired token. Please request a new link.");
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
            New Password
          </h2>
          <p className="text-on-surface-variant font-body text-sm text-center">
            Please enter your new password below to regain access to your account.
          </p>
        </header>

        <form className="space-y-8" onSubmit={handleSubmit}>
          <div className="relative group">
            <label
              className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors"
              htmlFor="password"
            >
              New Password
            </label>
            <div className="relative">
              <input
                className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 pr-8 focus:ring-0 focus:border-primary transition-all duration-300 font-body outline-none"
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
                <span className="material-symbols-outlined text-base">
                  {isPasswordVisible ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>
          </div>

          <div className="relative group">
            <label
              className="block font-label text-[10px] tracking-widest uppercase text-on-surface-variant mb-1 group-focus-within:text-primary transition-colors"
              htmlFor="confirmPassword"
            >
              Confirm New Password
            </label>
            <input
              className="w-full bg-transparent border-0 border-b border-outline-variant/20 py-3 px-0 focus:ring-0 focus:border-primary transition-all duration-300 font-body outline-none"
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              type="password"
              required
            />
          </div>

          <div className="pt-4">
            <button
              className="w-full bg-primary text-on-primary py-5 font-label text-[11px] tracking-[0.3em] uppercase hover:bg-primary-dim active:scale-[0.98] transition-all duration-300 shadow-[0_20px_40px_rgba(47,51,49,0.06)] disabled:opacity-50 disabled:cursor-not-allowed"
              type="submit"
              disabled={isLoading}
            >
              {isLoading ? "Updating..." : "Update Password"}
            </button>
          </div>
        </form>

        <footer className="mt-16 text-center">
          <Link
            to="/auth"
            className="font-label text-[10px] tracking-widest uppercase text-outline hover:text-primary transition-colors"
          >
            Cancel and Return to Sign In
          </Link>
        </footer>
      </div>
    </div>
  );
}
