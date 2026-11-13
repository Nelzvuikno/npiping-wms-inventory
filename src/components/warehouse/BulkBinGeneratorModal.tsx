"use client";

import React, { useState, useMemo } from "react";
import { X, Layers, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { BinZoneType, StorageBin } from "@/types";

interface BulkBinGeneratorModalProps {
  isOpen: boolean;
  warehouseId: string;
  warehouseName: string;
  onClose: () => void;
  onSaveBins: (newBins: StorageBin[]) => void;
}

export function BulkBinGeneratorModal({
  isOpen,
  warehouseId,
  warehouseName,
  onClose,
  onSaveBins,
}: BulkBinGeneratorModalProps) {
  const [aisleStart, setAisleStart] = useState("A");
  const [aisleEnd, setAisleEnd] = useState("D");
  const [columnStart, setColumnStart] = useState(1);
  const [columnEnd, setColumnEnd] = useState(8);
  const [levelStart, setLevelStart] = useState(1);
  const [levelEnd, setLevelEnd] = useState(4);
  const [posA, setPosA] = useState(true);
  const [posB, setPosB] = useState(true);
  const [posC, setPosC] = useState(false);
  const [zone, setZone] = useState<BinZoneType>("FAST (Golden Zone)");
  const [maxWeightKg, setMaxWeightKg] = useState(1200);

  if (!isOpen) return null;

  // Compute aisles array
  const aisles = useMemo(() => {
    const startCode = aisleStart.toUpperCase().charCodeAt(0);
    const endCode = aisleEnd.toUpperCase().charCodeAt(0);
    if (isNaN(startCode) || isNaN(endCode) || startCode > endCode) return [];
    const list: string[] = [];
    for (let c = startCode; c <= endCode; c++) {
      list.push(String.fromCharCode(c));
    }
    return list;
  }, [aisleStart, aisleEnd]);

  const numColumns = Math.max(0, columnEnd - columnStart + 1);
  const numLevels = Math.max(0, levelEnd - levelStart + 1);
  const selectedPositions = [posA && "A", posB && "B", posC && "C"].filter(Boolean) as (
    | "A"
    | "B"
    | "C"
  )[];
  const numPositions = selectedPositions.length;

  const totalCalculatedBins = aisles.length * numColumns * numLevels * numPositions;

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (totalCalculatedBins <= 0) {
      alert("Rentang parameter tidak valid atau menghasilkan 0 lokasi.");
      return;
    }

    const generated: StorageBin[] = [];
    aisles.forEach((aisle) => {
      for (let col = columnStart; col <= columnEnd; col++) {
        for (let lvl = levelStart; lvl <= levelEnd; lvl++) {
          selectedPositions.forEach((pos) => {
            const colStr = String(col).padStart(2, "0");
            const lvlStr = String(lvl).padStart(2, "0");
            const binCode = `${aisle}-${colStr}-${lvlStr}-${pos}`;

            generated.push({
              id: `bin-${binCode.toLowerCase()}-${warehouseId}`,
              warehouseId,
              binCode,
              aisle,
              column: col,
              level: lvl,
              position: pos,
              zone,
              occupancyStatus: "Empty",
              occupancyPercent: 0,
              maxWeightKg,
              currentWeightKg: 0,
              maxPalletCapacity: 1,
              currentPallets: 0,
              dimensions: {
                lengthCm: 120,
                widthCm: 100,
                clearHeightCm: 160,
              },
            });
          });
        }
      }
    });

    onSaveBins(generated);
    alert(
      `Sukses: Sebanyak ${generated.length} lokasi bin rak baru berhasil dibuat untuk ${warehouseName}.`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Bulk Bin Generator (Pembuat Lokasi Massal)
              </h2>
              <p className="text-xs text-[#6B6275]">
                Generate koordinat empat segmen Aisle-Column-Level-Bin secara instan
              </p>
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
        <form onSubmit={handleGenerate} className="p-6 space-y-5 text-xs">
          <div className="p-3 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] font-semibold text-[#1F1A24]">
            Gudang Tujuan: <span className="text-[#A3115F] font-bold">{warehouseName}</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Aisle Range */}
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Rentang Huruf Lorong (Aisle) <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  maxLength={1}
                  value={aisleStart}
                  onChange={(e) => setAisleStart(e.target.value.toUpperCase())}
                  className="w-16 h-8 px-2 border rounded-lg text-center font-bold font-mono uppercase"
                />
                <span className="text-[#6B6275]">sampai</span>
                <input
                  type="text"
                  maxLength={1}
                  value={aisleEnd}
                  onChange={(e) => setAisleEnd(e.target.value.toUpperCase())}
                  className="w-16 h-8 px-2 border rounded-lg text-center font-bold font-mono uppercase"
                />
              </div>
            </div>

            {/* Column Range */}
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Rentang Kolom (Column 01-99) <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={columnStart}
                  onChange={(e) => setColumnStart(parseInt(e.target.value) || 1)}
                  className="w-16 h-8 px-2 border rounded-lg text-center font-bold font-mono"
                />
                <span className="text-[#6B6275]">sampai</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  value={columnEnd}
                  onChange={(e) => setColumnEnd(parseInt(e.target.value) || 1)}
                  className="w-16 h-8 px-2 border rounded-lg text-center font-bold font-mono"
                />
              </div>
            </div>

            {/* Level Range */}
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Rentang Level (Level 01-06) <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={levelStart}
                  onChange={(e) => setLevelStart(parseInt(e.target.value) || 1)}
                  className="w-16 h-8 px-2 border rounded-lg text-center font-bold font-mono"
                />
                <span className="text-[#6B6275]">sampai</span>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={levelEnd}
                  onChange={(e) => setLevelEnd(parseInt(e.target.value) || 1)}
                  className="w-16 h-8 px-2 border rounded-lg text-center font-bold font-mono"
                />
              </div>
            </div>

            {/* Positions */}
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Posisi Slot per Level (Kiri/Kanan) <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="flex items-center gap-3 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={posA}
                    onChange={(e) => setPosA(e.target.checked)}
                    className="accent-[#C2187A]"
                  />
                  <span className="font-bold">A (Kiri)</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={posB}
                    onChange={(e) => setPosB(e.target.checked)}
                    className="accent-[#C2187A]"
                  />
                  <span className="font-bold">B (Kanan)</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={posC}
                    onChange={(e) => setPosC(e.target.checked)}
                    className="accent-[#C2187A]"
                  />
                  <span className="font-bold">C (Tengah)</span>
                </label>
              </div>
            </div>

            {/* Default Zone */}
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Zonasi Default <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                value={zone}
                onChange={(e) => setZone(e.target.value as BinZoneType)}
                className="w-full h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white font-medium"
              >
                <option value="FAST (Golden Zone)">FAST (Golden Zone)</option>
                <option value="SLOW (Reserve Zone)">SLOW (Reserve Zone)</option>
                <option value="COLD (Chamber 18-22 C)">COLD (Chamber 18-22 C)</option>
                <option value="QUARANTINE">QUARANTINE</option>
                <option value="STAGING_IN">STAGING_IN</option>
                <option value="STAGING_OUT">STAGING_OUT</option>
              </select>
            </div>

            {/* Max Weight */}
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Batas Beban Maksimal (kg) <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="number"
                min={100}
                max={3000}
                value={maxWeightKg}
                onChange={(e) => setMaxWeightKg(parseInt(e.target.value) || 1200)}
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono"
              />
            </div>
          </div>

          {/* Live Preview Box */}
          <div className="p-4 rounded-xl bg-[#FDF2F8] border border-[#FCE7F3] space-y-1 text-xs">
            <span className="text-[#6B6275] font-semibold block">Pratinjau Hasil Generate:</span>
            <div className="font-bold text-[#A3115F] text-sm tabular-nums">
              {aisles.length} Lorong x {numColumns} Kolom x {numLevels} Level x {numPositions} Posisi ={" "}
              {totalCalculatedBins} Slot Bin Baru
            </div>
            <p className="text-[11px] text-[#6B6275]">
              Contoh kode koordinat yang akan dibuat:{" "}
              <code className="bg-white px-1.5 py-0.5 rounded border border-[#EBE4EA] text-[#1F1A24]">
                {aisles[0] || "A"}-01-01-A
              </code>
              ,{" "}
              <code className="bg-white px-1.5 py-0.5 rounded border border-[#EBE4EA] text-[#1F1A24]">
                {aisles[0] || "A"}-01-01-B
              </code>
              , ...
            </p>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#EBE4EA] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={totalCalculatedBins <= 0}
              className={`px-5 h-9 rounded-lg font-semibold transition-colors shadow-sm flex items-center gap-1.5 ${
                totalCalculatedBins > 0
                  ? "bg-[#C2187A] text-white hover:bg-[#A3115F]"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>Simpan Seluruh Lokasi Rak</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
