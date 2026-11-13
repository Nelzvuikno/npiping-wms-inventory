"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Lock, User, AlertCircle, CheckCircle2, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export function WebLoginView() {
  const { loginWeb, users } = useAuth();
  const [usernameOrEmail, setUsernameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const isFormValid = usernameOrEmail.trim().length > 0 && password.length > 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!isFormValid) return;

    const result = loginWeb(usernameOrEmail, password);
    if (!result.success) {
      setErrorMessage(result.message);
    } else {
      setSuccessMessage(result.message);
    }
  };

  const handleQuickFill = (u: string, p: string) => {
    setUsernameOrEmail(u);
    setPassword(p);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-[#FBF5F9] flex flex-col justify-center items-center p-4">
      {/* Container Box */}
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#EBE4EA] shadow-card p-8">
        {/* Brand & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#C2187A] text-white font-bold text-xl mb-3 shadow-sm">
            NP
          </div>
          <h1 className="text-xl font-bold text-[#1F1A24]">Npiping WMS</h1>
          <p className="text-xs text-[#6B6275] mt-1">
            Portal Logistik FMCG Terpadu 38 Hub Provinsi
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-5 p-3 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] flex items-start gap-2.5 text-[#B91C1C]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed font-medium">{errorMessage}</div>
          </div>
        )}

        {/* Success Alert */}
        {successMessage && (
          <div className="mb-5 p-3 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] flex items-start gap-2.5 text-[#15803D]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="text-xs leading-relaxed font-medium">{successMessage}</div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username / Email */}
          <div>
            <label className="block text-xs font-semibold text-[#1F1A24] mb-1.5">
              Username atau Email
            </label>
            <div className="relative">
              <input
                type="text"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                placeholder="Masukkan username atau email resmi..."
                className="w-full h-10 pl-9 pr-3 text-sm rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A] focus:ring-1 focus:ring-[#C2187A] placeholder:text-[#6B6275]/60 transition-all"
              />
              <User className="w-4 h-4 text-[#6B6275] absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-[#1F1A24] mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi..."
                className="w-full h-10 pl-9 pr-10 text-sm rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A] focus:ring-1 focus:ring-[#C2187A] placeholder:text-[#6B6275]/60 transition-all"
              />
              <Lock className="w-4 h-4 text-[#6B6275] absolute left-3 top-3 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-[#6B6275] hover:text-[#1F1A24] focus:outline-none"
                title={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me Checkbox */}
          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 rounded border-[#EBE4EA] text-[#C2187A] focus:ring-[#C2187A] accent-[#C2187A]"
              />
              <span className="text-xs text-[#6B6275] font-medium">Ingat Saya</span>
            </label>
            <button
              type="button"
              onClick={() => alert("Silakan hubungi SuperAdmin untuk permohonan reset kredensial.")}
              className="text-xs font-semibold text-[#C2187A] hover:underline"
            >
              Lupa Kata Sandi?
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isFormValid}
            className={`w-full h-10 rounded-lg text-sm font-semibold transition-all mt-2 ${
              isFormValid
                ? "bg-[#C2187A] text-white hover:bg-[#A3115F] shadow-sm active:scale-[0.99]"
                : "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
            }`}
          >
            Masuk ke Portal PPIC
          </button>
        </form>

        {/* Demo Credential Quick-Helper */}
        <div className="mt-8 pt-5 border-t border-[#EBE4EA]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#6B6275] mb-2.5">
            <Shield className="w-3.5 h-3.5 text-[#C2187A]" />
            <span>Uji Coba Cepat (Akun Demo):</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => handleQuickFill("budi.admin", "password123")}
              className="p-2 rounded-lg border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] text-left transition-colors"
            >
              <div className="font-semibold text-[#1F1A24]">SuperAdmin</div>
              <div className="text-[#6B6275]">budi.admin / password123</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill("siti.ppic", "password123")}
              className="p-2 rounded-lg border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] text-left transition-colors"
            >
              <div className="font-semibold text-[#1F1A24]">PPIC Planner</div>
              <div className="text-[#6B6275]">siti.ppic / password123</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill("hendra.qc", "password123")}
              className="p-2 rounded-lg border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] text-left transition-colors"
            >
              <div className="font-semibold text-[#1F1A24]">QC Specialist</div>
              <div className="text-[#6B6275]">hendra.qc / password123</div>
            </button>
            <button
              type="button"
              onClick={() => handleQuickFill("dimas.checker", "password123")}
              className="p-2 rounded-lg border border-[#EBE4EA] hover:border-[#B91C1C] hover:bg-[#FEE2E2] text-left transition-colors"
              title="Uji coba login peran lantai yang ditolak di Web Portal (403)"
            >
              <div className="font-semibold text-[#B91C1C]">Checker (Uji 403)</div>
              <div className="text-[#6B6275]">dimas.checker (Lantai)</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
