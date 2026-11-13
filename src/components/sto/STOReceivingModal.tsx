"use client";

import React, { useState } from "react";
import {
  X,
  PackageCheck,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Barcode,
  Truck,
  Ship,
  ShieldCheck,
} from "lucide-react";
import { StockTransferOrder } from "@/types";

interface STOReceivingModalProps {
  sto: StockTransferOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmComplete: (stoId: string) => void;
  onReportEBAP: (stoId: string) => void;
}

export function STOReceivingModal({
  sto,
  isOpen,
  onClose,
  onConfirmComplete,
  onReportEBAP,
}: STOReceivingModalProps) {
  if (!isOpen || !sto) return null;

  const [hasDamageOrShortage, setHasDamageOrShortage] = useState(false);
  const [damagedCartons, setDamagedCartons] = useState(0);
  const [receiverNotes, setReceiverNotes] = useState(
    "Pemeriksaan fisik segel kontainer utuh. Pallet dibongkar ke area staging inbound."
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <PackageCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#A3115F]">
                  {sto.stoNumber}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">
                  Bongkar &amp; Rekonsiliasi Inbound
                </span>
              </div>
              <h2 className="text-base font-bold text-[#1F1A24] mt-0.5">
                Penerimaan Fisik STO di {sto.destinationWarehouseName}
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {/* Manifest & Vehicle Summary */}
          <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
            <div>
              <span className="text-[#6B6275] block">Gudang Asal:</span>
              <strong className="text-[#1F1A24]">{sto.originWarehouseName}</strong>
            </div>
            <div>
              <span className="text-[#6B6275] block">Kontainer / Nopol:</span>
              <strong className="font-mono text-[#1F1A24]">{sto.containerNumber}</strong>
            </div>
            <div>
              <span className="text-[#6B6275] block">No. Segel (Seal):</span>
              <strong className="font-mono text-[#A3115F]">{sto.sealNumber}</strong>
            </div>
            <div>
              <span className="text-[#6B6275] block">Total Pallet:</span>
              <strong className="text-[#15803D]">{sto.totalPallets} Pallet (~{sto.totalCartons} Krt)</strong>
            </div>
          </div>

          {/* Line items check table */}
          <div className="space-y-2">
            <h4 className="font-bold text-[#1F1A24]">
              Verifikasi Barcode &amp; Kuantitas Muatan STO
            </h4>
            <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
              <table className="w-full text-left">
                <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-bold text-[#6B6275] uppercase">
                  <tr>
                    <th className="px-3 py-2">SKU &amp; Batch</th>
                    <th className="px-3 py-2 text-right">Manifest (Karton)</th>
                    <th className="px-3 py-2 text-right">Fisik Diterima</th>
                    <th className="px-3 py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE4EA]">
                  {sto.items.map((item) => (
                    <tr key={item.id} className="hover:bg-[#FDF2F8]/20">
                      <td className="px-3 py-2.5">
                        <div className="font-bold text-[#1F1A24]">{item.skuName}</div>
                        <div className="text-[10px] font-mono text-[#6B6275]">
                          {item.skuCode} &bull; {item.batchNumber}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-[#1F1A24]">
                        {item.cartonQty} Karton
                      </td>
                      <td className="px-3 py-2.5 text-right font-mono font-bold text-[#15803D]">
                        {hasDamageOrShortage ? item.cartonQty - damagedCartons : item.cartonQty} Karton
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D]">
                          Match 100%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Toggle discrepancy simulation */}
          <div className="p-3.5 rounded-xl border border-[#EBE4EA] bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-[#1F1A24] block">
                  Apakah Terjadi Selisih / Kerusakan Fisik Saat Perjalanan?
                </span>
                <span className="text-[11px] text-[#6B6275]">
                  Kerusakan basah rembes atau karton penyok akibat guncangan kapal maritim
                </span>
              </div>
              <input
                type="checkbox"
                checked={hasDamageOrShortage}
                onChange={(e) => {
                  setHasDamageOrShortage(e.target.checked);
                  if (e.target.checked) setDamagedCartons(3);
                  else setDamagedCartons(0);
                }}
                className="w-4 h-4 accent-[#C2187A] rounded cursor-pointer"
              />
            </div>

            {hasDamageOrShortage && (
              <div className="p-3 rounded-lg bg-[#FEE2E2] border border-[#EF4444]/40 text-[#B91C1C] text-[11px] space-y-2">
                <div className="flex items-center gap-2 font-bold">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Terdeteksi Selisih Barang Transfer Maritim</span>
                </div>
                <div className="flex items-center gap-3">
                  <span>Kuantitas Rusak / Selisih:</span>
                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={damagedCartons}
                    onChange={(e) => setDamagedCartons(Number(e.target.value))}
                    className="w-20 h-7 px-2 bg-white rounded border border-[#EF4444] font-mono font-bold text-center text-[#B91C1C]"
                  />
                  <span>Karton (akan dialihkan ke BIN-QUARANTINE-01)</span>
                </div>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block font-bold text-[#1F1A24] mb-1">
              Catatan Petugas Penerima Gudang (Checker Inbound)
            </label>
            <textarea
              value={receiverNotes}
              onChange={(e) => setReceiverNotes(e.target.value)}
              rows={2}
              className="w-full p-2.5 rounded-lg border border-[#EBE4EA] text-xs font-medium focus:outline-none focus:border-[#C2187A]"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275] transition-colors"
          >
            Tutup
          </button>

          {hasDamageOrShortage ? (
            <button
              type="button"
              onClick={() => {
                onReportEBAP(sto.id);
                onClose();
              }}
              className="px-5 h-9 rounded-lg bg-[#B91C1C] text-white hover:bg-[#991B1B] font-semibold transition-colors shadow-sm flex items-center gap-1.5"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>Terbitkan e-BAP Selisih STO &amp; Karantina</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onConfirmComplete(sto.id);
                onClose();
              }}
              className="px-5 h-9 rounded-lg bg-[#15803D] text-white hover:bg-[#166534] font-semibold transition-colors shadow-sm flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Konfirmasi Penerimaan STO Selesai (100% Sesuai)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
