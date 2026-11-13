"use client";

import React, { useState } from "react";
import {
  X,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Truck,
  Building2,
  Package,
} from "lucide-react";
import { CrossDockTransfer } from "@/types";
import { INITIAL_CROSSDOCK_TRANSFERS } from "@/lib/dispatchData";

interface CrossDockingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmLoaded?: (transferId: string) => void;
}

export function CrossDockingModal({
  isOpen,
  onClose,
  onConfirmLoaded,
}: CrossDockingModalProps) {
  const [transfers, setTransfers] = useState<CrossDockTransfer[]>(
    INITIAL_CROSSDOCK_TRANSFERS
  );

  if (!isOpen) return null;

  const handleUpdateStatus = (id: string, newStatus: "IN_TRANSIT" | "LOADED") => {
    setTransfers((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
    );
    if (newStatus === "LOADED" && onConfirmLoaded) {
      onConfirmLoaded(id);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-purple-50 border-b border-purple-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-200 text-purple-900 flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5 text-purple-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-purple-950">
                  Jalur Cepat Fast-Track Cross-Docking (AC D)
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-200 text-purple-900">
                  Zero Rack Putaway
                </span>
              </div>
              <p className="text-xs text-purple-700">
                Pemindahan langsung pallet dari dermaga inbound ke dermaga outbound via ZONE-CROSSDOCK
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-purple-700 hover:bg-purple-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {/* Info Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-fuchsia-50 border border-purple-200 space-y-2">
            <div className="font-bold text-purple-900 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-purple-600" />
              <span>Efisiensi Cross-Docking Otomatis:</span>
            </div>
            <p className="text-purple-800 leading-relaxed">
              Pesanan ritel prioritas tinggi dialokasikan langsung dari truk pabrik yang baru tiba di dermaga inbound tanpa perlu proses putaway ke rak penyimpanan dan tanpa proses picking lorong. Menghilangkan biaya handling dan memangkas waktu transit menjadi di bawah 45 menit.
            </p>
          </div>

          {/* Transfers Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#1F1A24] uppercase tracking-wider">
              Daftar Tugas Pemindahan Dock-to-Dock Aktif
            </h3>

            <div className="space-y-3">
              {transfers.map((t) => (
                <div
                  key={t.id}
                  className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-bold font-mono text-[#C2187A]">
                        {t.transferNumber}
                      </span>
                      <span className="text-xs font-semibold text-[#1F1A24]">
                        {t.skuName}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        t.status === "LOADED"
                          ? "bg-emerald-100 text-emerald-800"
                          : t.status === "IN_TRANSIT"
                          ? "bg-purple-100 text-purple-800 animate-pulse"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>

                  {/* Transfer Route Visual */}
                  <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] text-center">
                    <div>
                      <div className="text-[10px] text-[#6B6275] uppercase">Titik Asal</div>
                      <div className="font-bold font-mono text-[#1F1A24] text-xs mt-0.5">
                        {t.fromDockInbound}
                      </div>
                      <div className="text-[9px] text-[#6B6275]">Bongkar Pabrik</div>
                    </div>

                    <div className="flex flex-col items-center justify-center">
                      <div className="text-[9px] font-mono text-purple-700 font-bold">
                        {t.transitZone}
                      </div>
                      <ArrowRight className="w-5 h-5 text-purple-600 my-0.5" />
                      <div className="text-[9px] text-[#6B6275]">Bypass Rak</div>
                    </div>

                    <div>
                      <div className="text-[10px] text-[#6B6275] uppercase">Titik Tujuan</div>
                      <div className="font-bold font-mono text-[#C2187A] text-xs mt-0.5">
                        {t.toDockOutbound}
                      </div>
                      <div className="text-[9px] text-[#6B6275]">Muat Armada Ritel</div>
                    </div>
                  </div>

                  {/* Details & Actions */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="text-[11px] text-[#6B6275]">
                      SSCC: <strong className="font-mono text-[#1F1A24]">{t.ssccNumber}</strong> | Muatan: <strong>{t.palletCount} Pallet ({t.cartonCount} Karton)</strong> | Operator: <strong>{t.forkliftOperatorName}</strong>
                    </div>

                    <div className="flex items-center gap-2">
                      {t.status === "PENDING_TRANSFER" && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(t.id, "IN_TRANSIT")}
                          className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <span>Pindahkan Forklift</span>
                        </button>
                      )}

                      {t.status === "IN_TRANSIT" && (
                        <button
                          type="button"
                          onClick={() => handleUpdateStatus(t.id, "LOADED")}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Konfirmasi Masuk Truk</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FBF5F9] border-t border-[#EBE4EA] flex items-center justify-between">
          <div className="text-xs text-[#6B6275]">
            Cross-Docking memangkas turnaround time hingga <strong>&lt; 45 menit</strong>.
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white border border-[#EBE4EA] text-xs font-semibold text-[#1F1A24]"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
