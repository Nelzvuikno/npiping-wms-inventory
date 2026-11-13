"use client";

import React, { useState } from "react";
import { X, Printer, RotateCcw, Check, Sparkles, Truck, QrCode, Barcode } from "lucide-react";
import { ShippingLabelData } from "@/types";

interface ThermalShippingLabelModalProps {
  isOpen: boolean;
  onClose: () => void;
  labelData: ShippingLabelData;
  onReprint?: (reason: string) => void;
}

export function ThermalShippingLabelModal({
  isOpen,
  onClose,
  labelData,
  onReprint,
}: ThermalShippingLabelModalProps) {
  const [isReprintMode, setIsReprintMode] = useState(false);
  const [reprintReason, setReprintReason] = useState("Kertas Macet (Paper Jam)");

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleConfirmReprint = () => {
    if (onReprint) {
      onReprint(reprintReason);
    }
    setIsReprintMode(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[95vh]">
        {/* Header Toolbar */}
        <div className="px-6 py-3.5 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1F1A24]">
              Pratinjau Label Resi Termal Ekspedisi (100 x 150 mm)
            </span>
            {labelData.isReprint && (
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                SALINAN / REPRINT
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Thermal</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6B6275] hover:bg-white hover:text-[#1F1A24] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scroll Body */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-100 flex flex-col items-center">
          {/* Thermal Label 100 x 150 mm (Simulated Sticker) */}
          <div className="w-[380px] min-h-[540px] bg-white border-2 border-dashed border-gray-400 p-5 rounded-2xl shadow-md text-[#1F1A24] text-xs flex flex-col justify-between space-y-3 font-sans print:border-none print:shadow-none print:w-full">
            {/* Top Barcode Header */}
            <div className="border-b-2 border-black pb-2 space-y-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 font-black text-sm">
                  <div className="w-6 h-6 rounded bg-black text-white flex items-center justify-center text-xs font-bold">
                    NP
                  </div>
                  <span>{labelData.courier.toUpperCase()}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold border border-black px-1.5 py-0.5 rounded">
                    STANDARD TRUCKING
                  </span>
                </div>
              </div>

              {/* Waybill Barcode Line */}
              <div className="pt-2 text-center space-y-0.5">
                <div className="font-mono text-[9px] tracking-widest bg-gray-100 py-2 border border-gray-300 font-bold flex items-center justify-center gap-2">
                  <Barcode className="w-8 h-8 text-black" />
                  <span className="text-sm font-black tracking-widest">{labelData.waybillNumber}</span>
                </div>
                <div className="text-[9px] font-mono text-gray-600">
                  NO RESI: {labelData.waybillNumber}
                </div>
              </div>
            </div>

            {/* Sender & Receiver Blocks */}
            <div className="grid grid-cols-2 gap-2 border-b-2 border-black pb-2 text-[10px]">
              {/* Sender */}
              <div className="pr-1 border-r border-gray-300 space-y-0.5">
                <div className="font-bold text-gray-500 uppercase">PENGIRIM:</div>
                <div className="font-bold text-[11px] leading-tight">{labelData.senderHubName}</div>
                <div className="text-gray-600 leading-tight">{labelData.senderAddress}</div>
                <div className="text-gray-600 font-mono">Telp: {labelData.senderPhone}</div>
              </div>

              {/* Receiver */}
              <div className="pl-1 space-y-0.5">
                <div className="font-bold text-gray-500 uppercase">PENERIMA:</div>
                <div className="font-black text-[11px] leading-tight text-black">
                  {labelData.recipientName}
                </div>
                <div className="text-gray-700 leading-tight font-medium">
                  {labelData.recipientAddress}
                </div>
                <div className="font-bold text-black">{labelData.recipientCity}</div>
                <div className="text-gray-700 font-mono">Telp: {labelData.recipientPhone}</div>
              </div>
            </div>

            {/* Shipment Metadata & Koli Info */}
            <div className="grid grid-cols-2 gap-2 border-b-2 border-black pb-2 text-xs">
              <div className="space-y-1">
                <div>
                  <span className="text-[9px] text-gray-500 block">NOMOR DO:</span>
                  <span className="font-mono font-bold">{labelData.doNumber}</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500 block">NOMOR SURAT JALAN:</span>
                  <span className="font-mono">{labelData.deliveryNoteNumber}</span>
                </div>
              </div>

              <div className="text-right space-y-1">
                <div>
                  <span className="text-[9px] text-gray-500 block">NOMOR KOLI / BOX:</span>
                  <span className="text-lg font-black font-mono bg-black text-white px-2 py-0.5 rounded">
                    Koli {labelData.koliNumber} / {labelData.totalKoli}
                  </span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500 block">BERAT TERTIMBANG:</span>
                  <span className="font-mono font-black text-sm text-black">
                    {labelData.actualWeightKg.toFixed(2)} kg
                  </span>
                </div>
              </div>
            </div>

            {/* Overridden Badge if applicable */}
            {labelData.isOverridden && (
              <div className="p-1.5 rounded bg-amber-50 border border-amber-300 text-[9px] text-amber-900 leading-tight">
                <strong>OVERRIDE SUPERVISOR:</strong> {labelData.overrideSupervisor} (
                {labelData.overrideReason})
              </div>
            )}

            {/* Reprint Warning Badge if applicable */}
            {labelData.isReprint && (
              <div className="p-1.5 rounded bg-gray-100 border border-gray-400 text-center font-bold text-[10px] text-gray-800">
                [SALINAN / REPRINT: {labelData.reprintReason}]
              </div>
            )}

            {/* Bottom Thermal Footer */}
            <div className="pt-1 flex items-center justify-between text-[9px] text-gray-500 border-t border-gray-300">
              <div className="flex items-center gap-1">
                <QrCode className="w-5 h-5 text-black" />
                <span>Npiping WMS Verified</span>
              </div>
              <div className="font-mono">
                {labelData.printedAt}
              </div>
            </div>
          </div>

          {/* Reprint Controls */}
          {onReprint && (
            <div className="w-[380px] mt-4 print:hidden">
              {!isReprintMode ? (
                <button
                  type="button"
                  onClick={() => setIsReprintMode(true)}
                  className="w-full py-2 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-[#6B6275] flex items-center justify-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Cetak Ulang Label Terakhir (Reprint)</span>
                </button>
              ) : (
                <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs space-y-3 text-xs">
                  <div className="font-bold text-[#1F1A24]">
                    Alasan Cetak Ulang Label (AC E.3)
                  </div>
                  <select
                    value={reprintReason}
                    onChange={(e) => setReprintReason(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white text-xs"
                  >
                    <option value="Kertas Macet (Paper Jam)">Kertas Macet (Paper Jam)</option>
                    <option value="Pita Ribbon Pudar">Pita Ribbon Pudar</option>
                    <option value="Label Sobek / Cacat Fisik">Label Sobek / Cacat Fisik</option>
                  </select>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsReprintMode(false)}
                      className="px-3 py-1.5 rounded-lg border border-[#EBE4EA] text-xs text-[#6B6275]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmReprint}
                      className="px-4 py-1.5 rounded-lg bg-[#C2187A] text-white text-xs font-semibold hover:bg-[#A3115F]"
                    >
                      Konfirmasi Reprint
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
