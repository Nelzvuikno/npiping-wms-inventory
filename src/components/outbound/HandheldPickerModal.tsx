"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Smartphone,
  Barcode,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  Layers,
  MapPin,
  Clock,
  Sparkles,
  ShieldAlert,
  Boxes,
} from "lucide-react";
import { OutboundWave, PickTaskItem } from "@/types";
import { ShortPickModal } from "./ShortPickModal";

interface HandheldPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  wave: OutboundWave;
  onUpdateWave: (updatedWave: OutboundWave) => void;
}

export function HandheldPickerModal({
  isOpen,
  onClose,
  wave,
  onUpdateWave,
}: HandheldPickerModalProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(wave.currentStepIndex || 0);
  const [activeItems, setActiveItems] = useState<PickTaskItem[]>(wave.items);

  // Scan simulation states
  const [binScanInput, setBinScanInput] = useState("");
  const [skuScanInput, setSkuScanInput] = useState("");
  const [scanFeedback, setScanFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modals & QC handover
  const [isShortPickOpen, setIsShortPickOpen] = useState(false);
  const [qcStationScanInput, setQcStationScanInput] = useState("");
  const [isHandoverComplete, setIsHandoverComplete] = useState(
    wave.status === "READY_FOR_QC_PACKING" || wave.status === "COMPLETED"
  );

  // Live timer
  const [elapsedSeconds, setElapsedSeconds] = useState(wave.elapsedSeconds || 120);

  useEffect(() => {
    if (isHandoverComplete) return;
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [isHandoverComplete]);

  if (!isOpen) return null;

  const currentItem = activeItems[currentStepIndex] || activeItems[activeItems.length - 1];
  const isAllPicked = activeItems.every((it) => it.status === "PICKED" || it.status === "SHORT_PICK");

  const totalCartonsPicked = activeItems.reduce((acc, it) => acc + it.pickedCartons, 0);
  const progressPercent = Math.round((totalCartonsPicked / wave.totalCartons) * 100);

  const formatTimer = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // Step 1: Scan Bin Barcode
  const handleScanBin = (codeToTest?: string) => {
    const code = (codeToTest || binScanInput).trim().toUpperCase();
    if (!code) return;

    if (code === currentItem.binCode.toUpperCase()) {
      setScanFeedback({
        type: "success",
        message: `Lokasi Rak Cocok: ${code}. Silakan lanjut memindai barcode karton produk.`,
      });
      setActiveItems((prev) =>
        prev.map((it, idx) =>
          idx === currentStepIndex ? { ...it, isBinScanned: true, status: "IN_PROGRESS" } : it
        )
      );
      setBinScanInput("");
    } else {
      setScanFeedback({
        type: "error",
        message: `Lokasi Rak Salah! Anda berada di depan lokasi yang berbeda. Target: ${currentItem.binCode}`,
      });
    }
  };

  // Step 2: Scan SKU & Batch Barcode (FEFO enforcement)
  const handleScanSku = (codeToTest?: string) => {
    if (!currentItem.isBinScanned) {
      setScanFeedback({
        type: "error",
        message: "Wajib memindai barcode lokasi rak terlebih dahulu sebelum memindai produk!",
      });
      return;
    }

    const code = (codeToTest || skuScanInput).trim().toUpperCase();
    if (!code) return;

    // FEFO Violation test simulation
    if (code === "FEFO_VIOLATION" || code === "BN20279999X") {
      setScanFeedback({
        type: "error",
        message: `Pelanggaran FEFO: Dilarang mengambil batch ini. Batch teralokasi (${currentItem.batchNumber}) wajib diambil terlebih dahulu!`,
      });
      return;
    }

    // Success scan
    setScanFeedback({
      type: "success",
      message: `Barcode Cocok: ${currentItem.skuName} (Batch ${currentItem.batchNumber}). Validasi FEFO Lolos!`,
    });

    setActiveItems((prev) =>
      prev.map((it, idx) =>
        idx === currentStepIndex
          ? {
              ...it,
              isSkuScanned: true,
              pickedCartons: it.targetCartons,
              status: "PICKED",
            }
          : it
      )
    );
    setSkuScanInput("");
  };

  // Move to Next Item Step
  const handleNextStep = () => {
    if (currentStepIndex < activeItems.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      setScanFeedback(null);
    }
  };

  // Handle Short Pick
  const handleConfirmShortPick = (actualCartons: number, reason: string) => {
    setActiveItems((prev) =>
      prev.map((it, idx) =>
        idx === currentStepIndex
          ? {
              ...it,
              pickedCartons: actualCartons,
              reportedShortage: it.targetCartons - actualCartons,
              shortPickReason: reason,
              status: "SHORT_PICK",
              isBinScanned: true,
              isSkuScanned: true,
            }
          : it
      )
    );

    setScanFeedback({
      type: "success",
      message: `Pengambilan parsial ${actualCartons} karton dicatat. Bin rak ${currentItem.binCode} ditandai DISCREPANCY_FLAG.`,
    });
  };

  // Final QC Station Handover Scan
  const handleScanQcStation = (codeToTest?: string) => {
    const code = (codeToTest || qcStationScanInput).trim().toUpperCase();
    if (code === "STATION-QC-01" || code === "STATION-QC-02") {
      setIsHandoverComplete(true);
      const updatedWave: OutboundWave = {
        ...wave,
        items: activeItems,
        status: "READY_FOR_QC_PACKING",
        currentStepIndex: activeItems.length,
        elapsedSeconds,
        completedAt: `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`,
        handoverStationId: code,
      };
      onUpdateWave(updatedWave);
    } else {
      setScanFeedback({
        type: "error",
        message: "Barcode Meja QC tidak valid! Arahkan ke STATION-QC-01.",
      });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-[440px] bg-white rounded-3xl shadow-2xl border-4 border-gray-800 overflow-hidden flex flex-col min-h-[640px] max-h-[95vh]">
        {/* Handheld Device Header */}
        <div className="bg-[#1F1A24] text-white p-4 border-b border-gray-700">
          <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
            <span className="flex items-center gap-1.5 font-bold text-[#F9A8D4]">
              <Smartphone className="w-4 h-4" />
              Terminal Scanner Lantai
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
              <div className="text-xs text-gray-400">Nomor Wave Aktif:</div>
              <div className="text-sm font-bold font-mono text-white">
                {wave.waveNumber}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-gray-400">Durasi Petik</div>
              <div className="text-sm font-bold font-mono text-emerald-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(elapsedSeconds)}</span>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3 space-y-1">
            <div className="flex items-center justify-between text-[11px] text-gray-300">
              <span>
                Langkah <strong>{currentStepIndex + 1}</strong> dari{" "}
                <strong>{activeItems.length}</strong> Titik Petik
              </span>
              <span className="font-mono font-bold text-[#F9A8D4]">
                {totalCartonsPicked}/{wave.totalCartons} Karton ({progressPercent}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-gray-700 overflow-hidden">
              <div
                className="h-full bg-[#C2187A] transition-all"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Handheld Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 flex flex-col justify-between">
          {!isAllPicked ? (
            <div className="space-y-3.5">
              {/* Feedback Alert */}
              {scanFeedback && (
                <div
                  className={`p-3 rounded-2xl border text-xs font-semibold flex items-center gap-2 animate-fadeIn ${
                    scanFeedback.type === "success"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                      : "bg-rose-50 border-rose-200 text-rose-800"
                  }`}
                >
                  {scanFeedback.type === "success" ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  )}
                  <span>{scanFeedback.message}</span>
                </div>
              )}

              {/* Target Bin Card (AC D.1 - 28pt bold magenta) */}
              <div className="p-4 rounded-2xl bg-[#FDF2F8] border-2 border-[#FCE7F3] shadow-xs text-center space-y-1">
                <div className="text-[10px] font-bold text-[#A3115F] uppercase tracking-wider flex items-center justify-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Titik Lokasi Target S-Shape (Tahap 1)</span>
                </div>
                <div className="text-[28pt] font-black font-mono tracking-tight text-[#C2187A] leading-tight">
                  {currentItem.binCode}
                </div>
                <div className="text-xs font-semibold text-[#1F1A24]">
                  Lorong {currentItem.aisle}, Kolom {String(currentItem.column).padStart(2, "0")}, Rak Level {currentItem.level}, Posisi {currentItem.position}
                </div>
              </div>

              {/* Step 1: Scan Bin Barcode */}
              {!currentItem.isBinScanned ? (
                <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#1F1A24] flex items-center gap-1.5">
                      <Barcode className="w-4 h-4 text-[#C2187A]" />
                      <span>Pindai Barcode Stiker Rak</span>
                    </label>
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                      Wajib Scan Rak
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Scan atau ketik kode rak..."
                      value={binScanInput}
                      onChange={(e) => setBinScanInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleScanBin()}
                      className="flex-1 h-10 px-3 rounded-xl border border-[#EBE4EA] font-mono text-xs focus:border-[#C2187A] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleScanBin()}
                      className="px-4 h-10 rounded-xl bg-[#C2187A] text-white text-xs font-semibold hover:bg-[#A3115F]"
                    >
                      Pindai
                    </button>
                  </div>

                  {/* Simulator Shortcut */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleScanBin(currentItem.binCode)}
                      className="w-full py-2 rounded-xl bg-gray-100 hover:bg-[#FDF2F8] text-[11px] font-semibold text-[#1F1A24] hover:text-[#C2187A] border border-gray-200"
                    >
                      + Simulasi Scan Rak ({currentItem.binCode})
                    </button>
                  </div>
                </div>
              ) : (
                /* Step 2: Scan Product SKU & Batch */
                <div className="p-4 rounded-2xl bg-white border-2 border-emerald-500 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-2">
                    <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Rak {currentItem.binCode} Terverifikasi
                    </span>
                    <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                      Tahap 2: Ambil Produk
                    </span>
                  </div>

                  {/* Product Details */}
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-[#1F1A24]">
                      {currentItem.skuName}
                    </div>
                    <div className="text-[11px] font-mono text-[#6B6275] flex items-center justify-between">
                      <span>{currentItem.skuCode}</span>
                      <span>EXP: {currentItem.expDate}</span>
                    </div>
                    <div className="text-xs font-mono font-bold text-purple-700">
                      Wajib Batch FEFO: {currentItem.batchNumber}
                    </div>
                  </div>

                  {/* Target Cartons Display */}
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-center">
                    <div className="text-[10px] font-bold text-amber-800 uppercase">
                      Target Ambil ke Troli:
                    </div>
                    <div className="text-2xl font-black font-mono text-amber-900">
                      {currentItem.targetCartons} KARTON
                    </div>
                    <div className="text-[10px] text-amber-700">
                      (Setara {currentItem.targetPcs} Pcs)
                    </div>
                  </div>

                  {/* Scanner Input for SKU */}
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Scan barcode karton produk..."
                        value={skuScanInput}
                        onChange={(e) => setSkuScanInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleScanSku()}
                        className="flex-1 h-10 px-3 rounded-xl border border-[#EBE4EA] font-mono text-xs focus:border-[#C2187A] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleScanSku()}
                        className="px-4 h-10 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700"
                      >
                        Pindai
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px]">
                      <button
                        type="button"
                        onClick={() => handleScanSku(currentItem.skuCode)}
                        className="p-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200"
                      >
                        + Scan Valid (FEFO Lolos)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleScanSku("FEFO_VIOLATION")}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold border border-rose-200"
                      >
                        ! Tes Tolak FEFO
                      </button>
                    </div>
                  </div>

                  {/* Short Pick Button */}
                  <button
                    type="button"
                    onClick={() => setIsShortPickOpen(true)}
                    className="w-full py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Lapor Stok Kurang / Rusak di Rak</span>
                  </button>
                </div>
              )}
            </div>
          ) : !isHandoverComplete ? (
            /* All Items Picked: QC Handover Stage */
            <div className="p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-card text-center space-y-4 my-auto">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center font-bold">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1F1A24]">
                  Picking Wave Selesai (100% Item Terambil)
                </h3>
                <p className="text-xs text-[#6B6275] mt-1">
                  Seluruh <strong>{wave.totalCartons} karton</strong> berhasil diambil sesuai rute lorong S-Shape dalam durasi <strong>{formatTimer(elapsedSeconds)}</strong>.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#FDF2F8] border border-[#FCE7F3] text-left space-y-2">
                <div className="text-xs font-bold text-[#A3115F] flex items-center gap-1.5">
                  <ArrowRight className="w-4 h-4" />
                  <span>Instruksi Penyerahan Resmi (AC G):</span>
                </div>
                <p className="text-xs text-[#1F1A24]">
                  Dorong troli muatan ke <strong>Meja Stasiun Packing QC 01</strong>, lalu pindai barcode stiker meja untuk serah terima muatan.
                </p>
              </div>

              {/* Scan QC Station */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#1F1A24] text-left">
                  Pindai Barcode Meja Packing QC *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Scan STATION-QC-01..."
                    value={qcStationScanInput}
                    onChange={(e) => setQcStationScanInput(e.target.value)}
                    className="flex-1 h-11 px-3 rounded-xl border border-[#EBE4EA] font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleScanQcStation()}
                    className="px-4 h-11 rounded-xl bg-[#C2187A] text-white text-xs font-semibold"
                  >
                    Serah Terima
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleScanQcStation("STATION-QC-01")}
                  className="w-full py-2 rounded-xl bg-gray-100 hover:bg-[#FDF2F8] text-[11px] font-semibold text-[#1F1A24] hover:text-[#C2187A] border border-gray-200"
                >
                  + Simulasi Scan Meja STATION-QC-01
                </button>
              </div>
            </div>
          ) : (
            /* Completed Banner */
            <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 text-center space-y-3 my-auto">
              <div className="w-12 h-12 rounded-full bg-emerald-200 text-emerald-800 mx-auto flex items-center justify-center font-bold">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-emerald-900">
                Serah Terima ke Meja Packing QC Berhasil!
              </h3>
              <p className="text-xs text-emerald-700">
                Tugas wave selesai dan status diperbarui menjadi{" "}
                <code>READY_FOR_QC_PACKING</code>.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 transition-colors"
              >
                Kembali ke Konsol Outbound
              </button>
            </div>
          )}

          {/* Bottom Step Progression Controls */}
          {!isAllPicked && (
            <div className="pt-3 border-t border-[#EBE4EA] flex items-center gap-2">
              <button
                type="button"
                disabled={currentStepIndex === 0}
                onClick={() => setCurrentStepIndex((prev) => Math.max(0, prev - 1))}
                className="h-12 px-3 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#6B6275] disabled:opacity-40"
              >
                Sebelumnya
              </button>

              <button
                type="button"
                disabled={currentItem.status === "PENDING"}
                onClick={handleNextStep}
                className="flex-1 h-12 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50"
              >
                <span>Konfirmasi Ambil &amp; Lanjut</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Short Pick Modal */}
      {isShortPickOpen && (
        <ShortPickModal
          isOpen={isShortPickOpen}
          onClose={() => setIsShortPickOpen(false)}
          taskItem={currentItem}
          onConfirmShortPick={handleConfirmShortPick}
        />
      )}
    </div>
  );
}
