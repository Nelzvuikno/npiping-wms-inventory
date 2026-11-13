"use client";

import React, { useState } from "react";
import {
  X,
  ShieldCheck,
  QrCode,
  Truck,
  CheckCircle2,
  Clock,
  Building2,
  Printer,
  Sparkles,
} from "lucide-react";
import { DispatchManifest } from "@/types";

interface GatePassModalProps {
  isOpen: boolean;
  onClose: () => void;
  manifest: DispatchManifest;
  onConfirmDeparture: (manifestId: string) => void;
}

export function GatePassModal({
  isOpen,
  onClose,
  manifest,
  onConfirmDeparture,
}: GatePassModalProps) {
  const [isScannedBySecurity, setIsScannedBySecurity] = useState(
    manifest.gatePassScanned
  );
  const [scanMessage, setScanMessage] = useState("");

  if (!isOpen) return null;

  const handleSecurityScan = () => {
    setIsScannedBySecurity(true);
    setScanMessage(
      "Palang gerbang keluar terbuka! Truk terotorisasi resmi meninggalkan area gudang. Status DO diperbarui menjadi DISPATCHED_IN_TRANSIT."
    );
    onConfirmDeparture(manifest.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA]">
        {/* Header */}
        <div className="px-6 py-4 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-200 text-emerald-800 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-emerald-900">
                Tiket Izin Keluar Gerbang (Gate Pass)
              </h3>
              <p className="text-xs text-emerald-700">
                Verifikasi pos keamanan satpam gerbang utama (AC G)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs">
          {scanMessage && (
            <div className="p-3.5 rounded-2xl bg-emerald-100 border border-emerald-300 text-emerald-900 font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{scanMessage}</span>
            </div>
          )}

          {/* Ticket Body Card */}
          <div className="p-5 rounded-2xl bg-[#FBF5F9] border-2 border-dashed border-[#C2187A]/40 text-center space-y-3">
            <div className="text-[10px] font-bold text-[#A3115F] uppercase tracking-wider">
              Npiping WMS Security Gate Pass
            </div>

            <div className="text-xl font-black font-mono text-[#C2187A]">
              {manifest.gatePassNumber}
            </div>

            {/* QR Code Container */}
            <div className="w-36 h-36 bg-white p-3 mx-auto rounded-2xl border border-gray-300 shadow-xs flex flex-col items-center justify-center">
              <QrCode className="w-28 h-28 text-black" />
              <div className="text-[8px] font-mono text-gray-500 mt-1">SCAN DI GERBANG</div>
            </div>

            {/* Vehicle Details */}
            <div className="space-y-1 text-left bg-white p-3 rounded-xl border border-[#EBE4EA] text-xs">
              <div className="flex justify-between">
                <span className="text-[#6B6275]">No Polisi:</span>
                <span className="font-mono font-bold text-black">{manifest.licensePlate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6275]">Ekspedisi:</span>
                <span className="font-semibold text-black">{manifest.carrierName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6275]">Supir:</span>
                <span>{manifest.driverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6275]">Muatan Sah:</span>
                <span className="font-mono font-bold text-[#C2187A]">
                  {manifest.totalKoli} Koli ({manifest.totalWeightKg.toFixed(1)} kg)
                </span>
              </div>
              <div className="flex justify-between border-t border-[#F4EEF3] pt-1 mt-1 text-[11px]">
                <span className="text-[#6B6275]">No Manifes:</span>
                <span className="font-mono">{manifest.manifestNumber}</span>
              </div>
            </div>
          </div>

          {/* Security Guard Simulation */}
          {!isScannedBySecurity ? (
            <button
              type="button"
              onClick={handleSecurityScan}
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Simulasi Satpam: Pindai Gate Pass &amp; Buka Palang</span>
            </button>
          ) : (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center font-bold text-emerald-800 text-xs">
              Truk Telah Keluar Gerbang (DISPATCHED_IN_TRANSIT)
            </div>
          )}

          <div className="pt-2 flex items-center justify-between text-[11px] text-[#6B6275] border-t border-[#EBE4EA]">
            <span>Waktu: {new Date().toLocaleTimeString("id-ID")} WIB</span>
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-[#EBE4EA] font-semibold hover:bg-gray-50 text-[#1F1A24]"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
