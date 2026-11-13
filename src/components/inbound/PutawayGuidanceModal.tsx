"use client";

import React, { useState } from "react";
import {
  X,
  Layers,
  CheckCircle2,
  AlertCircle,
  ScanBarcode,
  Thermometer,
  Scale,
  Warehouse,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import { MasterSKU, StorageBin } from "@/types";
import { recommendPutawayBins } from "@/lib/inboundData";

interface PutawayGuidanceModalProps {
  isOpen: boolean;
  palletNumber: number;
  sku: MasterSKU;
  batchNumber: string;
  palletGrossWeightKg: number;
  availableBins: StorageBin[];
  onClose: () => void;
  onConfirmPutaway: (targetBinCode: string) => void;
}

export function PutawayGuidanceModal({
  isOpen,
  palletNumber,
  sku,
  batchNumber,
  palletGrossWeightKg,
  availableBins,
  onClose,
  onConfirmPutaway,
}: PutawayGuidanceModalProps) {
  const [scannedBinCode, setScannedBinCode] = useState("");
  const [validationError, setValidationError] = useState("");

  const recommendation = recommendPutawayBins(sku, availableBins);
  const primaryBin = recommendation.primaryBin;
  const alternatives = recommendation.alternativeBins;

  if (!isOpen) return null;

  const handleSelectBinPreset = (binCode: string) => {
    setScannedBinCode(binCode);
    setValidationError("");
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    const targetCode = scannedBinCode.trim().toUpperCase();
    if (!targetCode) {
      setValidationError("Silakan pindai atau ketik barcode lokasi bin balok rak.");
      return;
    }

    // Find bin in available bins
    const targetBin = availableBins.find((b) => b.binCode.toUpperCase() === targetCode);
    if (!targetBin) {
      setValidationError(`Lokasi '${targetCode}' tidak ditemukan dalam master tata letak gudang ini.`);
      return;
    }

    if (targetBin.occupancyStatus === "Maintenance") {
      setValidationError(`Lokasi '${targetCode}' sedang terkunci untuk pemeliharaan: ${targetBin.maintenanceReason || "Perbaikan balok"}`);
      return;
    }

    // Temperature constraint check
    const isColdProduct =
      sku.storageTemperature.includes("Chilled") || sku.storageTemperature.includes("Cold");
    if (isColdProduct && targetBin.zone !== "COLD (Chamber 18-22 C)") {
      setValidationError(`Pelanggaran Suhu: Produk dingin '${sku.name}' wajib ditempatkan di Zone COLD Chamber, bukan ${targetBin.zone}.`);
      return;
    }

    // Weight limit check
    if (palletGrossWeightKg > targetBin.maxWeightKg) {
      setValidationError(`Kapasitas Beban Terlampaui: Berat palet (${palletGrossWeightKg} kg) melebihi batas aman rak (${targetBin.maxWeightKg} kg).`);
      return;
    }

    onConfirmPutaway(targetBin.binCode);
    alert(`Konfirmasi Putaway Berhasil: Pallet #${palletNumber} resmi ditempatkan pada Bin ${targetBin.binCode}. Stok kini Available for Sale.`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col text-xs">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold text-[#A3115F] uppercase tracking-wider block">
                TUGAS PUTAWAY PALLET #{palletNumber}
              </span>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Panduan Rekomendasi Lokasi Rak Otomatis
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleConfirm} className="p-6 space-y-5 flex-1">
          {/* Pallet Summary Card */}
          <div className="p-3.5 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-1.5">
            <div className="font-bold text-sm text-[#1F1A24]">{sku.name}</div>
            <div className="flex flex-wrap items-center gap-3 text-[#6B6275] text-[11px]">
              <span>Kode: <strong className="font-mono text-[#1F1A24]">{sku.skuCode}</strong></span>
              <span>Batch: <strong className="font-mono text-[#1F1A24]">{batchNumber}</strong></span>
              <span>Bobot Palet: <strong className="font-mono text-[#15803D]">{palletGrossWeightKg} kg</strong></span>
              <span className="flex items-center gap-1 font-semibold text-[#A3115F]">
                <Thermometer className="w-3 h-3" />
                {sku.storageTemperature.split(" ")[0]}
              </span>
            </div>
          </div>

          {/* Primary Recommended Bin Box (32pt big font) */}
          <div className="p-5 rounded-2xl bg-[#FDF2F8] border-2 border-[#C2187A] text-center space-y-2">
            <span className="text-[11px] font-bold text-[#A3115F] uppercase tracking-wider block">
              REKOMENDASI BIN UTAMA (OPTIMAL)
            </span>
            <div className="text-4xl font-extrabold text-[#C2187A] font-mono tracking-widest my-1">
              {primaryBin ? primaryBin.binCode : "A-03-01-A"}
            </div>
            <p className="text-[11px] text-[#6B6275]">
              {primaryBin
                ? `${primaryBin.zone} - Level 0${primaryBin.level} (Daya Tampung ${primaryBin.maxWeightKg} kg)`
                : "Slot kosong terdekat dengan zonasi suhu sesuai"}
            </p>
          </div>

          {/* Alternatives */}
          {alternatives.length > 0 && (
            <div className="space-y-1.5">
              <span className="font-semibold text-[#6B6275] text-[11px]">
                Dua Lokasi Alternatif Terdekat (Jika Bin Utama Terhalang Fisik):
              </span>
              <div className="grid grid-cols-2 gap-2">
                {alternatives.map((alt) => (
                  <button
                    key={alt.id}
                    type="button"
                    onClick={() => handleSelectBinPreset(alt.binCode)}
                    className="p-2 rounded-xl border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] text-left transition-colors"
                  >
                    <div className="font-mono font-bold text-sm text-[#1F1A24]">{alt.binCode}</div>
                    <div className="text-[10px] text-[#6B6275]">{alt.zone.split(" ")[0]} - Lvl 0{alt.level}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Error Alert */}
          {validationError && (
            <div className="p-3 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] flex items-start gap-2 text-[#B91C1C]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="font-medium text-xs leading-relaxed">{validationError}</div>
            </div>
          )}

          {/* Step 2: Confirmation Scan */}
          <div className="space-y-2 pt-2 border-t border-[#EBE4EA]">
            <label className="block font-bold text-[#1F1A24]">
              Langkah 2: Konfirmasi Pindai Barcode Lokasi Fisik di Rak
            </label>
            <div className="relative">
              <input
                type="text"
                value={scannedBinCode}
                onChange={(e) => setScannedBinCode(e.target.value.toUpperCase())}
                placeholder="Pindai barcode balok rak atau ketik kode bin..."
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-[#EBE4EA] font-mono text-sm font-bold uppercase focus:border-[#C2187A] focus:outline-none"
              />
              <ScanBarcode className="w-5 h-5 text-[#C2187A] absolute left-3 top-3 pointer-events-none" />
            </div>
            <div className="flex gap-2">
              {primaryBin && (
                <button
                  type="button"
                  onClick={() => handleSelectBinPreset(primaryBin.binCode)}
                  className="text-[11px] font-semibold text-[#A3115F] hover:underline"
                >
                  Gunakan Rekomendasi Utama ({primaryBin.binCode})
                </button>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#EBE4EA] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275]"
            >
              Tunda Putaway
            </button>
            <button
              type="submit"
              className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Konfirmasi Penempatan Selesai</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
