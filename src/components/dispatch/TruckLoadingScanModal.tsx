"use client";

import React, { useState } from "react";
import {
  X,
  Smartphone,
  Barcode,
  Truck,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  Layers,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import { DispatchDockBay } from "@/types";
import { calculateFTLVolumeStatus } from "@/lib/dispatchData";

interface TruckLoadingScanModalProps {
  isOpen: boolean;
  onClose: () => void;
  bay: DispatchDockBay;
  onUpdateBay: (updatedBay: DispatchDockBay) => void;
  onProceedToManifest: (bay: DispatchDockBay) => void;
}

export function TruckLoadingScanModal({
  isOpen,
  onClose,
  bay,
  onUpdateBay,
  onProceedToManifest,
}: TruckLoadingScanModalProps) {
  const [loadedCount, setLoadedCount] = useState(bay.loadedKoli);
  const [scanInput, setScanInput] = useState("");
  const [scanFeedback, setScanFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  if (!isOpen) return null;

  // Volume calculation
  // Each koli is ~0.22 m3
  const currentVolumeM3 = Number((loadedCount * 0.22).toFixed(1));
  const volumeMeter = calculateFTLVolumeStatus(
    currentVolumeM3,
    bay.volumeM3Capacity
  );

  const progressPercent = Math.min(
    100,
    Math.round((loadedCount / (bay.targetKoli || 1)) * 100)
  );

  const handleScanPackage = (codeToScan?: string) => {
    const code = (codeToScan || scanInput).trim().toUpperCase();
    if (!code) return;

    // Strict Anti-Misload Check (AC C.2)
    if (code.includes("JEMBER") || code === "MISLOAD_TEST" || code === "B-9122-XYZ") {
      setScanFeedback({
        type: "error",
        message:
          "SALAH ARMADA! Paket ini untuk rute Jember (Truk B-9122-XYZ). Dilarang memasukkan ke truk ini! Sistem menolak mencatat ke manifes.",
      });
      return;
    }

    if (loadedCount >= bay.targetKoli) {
      setScanFeedback({
        type: "error",
        message: `Kapasitas target muat armada (${bay.targetKoli} koli) telah tercapai 100%.`,
      });
      return;
    }

    // Valid Scan
    const nextCount = loadedCount + 1;
    setLoadedCount(nextCount);

    const updatedBay: DispatchDockBay = {
      ...bay,
      loadedKoli: nextCount,
      usedVolumeM3: Number((nextCount * 0.22).toFixed(1)),
      status: nextCount >= bay.targetKoli ? "SELESAI" : "MEMUAT",
    };
    onUpdateBay(updatedBay);

    setScanFeedback({
      type: "success",
      message: `Pemuatan Valid: Koli ${code || "NP-EXP-" + nextCount} terverifikasi masuk ke bak truk ${bay.truckPlate}.`,
    });
    setScanInput("");
  };

  const handleCompleteSession = () => {
    onProceedToManifest({
      ...bay,
      loadedKoli: loadedCount,
      usedVolumeM3: currentVolumeM3,
      status: "SELESAI",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-[440px] bg-white rounded-3xl shadow-2xl border-4 border-gray-800 overflow-hidden flex flex-col min-h-[640px] max-h-[95vh]">
        {/* Header */}
        <div className="bg-[#1F1A24] text-white p-4 border-b border-gray-700">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span className="flex items-center gap-1.5 font-bold text-[#F9A8D4]">
              <Smartphone className="w-4 h-4" />
              Scanner Pemuatan Truk Dermaga
            </span>
            <button
              onClick={onClose}
              className="text-xs text-gray-400 hover:text-white flex items-center gap-1 font-semibold"
            >
              <X className="w-4 h-4" />
              Tutup
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-gray-400">{bay.bayName}</div>
              <div className="text-base font-bold font-mono text-white">
                {bay.truckPlate} ({bay.carrierName})
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              MEMUAT
            </span>
          </div>

          <div className="text-[11px] text-gray-300 mt-2 truncate">
            {bay.destinationRoute}
          </div>
        </div>

        {/* Scroll Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            {/* Feedback Alert */}
            {scanFeedback && (
              <div
                className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center gap-2.5 animate-fadeIn ${
                  scanFeedback.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-300 text-rose-900 border-2"
                }`}
              >
                {scanFeedback.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <ShieldAlert className="w-6 h-6 text-rose-600 shrink-0 animate-bounce" />
                )}
                <span className="leading-tight">{scanFeedback.message}</span>
              </div>
            )}

            {/* FTL Volume Meter (AC E) */}
            <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#1F1A24]">
                  Monitoring Kubikasi Truk (FTL Volume Meter)
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    volumeMeter.status === "GREEN_OPTIMAL"
                      ? "bg-emerald-100 text-emerald-800"
                      : volumeMeter.status === "YELLOW_FULL"
                      ? "bg-amber-100 text-amber-800"
                      : "bg-rose-100 text-rose-800"
                  }`}
                >
                  {volumeMeter.label}
                </span>
              </div>

              {/* Progress bar */}
              <div className="space-y-1">
                <div className="h-3 rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      volumeMeter.status === "GREEN_OPTIMAL"
                        ? "bg-emerald-600"
                        : volumeMeter.status === "YELLOW_FULL"
                        ? "bg-amber-500"
                        : "bg-rose-600"
                    }`}
                    style={{ width: `${volumeMeter.percent}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#6B6275] font-mono">
                  <span>
                    {currentVolumeM3} / {bay.volumeM3Capacity} m3
                  </span>
                  <span className="font-bold text-[#1F1A24]">{volumeMeter.percent}% Terisi</span>
                </div>
              </div>
            </div>

            {/* Loaded Koli Counter Display */}
            <div className="p-4 rounded-2xl bg-[#FDF2F8] border-2 border-[#FCE7F3] text-center space-y-1">
              <div className="text-[10px] font-bold text-[#A3115F] uppercase tracking-wider">
                Total Koli Dimuat ke Bak Truk
              </div>
              <div className="text-3xl font-black font-mono text-[#C2187A]">
                {loadedCount}{" "}
                <span className="text-base font-normal text-[#6B6275]">
                  / {bay.targetKoli} Koli
                </span>
              </div>
              <div className="text-xs text-[#6B6275]">
                Supir: <strong>{bay.driverName}</strong> ({bay.driverPhone})
              </div>
            </div>

            {/* Scanner Input & Simulator (AC C) */}
            <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs space-y-3">
              <label className="block text-xs font-bold text-[#1F1A24] flex items-center gap-1.5">
                <Barcode className="w-4 h-4 text-[#C2187A]" />
                <span>Pindai Barcode Koli Resi (Anti-Salah Muat)</span>
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Scan resi koli kardus..."
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleScanPackage()}
                  className="flex-1 h-10 px-3 rounded-xl border border-[#EBE4EA] font-mono text-xs focus:border-[#C2187A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleScanPackage()}
                  className="px-4 h-10 rounded-xl bg-[#C2187A] text-white text-xs font-semibold hover:bg-[#A3115F]"
                >
                  Muat
                </button>
              </div>

              {/* Simulation buttons */}
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <button
                  type="button"
                  onClick={() => handleScanPackage(`NP-EXP-MALANG-${loadedCount + 1}`)}
                  className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200 text-left"
                >
                  + Scan Koli Valid (Rute Cocok)
                </button>
                <button
                  type="button"
                  onClick={() => handleScanPackage("NP-EXP-0883-JEMBER")}
                  className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold border border-rose-200 text-left"
                >
                  ! Tes Salah Muat (Alarm Siren)
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Action Footer */}
          <div className="pt-3 border-t border-[#EBE4EA] space-y-2">
            <button
              type="button"
              onClick={handleCompleteSession}
              className="w-full h-12 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Tutup Pemuatan &amp; Buat Manifes ({loadedCount} Koli)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
