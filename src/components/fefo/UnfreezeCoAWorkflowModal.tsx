"use client";

import React, { useState } from "react";
import {
  X,
  FileCheck2,
  CheckCircle2,
  AlertTriangle,
  Upload,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { InventoryBatch } from "@/types";
import { SignaturePad } from "@/components/ebap/SignaturePad";

interface UnfreezeCoAWorkflowModalProps {
  isOpen: boolean;
  onClose: () => void;
  batch: InventoryBatch;
  onConfirmUnfreeze: (batchId: string, coaSummary: string) => void;
}

export function UnfreezeCoAWorkflowModal({
  isOpen,
  onClose,
  batch,
  onConfirmUnfreeze,
}: UnfreezeCoAWorkflowModalProps) {
  const [labSummary, setLabSummary] = useState(
    "Hasil uji sampel ulang di Laboratorium Sentral QC membuktikan tidak ditemukan kontaminasi maupun kebocoran mikro. Semua parameter fisik, kimiawi, dan mikrobiologis memenuhi batas aman standar BPOM & SNI."
  );
  const [qcSig, setQcSig] = useState("");
  const [directorSig, setDirectorSig] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!labSummary.trim()) {
      setErrorMessage("Ringkasan uji laboratorium wajib diisi.");
      return;
    }

    if (!qcSig) {
      setErrorMessage("Tanda tangan QC Lead Specialist wajib dibubuhkan.");
      return;
    }

    if (!directorSig) {
      setErrorMessage("Persetujuan tanda tangan National Supply Chain Director wajib dibubuhkan.");
      return;
    }

    onConfirmUnfreeze(batch.id, labSummary);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold">
              <FileCheck2 className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-emerald-950">
                  Investigasi Mutu &amp; Pembatalan Freeze (AC G)
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-200 text-emerald-900">
                  {batch.batchNumber}
                </span>
              </div>
              <p className="text-xs text-emerald-700">
                Persetujuan bertingkat pelepasan kembali batch ke status RELEASED berbasis Certificate of Analysis (CoA)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Frozen Info */}
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
            <div className="font-bold">
              Riwayat Pembekuan: {batch.freezeReason || "Pemeriksaan Mutu"} (
              {batch.freezeHazardLevel || "Mayor Class 2"})
            </div>
            <div className="text-[11px] text-rose-800">
              Dibekukan pada {batch.frozenAt || "2026-11-10"} oleh {batch.frozenBy || "QC Team"}.
            </div>
          </div>

          {/* Lab Test Summary */}
          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Ringkasan Evaluasi Uji Laboratorium Sentral (CoA) *
            </label>
            <textarea
              rows={3}
              value={labSummary}
              onChange={(e) => setLabSummary(e.target.value)}
              className="w-full p-3 rounded-xl border border-[#EBE4EA] text-xs bg-white focus:border-[#C2187A] focus:outline-none"
            />
          </div>

          {/* Parameters Badge Grid */}
          <div className="grid grid-cols-4 gap-2 text-center p-3 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA]">
            <div className="p-2 bg-white rounded-lg border border-gray-200">
              <div className="text-[10px] text-[#6B6275]">Uji Mikrobiologi</div>
              <div className="font-bold text-emerald-700 text-xs mt-0.5">&lt; 10 CFU/ml</div>
              <div className="text-[9px] text-emerald-600 font-semibold">Lolos Uji</div>
            </div>
            <div className="p-2 bg-white rounded-lg border border-gray-200">
              <div className="text-[10px] text-[#6B6275]">Uji pH Acidity</div>
              <div className="font-bold text-emerald-700 text-xs mt-0.5">6.82 pH</div>
              <div className="text-[9px] text-emerald-600 font-semibold">Normal</div>
            </div>
            <div className="p-2 bg-white rounded-lg border border-gray-200">
              <div className="text-[10px] text-[#6B6275]">Uji Tekanan Segel</div>
              <div className="font-bold text-emerald-700 text-xs mt-0.5">0 Bar Bocor</div>
              <div className="text-[9px] text-emerald-600 font-semibold">Kedap Sempurna</div>
            </div>
            <div className="p-2 bg-white rounded-lg border border-gray-200">
              <div className="text-[10px] text-[#6B6275]">Organoleptik</div>
              <div className="font-bold text-emerald-700 text-xs mt-0.5">Warna &amp; Rasa</div>
              <div className="text-[9px] text-emerald-600 font-semibold">Standar SNI</div>
            </div>
          </div>

          {/* CoA Document Attachment Preview */}
          <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-emerald-700" />
              <div>
                <div className="font-bold text-emerald-950">
                  CoA-LAB-202611-0941_Signed.pdf
                </div>
                <div className="text-[10px] text-emerald-700 font-mono">
                  Ukuran: 842 KB | Terverifikasi Tanda Tangan Digital Balai Pengujian
                </div>
              </div>
            </div>
            <span className="px-2 py-1 rounded bg-white text-emerald-800 font-bold text-[10px] border border-emerald-300">
              Dokumen Sah
            </span>
          </div>

          {/* Two Signatures (AC G.2) */}
          <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] space-y-3">
            <h3 className="text-xs font-bold text-[#1F1A24] uppercase tracking-wider">
              Persetujuan Bertingkat Direksi (Tanda Tangan Digital)
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <SignaturePad
                label="Tanda Tangan QC Lead Specialist *"
                signeeName="Dr. Heni Sulistyo, M.Si."
                signeeRole="Lead QC Specialist"
                value={qcSig}
                onChange={(sig) => setQcSig(sig)}
                required
              />

              <SignaturePad
                label="Tanda Tangan National Supply Chain Director *"
                signeeName="Ir. Hendra Gunawan, MBA"
                signeeRole="National Supply Chain Director"
                value={directorSig}
                onChange={(sig) => setDirectorSig(sig)}
                required
              />
            </div>
          </div>

          {/* Footer Buttons */}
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
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Setujui &amp; Pulihkan Batch (RELEASED)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
