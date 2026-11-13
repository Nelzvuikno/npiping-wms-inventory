"use client";

import React from "react";
import { X, Layers, MapPin, Building2, Calendar, Package } from "lucide-react";
import { InventoryBatch } from "@/types";

interface BatchSpreadModalProps {
  isOpen: boolean;
  onClose: () => void;
  batch: InventoryBatch;
}

export function BatchSpreadModal({
  isOpen,
  onClose,
  batch,
}: BatchSpreadModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#1F1A24]">
                  Persebaran Stok Batch di 38 Gudang Provinsi (AC D)
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                  {batch.batchNumber}
                </span>
              </div>
              <p className="text-xs text-[#6B6275]">
                {batch.skuName} ({batch.skuCode})
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6275] hover:bg-white hover:text-[#1F1A24] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {/* Summary Row */}
          <div className="grid grid-cols-3 gap-3 text-center p-3.5 rounded-2xl bg-[#FBF5F9] border border-[#EBE4EA]">
            <div>
              <div className="text-[10px] text-[#6B6275] uppercase">Total Nasional</div>
              <div className="text-base font-bold font-mono text-[#C2187A] mt-0.5">
                {batch.totalNationalCartons.toLocaleString("id-ID")} Karton
              </div>
              <div className="text-[10px] text-[#6B6275]">{batch.totalNationalPallets} Pallet</div>
            </div>
            <div>
              <div className="text-[10px] text-[#6B6275] uppercase">Sisa Umur Simpan (RSL)</div>
              <div className="text-base font-bold font-mono text-emerald-700 mt-0.5">
                {batch.rslPercent}%
              </div>
              <div className="text-[10px] text-[#6B6275]">Sisa {batch.remainingDays} Hari</div>
            </div>
            <div>
              <div className="text-[10px] text-[#6B6275] uppercase">Status Mutu</div>
              <div className="mt-1">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    batch.qcStatus === "RELEASED"
                      ? "bg-emerald-100 text-emerald-800"
                      : batch.qcStatus === "FROZEN"
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {batch.qcStatus}
                </span>
              </div>
            </div>
          </div>

          {/* Spread Table */}
          <div className="border border-[#EBE4EA] rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase">
                  <th className="py-2.5 px-3">Gudang Distribusi Provinsi</th>
                  <th className="py-2.5 px-3">Lokasi Bin Rak</th>
                  <th className="py-2.5 px-3 text-right">Pallet</th>
                  <th className="py-2.5 px-3 text-right">Karton</th>
                  <th className="py-2.5 px-3 text-right">Kuantitas Pcs</th>
                  <th className="py-2.5 px-3 text-center">Tgl Masuk Inbound</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4EA]">
                {batch.spread.length > 0 ? (
                  batch.spread.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50 transition-colors">
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#1F1A24] flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-[#C2187A]" />
                          <span>{item.warehouseName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-[#1F1A24]">
                        {item.binCode}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-medium">
                        {item.palletCount}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-bold text-[#C2187A]">
                        {item.cartonCount.toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-[#6B6275]">
                        {item.pcsCount.toLocaleString("id-ID")}
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-[11px] text-[#6B6275]">
                        {item.inboundDate}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-[#6B6275]">
                      Tidak ada data sebaran stok untuk batch ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FBF5F9] border-t border-[#EBE4EA] flex items-center justify-between">
          <div className="text-xs text-[#6B6275]">
            Terintegrasi real-time lintas 38 Hub Logistik Npiping.
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white border border-[#EBE4EA] text-xs font-semibold text-[#1F1A24] hover:bg-gray-50"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
