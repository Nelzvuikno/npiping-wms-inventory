"use client";

import React, { useState, useMemo } from "react";
import {
  Layers,
  Sparkles,
  Printer,
  Lock,
  Unlock,
  AlertTriangle,
  Box,
  Scale,
  Calendar,
  Warehouse,
  ChevronLeft,
  X,
  Filter,
} from "lucide-react";
import { StorageBin, BinZoneType, BinOccupancyStatus } from "@/types";
import { BulkBinGeneratorModal } from "./BulkBinGeneratorModal";
import { PrintBinLabelsModal } from "./PrintBinLabelsModal";

interface WarehouseLayout2DViewProps {
  warehouseId: string;
  warehouseName: string;
  bins: StorageBin[];
  onBackToList: () => void;
  onUpdateBin: (binId: string, updates: Partial<StorageBin>) => void;
  onAddBins: (newBins: StorageBin[]) => void;
}

export function WarehouseLayout2DView({
  warehouseId,
  warehouseName,
  bins,
  onBackToList,
  onUpdateBin,
  onAddBins,
}: WarehouseLayout2DViewProps) {
  const [selectedAisle, setSelectedAisle] = useState<string>("all");
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedBinForDetail, setSelectedBinForDetail] = useState<StorageBin | null>(null);

  // Modals
  const [isBulkGeneratorOpen, setIsBulkGeneratorOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isLockModalOpen, setIsLockModalOpen] = useState(false);
  const [lockReason, setLockReason] = useState("Struktur Rak Bengkok / Rusak");

  // Distinct aisles & levels
  const distinctAisles = useMemo(
    () => Array.from(new Set(bins.map((b) => b.aisle))).sort(),
    [bins]
  );
  const distinctLevels = useMemo(
    () => Array.from(new Set(bins.map((b) => b.level))).sort((a, b) => a - b),
    [bins]
  );

  // Filtered bins
  const filteredBins = useMemo(() => {
    return bins.filter((b) => {
      const matchAisle = selectedAisle === "all" || b.aisle === selectedAisle;
      const matchLevel =
        selectedLevel === "all" || b.level.toString() === selectedLevel;
      return matchAisle && matchLevel;
    });
  }, [bins, selectedAisle, selectedLevel]);

  // Group filtered bins by Aisle for 2D sectioning
  const binsByAisle = useMemo(() => {
    const map: Record<string, StorageBin[]> = {};
    filteredBins.forEach((b) => {
      if (!map[b.aisle]) map[b.aisle] = [];
      map[b.aisle].push(b);
    });
    return map;
  }, [filteredBins]);

  const getCellColorClass = (status: BinOccupancyStatus) => {
    switch (status) {
      case "Empty":
        return "bg-gray-100 hover:bg-gray-200 border-gray-300 text-gray-700";
      case "Normal":
        return "bg-emerald-100 hover:bg-emerald-200 border-emerald-400 text-emerald-900";
      case "Nearly Full":
        return "bg-amber-100 hover:bg-amber-200 border-amber-400 text-amber-900";
      case "Full":
        return "bg-rose-100 hover:bg-rose-200 border-rose-400 text-rose-900 font-bold";
      case "Locked Opname":
        return "bg-blue-100 hover:bg-blue-200 border-blue-400 text-blue-900 stripe-blue";
      case "Maintenance":
        return "bg-stripes-yellow bg-amber-200 border-amber-500 text-amber-950 font-bold";
      default:
        return "bg-gray-100 border-gray-300";
    }
  };

  const handleApplyLock = () => {
    if (!selectedBinForDetail) return;
    onUpdateBin(selectedBinForDetail.id, {
      occupancyStatus: "Maintenance",
      maintenanceReason: lockReason,
    });
    setSelectedBinForDetail((prev) =>
      prev ? { ...prev, occupancyStatus: "Maintenance", maintenanceReason: lockReason } : null
    );
    setIsLockModalOpen(false);
    alert(`Lokasi ${selectedBinForDetail.binCode} berhasil dikunci (Maintenance).`);
  };

  const handleUnlock = () => {
    if (!selectedBinForDetail) return;
    const newStatus =
      selectedBinForDetail.currentWeightKg > 0 ? "Normal" : "Empty";
    onUpdateBin(selectedBinForDetail.id, {
      occupancyStatus: newStatus,
      maintenanceReason: undefined,
    });
    setSelectedBinForDetail((prev) =>
      prev ? { ...prev, occupancyStatus: newStatus, maintenanceReason: undefined } : null
    );
    alert(`Lokasi ${selectedBinForDetail.binCode} berhasil dibuka kembali.`);
  };

  return (
    <div className="space-y-5">
      {/* Top Header Card */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToList}
            className="p-2 rounded-xl border border-[#EBE4EA] hover:bg-gray-50 text-[#6B6275] transition-colors"
            title="Kembali ke Daftar 38 Gudang"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-[#1F1A24]">
                Denah 2D Rak Penyimpanan: {warehouseName}
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#FCE7F3] text-[#A3115F]">
                {bins.length} Total Bin Rak
              </span>
            </div>
            <p className="text-xs text-[#6B6275]">
              Pemetaan fisik lorong, koordinat Aisle-Column-Level-Bin, dan status okupansi muatan
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white hover:bg-[#FDF2F8] text-xs font-semibold text-[#1F1A24] flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-[#6B6275]" />
            <span>Cetak Label Barcode Rak</span>
          </button>

          <button
            onClick={() => setIsBulkGeneratorOpen(true)}
            className="h-9 px-3.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            <span>+ Bulk Bin Generator</span>
          </button>
        </div>
      </div>

      {/* Filter & Semantic Legend Toolbar */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Filters */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#1F1A24]">Filter Lorong:</span>
              <select
                value={selectedAisle}
                onChange={(e) => setSelectedAisle(e.target.value)}
                className="h-8 px-2 border rounded-lg bg-white"
              >
                <option value="all">Semua Lorong ({distinctAisles.length})</option>
                {distinctAisles.map((a) => (
                  <option key={a} value={a}>
                    Lorong {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-[#1F1A24]">Tingkat Level:</span>
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="h-8 px-2 border rounded-lg bg-white"
              >
                <option value="all">Semua Level</option>
                {distinctLevels.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    Level 0{lvl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Color Legend */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="font-semibold text-[#6B6275]">Legenda:</span>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-gray-100 border border-gray-300" />
              <span>Kosong</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-400" />
              <span>Normal (1-79%)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-amber-100 border border-amber-400" />
              <span>Hampir Penuh</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-rose-100 border border-rose-400" />
              <span>Penuh (100%)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-blue-100 border border-blue-400" />
              <span>Terkunci Opname</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-amber-200 border border-amber-500" />
              <span>Maintenance Lock</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2D Interactive Grid Layout Canvas */}
      <div className="space-y-6">
        {Object.keys(binsByAisle).length === 0 ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-[#EBE4EA] text-[#6B6275]">
            Tidak ada bin rak yang memenuhi filter lorong/level yang dipilih.
          </div>
        ) : (
          Object.keys(binsByAisle).map((aisle) => {
            const aisleBins = binsByAisle[aisle];
            return (
              <div
                key={aisle}
                className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card p-5 space-y-3"
              >
                {/* Aisle Banner Header */}
                <div className="flex items-center justify-between pb-2 border-b border-[#EBE4EA]">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-lg bg-[#FCE7F3] text-[#A3115F] font-bold text-xs flex items-center justify-center">
                      {aisle}
                    </span>
                    <span className="font-bold text-sm text-[#1F1A24]">
                      {aisle === "Q" ? "Area Karantina Terisolasi" : `Lorong (Aisle) ${aisle}`}
                    </span>
                  </div>
                  <span className="text-xs text-[#6B6275] font-semibold tabular-nums">
                    {aisleBins.length} Slot Bin
                  </span>
                </div>

                {/* 2D Grid Cells */}
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2.5 pt-1">
                  {aisleBins.map((bin) => {
                    const isSelected = selectedBinForDetail?.id === bin.id;
                    return (
                      <div
                        key={bin.id}
                        onClick={() => setSelectedBinForDetail(bin)}
                        className={`p-2 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between h-20 select-none ${getCellColorClass(
                          bin.occupancyStatus
                        )} ${
                          isSelected ? "ring-2 ring-[#C2187A] ring-offset-2 scale-102" : ""
                        }`}
                      >
                        <div className="flex justify-between items-center text-[10px] font-mono font-bold leading-none">
                          <span className="truncate">{bin.binCode}</span>
                          {bin.occupancyStatus === "Maintenance" && (
                            <Lock className="w-3 h-3 text-amber-700 shrink-0" />
                          )}
                        </div>

                        <div className="text-[10px] truncate leading-tight mt-1">
                          {bin.currentStock ? (
                            <span className="font-medium truncate block">
                              {bin.currentStock.skuName}
                            </span>
                          ) : (
                            <span className="text-gray-400 italic">Slot Kosong</span>
                          )}
                        </div>

                        <div className="flex justify-between items-end text-[9px] font-semibold pt-1 border-t border-black/10">
                          <span className="truncate max-w-[60px]">{bin.zone.split(" ")[0]}</span>
                          <span className="tabular-nums font-mono">{bin.occupancyPercent}%</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Selected Bin Detail Pop-over / Slide Drawer */}
      {selectedBinForDetail && (
        <div className="fixed bottom-6 right-6 z-40 w-96 bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] p-5 space-y-4 animate-in slide-in-from-bottom duration-150">
          <div className="flex items-center justify-between pb-2 border-b border-[#EBE4EA]">
            <div className="flex items-center gap-2">
              <span className="font-mono font-bold text-sm text-[#A3115F]">
                {selectedBinForDetail.binCode}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  selectedBinForDetail.occupancyStatus === "Maintenance"
                    ? "bg-[#FEF3C7] text-[#B45309]"
                    : selectedBinForDetail.occupancyStatus === "Empty"
                    ? "bg-gray-100 text-gray-700"
                    : "bg-[#DCFCE7] text-[#15803D]"
                }`}
              >
                {selectedBinForDetail.occupancyStatus}
              </span>
            </div>
            <button
              onClick={() => setSelectedBinForDetail(null)}
              className="p-1 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Maintenance Lock Alert */}
          {selectedBinForDetail.occupancyStatus === "Maintenance" && (
            <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] text-xs space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Rak Terkunci untuk Pemeliharaan</span>
              </div>
              <p className="text-[11px]">{selectedBinForDetail.maintenanceReason}</p>
            </div>
          )}

          {/* Bin Specifications */}
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#6B6275]">Zonasi Area:</span>
              <span className="font-semibold text-[#1F1A24]">{selectedBinForDetail.zone}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6275]">Kapasitas Beban:</span>
              <span className="font-mono font-semibold text-[#1F1A24]">
                {selectedBinForDetail.currentWeightKg} / {selectedBinForDetail.maxWeightKg} kg
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6275]">Daya Tampung Pallet:</span>
              <span className="font-mono font-semibold text-[#1F1A24]">
                {selectedBinForDetail.currentPallets} / {selectedBinForDetail.maxPalletCapacity} Pallet ISO
              </span>
            </div>
          </div>

          {/* Current Stock if occupied */}
          {selectedBinForDetail.currentStock ? (
            <div className="p-3 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-1 text-xs">
              <span className="text-[#6B6275] font-semibold text-[11px] block">
                Muatan Barang Saat Ini:
              </span>
              <div className="font-bold text-[#1F1A24]">
                {selectedBinForDetail.currentStock.skuName}
              </div>
              <div className="text-[11px] text-[#6B6275] font-mono">
                Batch: {selectedBinForDetail.currentStock.batchNumber}
              </div>
              <div className="text-[11px] text-[#15803D] font-bold tabular-nums">
                Jumlah: {selectedBinForDetail.currentStock.quantityPcs.toLocaleString()} Pcs
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-gray-50 text-center text-xs text-[#6B6275]">
              Slot kosong siap menerima putaway barang.
            </div>
          )}

          {/* Quick Actions */}
          <div className="pt-2 border-t border-[#EBE4EA] flex items-center gap-2">
            {selectedBinForDetail.occupancyStatus === "Maintenance" ? (
              <button
                type="button"
                onClick={handleUnlock}
                className="flex-1 h-9 rounded-lg bg-[#15803D] text-white hover:bg-[#166534] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Unlock className="w-4 h-4" />
                <span>Buka Kunci Rak</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsLockModalOpen(true)}
                className="flex-1 h-9 rounded-lg border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>Kunci Rak (Maintenance)</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Maintenance Lock Dialog Modal */}
      {isLockModalOpen && selectedBinForDetail && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] p-6 space-y-4">
            <div className="flex items-center gap-2.5 text-[#B45309]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="font-bold text-sm text-[#1F1A24]">
                Konfirmasi Kunci Pemeliharaan ({selectedBinForDetail.binCode})
              </h3>
            </div>

            <p className="text-xs text-[#6B6275] leading-relaxed">
              Saat terkunci, sistem akan memblokir slot ini dari instruksi penempatan (*putaway*) maupun pengambilan (*picking*) sampai kunci dibuka.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                Pilih Alasan Penguncian:
              </label>
              <select
                value={lockReason}
                onChange={(e) => setLockReason(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-[#EBE4EA] bg-white text-xs"
              >
                <option value="Struktur Rak Bengkok / Rusak">
                  Struktur Rak Bengkok / Rusak Terbentur
                </option>
                <option value="Lantai Retak / Lembab">Lantai Retak / Lembab</option>
                <option value="Penerangan Lorong Padam">Penerangan Lorong Padam</option>
                <option value="Investigasi Khusus">Investigasi Khusus Selisih Audit</option>
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsLockModalOpen(false)}
                className="px-4 h-9 rounded-lg border text-xs font-semibold text-[#6B6275]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleApplyLock}
                className="px-4 h-9 rounded-lg bg-[#B45309] text-white hover:bg-[#92400E] text-xs font-semibold"
              >
                Terapkan Kunci
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Generator Modal */}
      <BulkBinGeneratorModal
        isOpen={isBulkGeneratorOpen}
        warehouseId={warehouseId}
        warehouseName={warehouseName}
        onClose={() => setIsBulkGeneratorOpen(false)}
        onSaveBins={onAddBins}
      />

      {/* Print Labels Modal */}
      <PrintBinLabelsModal
        isOpen={isPrintModalOpen}
        warehouseName={warehouseName}
        bins={bins}
        onClose={() => setIsPrintModalOpen(false)}
      />
    </div>
  );
}
