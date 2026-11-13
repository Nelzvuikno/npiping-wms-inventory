"use client";

import React, { useState } from "react";
import { X, Printer, Barcode, ArrowUp, ArrowDown } from "lucide-react";
import { StorageBin } from "@/types";

interface PrintBinLabelsModalProps {
  isOpen: boolean;
  warehouseName: string;
  bins: StorageBin[];
  onClose: () => void;
}

export function PrintBinLabelsModal({
  isOpen,
  warehouseName,
  bins,
  onClose,
}: PrintBinLabelsModalProps) {
  const [selectedAisle, setSelectedAisle] = useState("all");
  const [selectedZone, setSelectedZone] = useState("all");

  if (!isOpen) return null;

  // Distinct aisles
  const aisles = Array.from(new Set(bins.map((b) => b.aisle))).sort();

  // Filtered bins to print
  const filteredBinsToPrint = bins.filter((b) => {
    const matchAisle = selectedAisle === "all" || b.aisle === selectedAisle;
    const matchZone = selectedZone === "all" || b.zone === selectedZone;
    return matchAisle && matchZone;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Cetak Barcode Label Stiker Fisik Rak (Thermal 100 x 50 mm)
              </h2>
              <p className="text-xs text-[#6B6275]">
                Label penanda balok rak gudang dengan simbologi barcode Code 128 dan panah elevasi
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

        {/* Toolbar Filter */}
        <div className="px-6 py-3 border-b border-[#EBE4EA] bg-[#FBF5F9] flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#1F1A24]">Pilih Lorong:</span>
              <select
                value={selectedAisle}
                onChange={(e) => setSelectedAisle(e.target.value)}
                className="h-8 px-2 border rounded-lg bg-white"
              >
                <option value="all">Semua Lorong</option>
                {aisles.map((a) => (
                  <option key={a} value={a}>
                    Lorong {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#1F1A24]">Zonasi:</span>
              <select
                value={selectedZone}
                onChange={(e) => setSelectedZone(e.target.value)}
                className="h-8 px-2 border rounded-lg bg-white"
              >
                <option value="all">Semua Zona</option>
                <option value="FAST (Golden Zone)">FAST (Golden Zone)</option>
                <option value="SLOW (Reserve Zone)">SLOW (Reserve Zone)</option>
                <option value="COLD (Chamber 18-22 C)">COLD (Chamber)</option>
                <option value="QUARANTINE">QUARANTINE</option>
              </select>
            </div>
          </div>

          <span className="text-[#6B6275] font-semibold tabular-nums">
            Siap cetak: <strong>{filteredBinsToPrint.length}</strong> stiker label
          </span>
        </div>

        {/* Preview of Thermal Labels Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 bg-gray-50 flex-1">
          {filteredBinsToPrint.map((bin) => {
            const isUpper = bin.level > 2;
            return (
              <div
                key={bin.id}
                className="bg-white border-2 border-black rounded-lg p-3 flex flex-col justify-between shadow-xs aspect-[2/1] text-black select-none"
              >
                {/* Top: Warehouse & Zone Header */}
                <div className="flex justify-between items-center text-[10px] font-bold border-b border-black pb-1 uppercase tracking-tight">
                  <span className="truncate max-w-[130px]">{warehouseName}</span>
                  <span className="bg-black text-white px-1.5 py-0.2 rounded text-[9px]">
                    {bin.zone.split(" ")[0]}
                  </span>
                </div>

                {/* Middle: Big Human Readable Coordinate */}
                <div className="my-auto py-1 text-center">
                  <div className="text-xl font-extrabold tracking-widest font-mono">
                    {bin.binCode}
                  </div>
                </div>

                {/* Bottom: Barcode Line & Elevation Arrow */}
                <div className="flex items-end justify-between pt-1 border-t border-black">
                  <div className="flex items-center gap-1">
                    <Barcode className="w-6 h-6 shrink-0" />
                    <span className="font-mono text-[9px] tracking-tight">{bin.binCode}</span>
                  </div>

                  <div className="flex items-center gap-1 text-[10px] font-bold">
                    <span>Lvl {bin.level}</span>
                    {isUpper ? (
                      <ArrowUp className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDown className="w-3.5 h-3.5" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#6B6275] transition-colors"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak {filteredBinsToPrint.length} Label Sekarang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
