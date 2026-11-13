"use client";

import React, { useState } from "react";
import {
  X,
  AlertOctagon,
  ShieldAlert,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Zap,
} from "lucide-react";
import { InventoryBatch } from "@/types";

interface EmergencyBatchFreezeModalProps {
  isOpen: boolean;
  onClose: () => void;
  batch: InventoryBatch;
  onConfirmFreeze: (freezeData: {
    batchId: string;
    reason: string;
    hazardLevel: "Kritis (Class 1 Recall - Risiko Kesehatan)" | "Mayor (Class 2 Recall - Cacat Mutu)";
    description: string;
  }) => void;
}

export function EmergencyBatchFreezeModal({
  isOpen,
  onClose,
  batch,
  onConfirmFreeze,
}: EmergencyBatchFreezeModalProps) {
  const [reason, setReason] = useState("Kerusakan Kemasan Masif");
  const [hazardLevel, setHazardLevel] = useState<
    "Kritis (Class 1 Recall - Risiko Kesehatan)" | "Mayor (Class 2 Recall - Cacat Mutu)"
  >("Mayor (Class 2 Recall - Cacat Mutu)");
  const [description, setDescription] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isExecuting, setIsExecuting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!description.trim()) {
      setErrorMessage("Deskripsi kronologis insiden mutu wajib diisi.");
      return;
    }

    if (password !== "password123" && password !== "admin123") {
      setErrorMessage("Kata sandi akun salah! Otorisasi kill-switch darurat ditolak.");
      return;
    }

    setIsExecuting(true);
    setTimeout(() => {
      onConfirmFreeze({
        batchId: batch.id,
        reason,
        hazardLevel,
        description: description.trim(),
      });
      setIsExecuting(false);
      onClose();
    }, 800); // Simulated <= 5s execution
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border-2 border-rose-500 flex flex-col max-h-[92vh]">
        {/* Urgent Header */}
        <div className="px-6 py-4 bg-rose-600 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/20 text-white flex items-center justify-center font-bold">
              <AlertOctagon className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black tracking-tight uppercase">
                  Tombol Darurat: Batch Freeze Kill-Switch
                </h2>
                <span className="px-2 py-0.5 rounded bg-white text-rose-700 font-mono text-[10px] font-bold">
                  &lt;= 5 Detik
                </span>
              </div>
              <p className="text-xs text-rose-100">
                Penguncian mutlak pergerakan batch di seluruh 38 gudang provinsi (AC E)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-rose-100 hover:bg-white/20 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* High-Security Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Target Batch Specs */}
          <div className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200 space-y-1.5">
            <div className="text-[10px] font-bold text-rose-800 uppercase tracking-wider">
              Target Entitas yang Akan Dibekukan:
            </div>
            <div className="text-sm font-bold text-[#1F1A24]">
              {batch.skuName} ({batch.skuCode})
            </div>
            <div className="flex items-center justify-between text-xs pt-1">
              <span className="font-mono font-bold text-rose-700 text-sm">
                Nomor Batch: {batch.batchNumber}
              </span>
              <span className="font-mono font-bold text-black">
                {batch.totalNationalCartons.toLocaleString("id-ID")} Karton Terdampak
              </span>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Alasan Pembekuan Wajib (AC F) *
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-9 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs font-medium focus:border-rose-500 focus:outline-none"
            >
              <option value="Kerusakan Kemasan Masif">Kerusakan Kemasan Masif</option>
              <option value="Kontaminasi Bakteri / Fisik">Kontaminasi Bakteri / Fisik</option>
              <option value="Keluhan Konsumen Berulang">Keluhan Konsumen Berulang</option>
              <option value="Perintah Recall Resmi BPOM">Perintah Recall Resmi BPOM</option>
              <option value="Salah Cetak Label Expired">Salah Cetak Label Expired</option>
            </select>
          </div>

          {/* Hazard Level */}
          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Tingkat Bahaya Mutu *
            </label>
            <select
              value={hazardLevel}
              onChange={(e) => setHazardLevel(e.target.value as any)}
              className="w-full h-9 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs font-medium focus:border-rose-500 focus:outline-none"
            >
              <option value="Mayor (Class 2 Recall - Cacat Mutu)">
                Mayor (Class 2 Recall: Cacat Mutu Kemasan / Tekstur)
              </option>
              <option value="Kritis (Class 1 Recall - Risiko Kesehatan)">
                Kritis (Class 1 Recall: Risiko Bahaya Kesehatan Konsumen)
              </option>
            </select>
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Deskripsi Kronologis Temuan Lapangan *
            </label>
            <textarea
              rows={3}
              placeholder="Jelaskan temuan cacat mutu fisik, hasil uji awal, atau dasar laporan..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#EBE4EA] text-xs bg-white focus:border-rose-500 focus:outline-none"
            />
          </div>

          {/* Password Protection */}
          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Konfirmasi Kata Sandi Akun Pengguna *
            </label>
            <div className="relative">
              <input
                type="password"
                placeholder="Masukkan kata sandi akun Anda..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#EBE4EA] text-xs bg-white font-mono focus:border-rose-500 focus:outline-none"
              />
              <KeyRound className="w-4 h-4 text-gray-500 absolute left-3 top-3 pointer-events-none" />
            </div>
            <div className="text-[10px] text-[#9E92A8] mt-1">
              Kata sandi uji coba: <code>password123</code>
            </div>
          </div>

          {/* Systemic Impact Notice (AC E.3) */}
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-[11px] space-y-1">
            <div className="font-bold flex items-center gap-1.5 text-rose-800">
              <Zap className="w-3.5 h-3.5 text-rose-600" />
              <span>Dampak Sistemik Otomatis Pasca-Eksekusi:</span>
            </div>
            <ul className="list-disc pl-4 space-y-0.5 text-rose-800">
              <li>Status batch berubah menjadi <code>FROZEN</code> di seluruh 38 gudang provinsi.</li>
              <li>Tugas petik yang sedang berjalan di lorong gudang (MT-06) seketika dibatalkan otomatis.</li>
              <li>Meja packing QC (MT-07) langsung diblokir dari pencetakan resi pengiriman.</li>
            </ul>
          </div>

          {/* Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EBE4EA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#6B6275]"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isExecuting}
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-2 transition-colors shadow-md disabled:opacity-50"
            >
              <AlertOctagon className="w-4 h-4" />
              <span>{isExecuting ? "Membekukan Nasional..." : "Konfirmasi & Eksekusi Freeze Nasional"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
