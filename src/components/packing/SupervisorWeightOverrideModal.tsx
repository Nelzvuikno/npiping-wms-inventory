"use client";

import React, { useState } from "react";
import { X, ShieldAlert, KeyRound, CheckCircle2, AlertTriangle } from "lucide-react";

interface SupervisorWeightOverrideModalProps {
  isOpen: boolean;
  onClose: () => void;
  actualWeightKg: number;
  estWeightKg: number;
  minAllowedKg: number;
  maxAllowedKg: number;
  onConfirmOverride: (supervisorName: string, reason: string) => void;
}

export function SupervisorWeightOverrideModal({
  isOpen,
  onClose,
  actualWeightKg,
  estWeightKg,
  minAllowedKg,
  maxAllowedKg,
  onConfirmOverride,
}: SupervisorWeightOverrideModalProps) {
  const [pin, setPin] = useState("");
  const [reason, setReason] = useState("Kelembaban Karton Musim Hujan");
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (pin !== "123456" && pin.length < 6) {
      setErrorMessage("PIN Supervisor tidak valid (gunakan PIN 6-digit: 123456).");
      return;
    }

    onConfirmOverride("Budi Santoso, S.T. (Supervisor Gudang)", reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA]">
        {/* Header */}
        <div className="px-6 py-4 bg-amber-50 border-b border-amber-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-200 text-amber-800 flex items-center justify-center font-bold">
              <ShieldAlert className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-amber-900">
                Otorisasi Override Deviasi Berat Timbangan (AC D)
              </h3>
              <p className="text-xs text-amber-700">
                Persetujuan Supervisor untuk melepas koli di luar batas toleransi (+/- 3.0%)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-amber-700 hover:bg-amber-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-100 text-rose-800 font-medium">
              {errorMessage}
            </div>
          )}

          {/* Deviation comparison */}
          <div className="p-3.5 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6B6275]">Berat Aktual Terbaca:</span>
              <span className="font-mono font-bold text-rose-600 text-sm">
                {actualWeightKg.toFixed(2)} kg
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#6B6275]">Estimasi Standar Master:</span>
              <span className="font-mono font-bold text-[#1F1A24]">
                {estWeightKg.toFixed(2)} kg
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#6B6275] border-t border-[#F4EEF3] pt-1.5">
              <span>Batas Aman (+/- 3.0%):</span>
              <span className="font-mono font-semibold text-emerald-700">
                {minAllowedKg.toFixed(2)} kg - {maxAllowedKg.toFixed(2)} kg
              </span>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Alasan Otorisasi Override Berat *
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs font-medium focus:border-[#C2187A] focus:outline-none"
            >
              <option value="Kelembaban Karton Musim Hujan">
                Kelembaban Karton Musim Hujan (Higroskopis)
              </option>
              <option value="Penyisipan Brosur Promosi Resmi">
                Penyisipan Brosur Promosi Resmi (+0.05 kg)
              </option>
              <option value="Deviasi Toleransi Timbangan Pabrik">
                Deviasi Toleransi Timbangan Pabrik
              </option>
              <option value="Kemasan Tambahan Bubble Wrap Fragile">
                Kemasan Tambahan Bubble Wrap Fragile
              </option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              PIN Supervisor Gudang (6 Digit) *
            </label>
            <div className="relative">
              <input
                type="password"
                maxLength={6}
                placeholder="Masukkan 6-digit PIN..."
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#EBE4EA] font-mono font-bold text-sm bg-white tracking-widest focus:border-[#C2187A] focus:outline-none"
              />
              <KeyRound className="w-4 h-4 text-[#C2187A] absolute left-3 top-3 pointer-events-none" />
            </div>
            <div className="text-[10px] text-[#9E92A8] mt-1">
              Gunakan PIN otorisasi: <code>123456</code>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#EBE4EA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#6B6275]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Otorisasi &amp; Buka Kunci Cetak</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
