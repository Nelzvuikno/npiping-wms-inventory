"use client";

import React, { useState } from "react";
import {
  X,
  Smartphone,
  Barcode,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  EyeOff,
} from "lucide-react";
import { StockOpnameSession, BlindCountItem } from "@/types";

interface BlindCountScannerModalProps {
  session: StockOpnameSession | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveCount: (sessionId: string, itemId: string, physicalCartons: number, physicalPcs: number) => void;
}

export function BlindCountScannerModal({
  session,
  isOpen,
  onClose,
  onSaveCount,
}: BlindCountScannerModalProps) {
  if (!isOpen || !session) return null;

  // Find the first uncounted or current item
  const uncountedIndex = session.items.findIndex((i) => i.count1Cartons === undefined);
  const activeItemIndex = uncountedIndex !== -1 ? uncountedIndex : 0;
  const currentItem = session.items[activeItemIndex];

  const [inputCartons, setInputCartons] = useState<string>("");
  const [inputPcs, setInputPcs] = useState<string>("0");
  const [isSuccessFeedback, setIsSuccessFeedback] = useState(false);

  if (!currentItem) return null;

  const handleKeypadPress = (val: string) => {
    if (val === "CLEAR") {
      setInputCartons("");
    } else if (val === "BACKSPACE") {
      setInputCartons((prev) => prev.slice(0, -1));
    } else {
      setInputCartons((prev) => prev + val);
    }
  };

  const handleSaveAndNext = () => {
    const cartons = Number(inputCartons) || 0;
    const extraPcs = Number(inputPcs) || 0;
    const pcsPerCarton = currentItem.systemStockCartons > 0
      ? currentItem.systemStockPcs / currentItem.systemStockCartons
      : 40;
    const totalPhysicalPcs = cartons * pcsPerCarton + extraPcs;

    setIsSuccessFeedback(true);
    setTimeout(() => {
      setIsSuccessFeedback(false);
      onSaveCount(session.id, currentItem.id, cartons, totalPhysicalPcs);
      setInputCartons("");
      setInputPcs("0");
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      {/* Handheld Device Chassis Frame */}
      <div className="w-full max-w-md bg-[#1F1A24] rounded-3xl shadow-2xl border-4 border-gray-700 overflow-hidden flex flex-col text-white">
        {/* Handheld Status Bar */}
        <div className="bg-[#140F18] px-4 py-2 border-b border-gray-800 flex items-center justify-between text-[11px] font-mono text-gray-400">
          <div className="flex items-center gap-1.5 text-[#C2187A] font-bold">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Npiping FLOOR SCANNER</span>
          </div>
          <div className="flex items-center gap-2">
            <span>WIFI: 5GHz-GUDANG</span>
            <span>BAT: 94%</span>
            <button
              onClick={onClose}
              className="p-0.5 rounded text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Blind Count Notice Badge */}
        <div className="bg-[#A3115F] px-4 py-1.5 flex items-center justify-between text-[10px] font-bold">
          <span className="flex items-center gap-1.5">
            <EyeOff className="w-3.5 h-3.5" />
            <span>BLIND COUNT MODE AKTIF (ANGKA SISTEM DISEMBUNYIKAN)</span>
          </span>
          <span className="font-mono">
            Bin {activeItemIndex + 1}/{session.items.length}
          </span>
        </div>

        {/* Scanner Target Content */}
        <div className="p-5 space-y-4 flex-1">
          {/* Target Bin Coordinate (28pt Magenta Font) */}
          <div className="p-4 rounded-2xl bg-[#2A2232] border border-[#A3115F]/40 text-center space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
              Koordinat Bin Rak Target
            </span>
            <div className="text-3xl font-mono font-extrabold text-[#F472B6] tracking-widest">
              {currentItem.binCode}
            </div>
            <div className="text-[11px] text-gray-400">
              {session.warehouseName} ({session.zone})
            </div>
          </div>

          {/* Product & Batch Info */}
          <div className="p-3.5 rounded-xl bg-gray-900/80 border border-gray-800 space-y-1">
            <div className="text-[10px] font-mono text-[#C2187A] font-bold">
              {currentItem.skuCode}
            </div>
            <h3 className="text-sm font-bold text-white">
              {currentItem.skuName}
            </h3>
            <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1 border-t border-gray-800">
              <span>Nomor Batch:</span>
              <span className="font-mono font-bold text-yellow-400">
                {currentItem.batchNumber}
              </span>
            </div>
          </div>

          {/* Input Quantity (Keypad Driven) */}
          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-gray-300 uppercase">
              Hasil Hitung Fisik Nyata di Rak:
            </label>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-2.5 rounded-xl bg-black/60 border-2 border-[#C2187A] text-center">
                <span className="text-[9px] text-gray-400 block font-bold">KARTON UTUH</span>
                <span className="text-2xl font-mono font-bold text-white">
                  {inputCartons || "0"}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-gray-700 text-center">
                <span className="text-[9px] text-gray-400 block font-bold">PCS EKSTRA</span>
                <input
                  type="number"
                  min="0"
                  value={inputPcs}
                  onChange={(e) => setInputPcs(e.target.value)}
                  className="w-full bg-transparent text-center font-mono font-bold text-lg text-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Touch Number Pad for Warehouse Gloves */}
          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "CLEAR", "0", "BACKSPACE"].map(
              (btn) => (
                <button
                  key={btn}
                  type="button"
                  onClick={() => handleKeypadPress(btn)}
                  className="h-10 rounded-xl bg-gray-800 hover:bg-gray-700 active:bg-[#C2187A] font-mono font-bold text-sm transition-colors flex items-center justify-center text-gray-200"
                >
                  {btn === "BACKSPACE" ? "\u232B" : btn}
                </button>
              )
            )}
          </div>
        </div>

        {/* Footer Confirmation Button */}
        <div className="p-4 bg-[#140F18] border-t border-gray-800 flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3 h-11 rounded-xl bg-gray-800 hover:bg-gray-700 text-xs font-semibold text-gray-300 transition-colors"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={handleSaveAndNext}
            disabled={!inputCartons}
            className="flex-1 h-11 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] active:scale-98 font-bold text-xs text-white transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-40"
          >
            {isSuccessFeedback ? (
              <CheckCircle2 className="w-5 h-5 text-white animate-bounce" />
            ) : (
              <>
                <span>Simpan &amp; Lanjut ke Bin Berikutnya</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
