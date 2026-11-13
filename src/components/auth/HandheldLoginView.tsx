"use client";

import React, { useState } from "react";
import {
  Smartphone,
  Delete,
  CornerDownLeft,
  AlertTriangle,
  CheckCircle2,
  ScanBarcode,
  Building2,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PROVINCIAL_HUBS_38 } from "@/lib/constants";

export function HandheldLoginView() {
  const { loginHandheld, activeWarehouse, switchWarehouse } = useAuth();

  // Floor terminal physical location
  const [terminalWarehouseId, setTerminalWarehouseId] = useState("hub-18"); // DC Hub Surabaya Rungkut
  const [nik, setNik] = useState("");
  const [pin, setPin] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isShaking, setIsShaking] = useState(false);

  const currentTerminalWarehouse =
    PROVINCIAL_HUBS_38.find((h) => h.id === terminalWarehouseId) || PROVINCIAL_HUBS_38[17];

  const handleKeyPress = (num: string) => {
    if (pin.length < 6) {
      setPin((prev) => prev + num);
      setErrorMessage("");
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setErrorMessage("");
  };

  const handleClear = () => {
    setPin("");
    setErrorMessage("");
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    if (!nik.trim()) {
      setErrorMessage("Silakan masukkan atau pindai NIK / Barcode ID Badge.");
      return;
    }

    if (pin.length !== 6) {
      setErrorMessage("PIN Operator wajib tepat 6 digit angka.");
      return;
    }

    const res = loginHandheld(nik, pin, terminalWarehouseId);
    if (!res.success) {
      setErrorMessage(res.message);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
      setPin(""); // Clear PIN on failure
    } else {
      setSuccessMessage(res.message);
    }
  };

  const handlePresetOperator = (sampleNik: string, samplePin: string) => {
    setNik(sampleNik);
    setPin(samplePin);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen bg-[#1F1A24] flex flex-col items-center justify-center p-3 select-none">
      {/* Handheld Device Frame Shell */}
      <div
        className={`w-full max-w-[380px] bg-white rounded-3xl shadow-2xl border-4 border-gray-800 overflow-hidden transition-transform duration-150 ${
          isShaking ? "animate-bounce" : ""
        }`}
      >
        {/* Terminal Header */}
        <div className="bg-[#1F1A24] text-white p-4 border-b border-gray-700">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
            <span className="flex items-center gap-1.5 font-semibold text-[#F9A8D4]">
              <Smartphone className="w-3.5 h-3.5" />
              Terminal Handheld Lantai
            </span>
            <span className="tabular-nums">ID: TRM-SBY-04</span>
          </div>

          <div className="flex items-center gap-2 mt-2 bg-gray-900/80 p-2 rounded-xl border border-gray-700">
            <Building2 className="w-4 h-4 text-[#C2187A] shrink-0" />
            <div className="overflow-hidden">
              <div className="text-[11px] text-gray-400 leading-tight">Lokasi Dermaga Fisik:</div>
              <div className="text-xs font-bold text-white truncate">
                {currentTerminalWarehouse.name}
              </div>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 space-y-4">
          {/* Error Message Alert */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] flex items-start gap-2 text-[#B91C1C]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="text-xs font-semibold leading-tight">{errorMessage}</div>
            </div>
          )}

          {/* Success Message Alert */}
          {successMessage && (
            <div className="p-3 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] flex items-start gap-2 text-[#15803D]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="text-xs font-semibold leading-tight">{successMessage}</div>
            </div>
          )}

          {/* NIK / Barcode Input */}
          <div>
            <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
              NIK / Barcode ID Badge Operator
            </label>
            <div className="relative">
              <input
                type="text"
                value={nik}
                onChange={(e) => setNik(e.target.value.toUpperCase())}
                placeholder="Pindai barcode atau ketik NIK..."
                className="w-full h-10 pl-9 pr-3 text-sm font-semibold tracking-wide rounded-xl border border-[#EBE4EA] bg-[#FBF5F9] text-[#1F1A24] uppercase focus:outline-none focus:border-[#C2187A] focus:bg-white"
              />
              <ScanBarcode className="w-4 h-4 text-[#C2187A] absolute left-3 top-3 pointer-events-none" />
            </div>
          </div>

          {/* Masked PIN 6-Digit Display */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-[#1F1A24]">
                PIN Operator (6 Digit)
              </label>
              <span className="text-[11px] font-semibold text-[#6B6275] tabular-nums">
                {pin.length} / 6
              </span>
            </div>
            <div className="flex justify-between items-center gap-2 bg-[#FBF5F9] p-3 rounded-xl border border-[#EBE4EA]">
              {[0, 1, 2, 3, 4, 5].map((index) => {
                const filled = index < pin.length;
                return (
                  <div
                    key={index}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-lg border transition-all ${
                      filled
                        ? "bg-[#C2187A] border-[#C2187A] text-white shadow-sm"
                        : "bg-white border-[#EBE4EA] text-transparent"
                    }`}
                  >
                    {filled ? "●" : ""}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Virtual On-Screen Numeric Keypad */}
          <div className="grid grid-cols-3 gap-2 pt-1">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((num) => (
              <button
                key={num}
                type="button"
                onClick={() => handleKeyPress(num)}
                className="h-12 rounded-xl bg-gray-100 hover:bg-[#FCE7F3] hover:text-[#A3115F] font-bold text-lg text-[#1F1A24] border border-gray-200 active:scale-95 transition-all shadow-sm flex items-center justify-center"
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              onClick={handleBackspace}
              className="h-12 rounded-xl bg-gray-100 hover:bg-gray-200 text-[#6B6275] font-bold border border-gray-200 active:scale-95 transition-all flex items-center justify-center"
              title="Hapus Digit Terakhir"
            >
              <Delete className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleKeyPress("0")}
              className="h-12 rounded-xl bg-gray-100 hover:bg-[#FCE7F3] hover:text-[#A3115F] font-bold text-lg text-[#1F1A24] border border-gray-200 active:scale-95 transition-all shadow-sm flex items-center justify-center"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => handleSubmit()}
              disabled={pin.length !== 6 || !nik.trim()}
              className={`h-12 rounded-xl font-bold border active:scale-95 transition-all flex items-center justify-center ${
                pin.length === 6 && nik.trim()
                  ? "bg-[#C2187A] text-white border-[#C2187A] hover:bg-[#A3115F] shadow-md"
                  : "bg-gray-200 text-gray-400 border-gray-300 cursor-not-allowed"
              }`}
              title="Konfirmasi Masuk"
            >
              <CornerDownLeft className="w-5 h-5" />
            </button>
          </div>

          {/* Quick Simulation Barcode presets */}
          <div className="pt-2 border-t border-[#EBE4EA]">
            <div className="text-[11px] font-semibold text-[#6B6275] mb-2">
              Preset Simulasi Operator & Uji Validasi Cabang:
            </div>
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => handlePresetOperator("CK-SBY-006", "112233")}
                className="w-full p-2 text-left rounded-lg border border-[#EBE4EA] bg-[#FDF2F8] hover:border-[#C2187A] transition-colors flex items-center justify-between text-xs"
              >
                <div>
                  <div className="font-bold text-[#1F1A24]">Dimas Anggara (Checker Surabaya)</div>
                  <div className="text-[10px] text-[#6B6275]">NIK: CK-SBY-006 | PIN: 112233 (Valid di SBY)</div>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                  Lolos
                </span>
              </button>

              <button
                type="button"
                onClick={() => handlePresetOperator("CK-JKT-009", "998877")}
                className="w-full p-2 text-left rounded-lg border border-[#EBE4EA] bg-white hover:border-[#B91C1C] transition-colors flex items-center justify-between text-xs"
                title="Uji coba operator Jakarta mencoba login di Surabaya (Otorisasi Ditolak)"
              >
                <div>
                  <div className="font-bold text-[#B91C1C]">Bambang (Checker Jakarta)</div>
                  <div className="text-[10px] text-[#6B6275]">NIK: CK-JKT-009 | PIN: 998877 (Uji Tolak Cabang)</div>
                </div>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                  Ditolak
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
