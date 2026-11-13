"use client";

import React, { useState } from "react";
import { X, Printer, Barcode, CheckCircle2, Box } from "lucide-react";
import { generateSSCC18 } from "@/lib/inboundData";

interface PrintSSCCLabelModalProps {
  isOpen: boolean;
  skuName: string;
  skuCode: string;
  batchNumber: string;
  expDate: string;
  cartonQty: number;
  pcsQty: number;
  existingSSCC?: string;
  onClose: () => void;
  onPrinted: (ssccTag: string) => void;
}

export function PrintSSCCLabelModal({
  isOpen,
  skuName,
  skuCode,
  batchNumber,
  expDate,
  cartonQty,
  pcsQty,
  existingSSCC,
  onClose,
  onPrinted,
}: PrintSSCCLabelModalProps) {
  const [sscc] = useState(() => existingSSCC || generateSSCC18());
  const [isPrinting, setIsPrinting] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    setIsPrinting(true);
    setTimeout(() => {
      setIsPrinting(false);
      onPrinted(sscc);
      alert(
        `Perintah cetak terkirim ke Zebra ZT411 (Dermaga Inbound).\nLabel SSCC Pallet: ${sscc}`
      );
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Cetak On-Demand Label Pallet Tag SSCC-18
              </h2>
              <p className="text-xs text-[#6B6275]">
                Label stiker barcode pallet GS1-128 ukuran 100 x 150 mm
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

        {/* Pallet Tag Sticker Preview */}
        <div className="p-6 bg-gray-100 flex justify-center">
          <div className="w-80 bg-white border-2 border-black rounded-lg p-4 shadow-md text-black flex flex-col justify-between space-y-3 font-sans select-none aspect-[100/150]">
            {/* Header Brand */}
            <div className="border-b-2 border-black pb-2 flex justify-between items-start">
              <div>
                <span className="font-extrabold text-sm block tracking-tight">
                  NPIPING WMS LOGISTICS
                </span>
                <span className="text-[10px] font-semibold text-gray-700">
                  STANDARD GS1 LOGISTICS PALLET LABEL
                </span>
              </div>
              <span className="border border-black px-1 text-[10px] font-bold">ISO 100x150</span>
            </div>

            {/* Product Details */}
            <div className="space-y-1 text-xs">
              <div>
                <span className="text-[10px] font-semibold text-gray-600 block">DESKRIPSI PRODUK:</span>
                <span className="font-bold text-sm block leading-tight">{skuName}</span>
                <span className="font-mono text-xs font-semibold">{skuCode}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-300">
                <div>
                  <span className="text-[9px] font-semibold text-gray-600 block">NOMOR BATCH:</span>
                  <span className="font-mono font-bold text-xs">{batchNumber}</span>
                </div>
                <div>
                  <span className="text-[9px] font-semibold text-gray-600 block">EXP DATE:</span>
                  <span className="font-mono font-bold text-xs">{expDate}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-gray-300">
                <div>
                  <span className="text-[9px] font-semibold text-gray-600 block">TOTAL KARTON:</span>
                  <span className="font-bold text-sm">{cartonQty} Karton</span>
                </div>
                <div>
                  <span className="text-[9px] font-semibold text-gray-600 block">TOTAL PCS:</span>
                  <span className="font-bold text-sm tabular-nums">{pcsQty.toLocaleString()} Pcs</span>
                </div>
              </div>
            </div>

            {/* SSCC Barcode */}
            <div className="border-t-2 border-black pt-2 text-center space-y-1">
              <span className="text-[10px] font-bold block tracking-wider">
                SSCC (SERIAL SHIPPING CONTAINER CODE)
              </span>
              <div className="py-2 flex items-center justify-center">
                <Barcode className="w-full h-14" />
              </div>
              <span className="font-mono font-bold text-xs tracking-wider block bg-gray-50 py-0.5 border border-black">
                {sscc}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#6B6275]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handlePrint}
            disabled={isPrinting}
            className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-2 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            <span>{isPrinting ? "Mencetak..." : "Cetak Label ke Zebra ZT411"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
