"use client";

import React, { useState } from "react";
import { X, AlertTriangle, Package, CheckCircle2 } from "lucide-react";
import { PickTaskItem } from "@/types";

interface ShortPickModalProps {
  isOpen: boolean;
  onClose: () => void;
  taskItem: PickTaskItem;
  onConfirmShortPick: (
    actualCartonsTaken: number,
    reason: string
  ) => void;
}

export function ShortPickModal({
  isOpen,
  onClose,
  taskItem,
  onConfirmShortPick,
}: ShortPickModalProps) {
  const [actualCartons, setActualCartons] = useState(
    Math.max(0, taskItem.targetCartons - 2)
  );
  const [reason, setReason] = useState<string>("Fisik Kurang / Hilang dari Rak");
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (actualCartons >= taskItem.targetCartons) {
      setErrorMessage(
        `Kuantitas fisik harus kurang dari target permintaan sistem (${taskItem.targetCartons} Karton).`
      );
      return;
    }
    if (actualCartons < 0) {
      setErrorMessage("Kuantitas fisik tidak boleh bernilai negatif.");
      return;
    }

    onConfirmShortPick(actualCartons, reason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA]">
        {/* Header */}
        <div className="px-6 py-4 bg-rose-50 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-200 text-rose-800 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-rose-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-900">
                Lapor Stok Kurang / Rusak di Rak (Short-Pick)
              </h3>
              <p className="text-xs text-rose-700">
                Pencatatan pengambilan parsial dan flag audit rak
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-rose-700 hover:bg-rose-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-100 text-rose-800 font-medium">
              {errorMessage}
            </div>
          )}

          <div className="p-3 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-1">
            <div className="text-[#6B6275]">Lokasi Bin Rak Bermasalah:</div>
            <div className="text-base font-bold font-mono text-[#C2187A]">
              {taskItem.binCode}
            </div>
            <div className="text-[#1F1A24] font-semibold">{taskItem.skuName}</div>
            <div className="text-[11px] text-[#6B6275] font-mono">
              Batch: {taskItem.batchNumber} | Target: <strong>{taskItem.targetCartons} Karton</strong>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Kuantitas Fisik yang Berhasil Diambil (Karton) *
            </label>
            <input
              type="number"
              min="0"
              max={taskItem.targetCartons - 1}
              value={actualCartons}
              onChange={(e) => setActualCartons(parseInt(e.target.value) || 0)}
              className="w-full h-10 px-3 rounded-xl border border-[#EBE4EA] font-mono font-bold text-sm bg-white focus:border-[#C2187A] focus:outline-none"
            />
            <div className="text-[11px] text-[#6B6275] mt-1">
              Selisih kekurangan:{" "}
              <strong className="text-rose-600">
                {taskItem.targetCartons - actualCartons} Karton
              </strong>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Alasan Selisih Fisik di Rak *
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs font-medium focus:border-[#C2187A] focus:outline-none"
            >
              <option value="Fisik Kurang / Hilang dari Rak">
                Fisik Kurang / Hilang dari Rak
              </option>
              <option value="Karton di Rak Rusak / Basah">
                Karton di Rak Rusak / Basah
              </option>
              <option value="Kemasan Terbuka / Pecah">
                Kemasan Terbuka / Pecah
              </option>
            </select>
          </div>

          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px]">
            Sistem otomatis menandai bin <strong>{taskItem.binCode}</strong> dengan{" "}
            <code>DISCREPANCY_FLAG</code> untuk diverifikasi saat Stock Opname.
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
              className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Konfirmasi Short-Pick</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
