"use client";

import React from "react";
import { X, Printer, CheckCircle2, ShieldCheck, QrCode } from "lucide-react";
import { DispatchManifest } from "@/types";

interface OfficialManifestModalProps {
  isOpen: boolean;
  onClose: () => void;
  manifest: DispatchManifest;
  onProceedToGatePass?: (manifest: DispatchManifest) => void;
}

export function OfficialManifestModal({
  isOpen,
  onClose,
  manifest,
  onProceedToGatePass,
}: OfficialManifestModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[95vh]">
        {/* Modal Toolbar */}
        <div className="px-6 py-3.5 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1F1A24]">
              Pratinjau Manifes Serah Terima Pengiriman Ekspedisi (A4 Legal)
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
              {manifest.status}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Manifes (2 Rangkap)</span>
            </button>
            {onProceedToGatePass && (
              <button
                onClick={() => onProceedToGatePass(manifest)}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Buka Tiket Gate Pass Satpam</span>
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#6B6275] hover:bg-white hover:text-[#1F1A24] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document A4 Container */}
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50 print:p-0 print:bg-white">
          <div className="max-w-[210mm] mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-200 print:shadow-none print:border-none print:p-6 space-y-6 text-[#1F1A24]">
            {/* Header Letterhead */}
            <div className="flex items-start justify-between border-b-2 border-black pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#C2187A] text-white flex items-center justify-center font-bold text-xs">
                    NP
                  </div>
                  <span className="text-xl font-black tracking-tight text-[#1F1A24]">
                    Npiping Logistics & Warehouse
                  </span>
                </div>
                <div className="text-[11px] text-gray-600 mt-1">
                  Jaringan Distribusi FMCG 38 Hub Provinsi Indonesia
                </div>
                <div className="text-[10px] text-gray-500">
                  {manifest.warehouseName} | Stasiun Dermaga Muat Dispatch Outbound
                </div>
              </div>

              <div className="text-right space-y-1">
                <div className="text-base font-bold font-mono text-[#C2187A]">
                  {manifest.manifestNumber}
                </div>
                <div className="text-[11px] text-gray-600">
                  Waktu Terbit: <strong>{manifest.issuedAt || "Hari ini"}</strong>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-800 border border-gray-300">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>DOKUMEN MANIFES RESMI</span>
                </div>
              </div>
            </div>

            {/* Document Title Banner */}
            <div className="text-center py-1 bg-gray-100 rounded-lg">
              <h2 className="text-sm font-black uppercase tracking-wider text-[#1F1A24]">
                MANIFES SERAH TERIMA PENGIRIMAN EKSPEDISI (SHIPPING MANIFEST)
              </h2>
            </div>

            {/* Meta Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs border border-gray-200 rounded-xl p-4 bg-gray-50/50">
              <div className="space-y-1.5">
                <div className="flex">
                  <span className="w-36 text-gray-500">Pintu Dermaga</span>
                  <span className="font-semibold">: {manifest.dockBayName}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">No Polisi Armada</span>
                  <span className="font-mono font-bold">: {manifest.licensePlate}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Vendor Ekspedisi</span>
                  <span className="font-semibold">: {manifest.carrierName}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Rute Distribusi</span>
                  <span>: {manifest.destinationRoute}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex">
                  <span className="w-36 text-gray-500">Nama Supir / KTP</span>
                  <span>: {manifest.driverName} ({manifest.driverIdCard})</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">No Telepon Supir</span>
                  <span className="font-mono">: {manifest.driverPhone}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Koordinator Dispatch</span>
                  <span className="font-semibold">: {manifest.coordinatorName}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Nomor Gate Pass</span>
                  <span className="font-mono font-bold text-purple-700">: {manifest.gatePassNumber}</span>
                </div>
              </div>
            </div>

            {/* DO Line Items Table */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-2 text-gray-700">
                Daftar Delivery Order (DO) dalam Muatan Truk
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-100 border-y border-gray-300">
                    <th className="py-2.5 px-3 font-semibold text-gray-700">No</th>
                    <th className="py-2.5 px-3 font-semibold text-gray-700">Nomor DO</th>
                    <th className="py-2.5 px-3 font-semibold text-gray-700">Toko / Outlet Pelanggan</th>
                    <th className="py-2.5 px-3 font-semibold text-gray-700">Kota Tujuan</th>
                    <th className="py-2.5 px-3 text-right font-semibold text-gray-700">Jumlah Koli</th>
                    <th className="py-2.5 px-3 text-right font-semibold text-gray-700">Berat (kg)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {manifest.items.map((it, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-3 font-mono text-gray-500">{idx + 1}</td>
                      <td className="py-2.5 px-3 font-mono font-bold text-[#1F1A24]">
                        {it.doNumber}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#1F1A24]">
                        {it.customerName}
                      </td>
                      <td className="py-2.5 px-3 text-gray-600">{it.destinationCity}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">
                        {it.koliCount} Box
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono text-gray-600">
                        {it.weightKg.toFixed(1)} kg
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-100 font-bold border-t-2 border-gray-300">
                    <td colSpan={4} className="py-2.5 px-3 text-right text-gray-700">
                      TOTAL MUATAN ARMADA TRUK:
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#C2187A]">
                      {manifest.totalKoli} Koli
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-black">
                      {manifest.totalWeightKg.toFixed(1)} kg
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Two Signatures (AC F.2) */}
            <div className="pt-4 border-t-2 border-gray-300">
              <div className="grid grid-cols-2 gap-8 text-center text-xs">
                {/* Koordinator Dispatch */}
                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 flex flex-col justify-between h-36">
                  <div className="font-semibold text-gray-700">Koordinator Dispatch WMS</div>
                  <div className="h-14 flex items-center justify-center">
                    {manifest.coordinatorSignature ? (
                      <img
                        src={manifest.coordinatorSignature}
                        alt="Tanda Tangan Koordinator"
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <span className="text-gray-400 italic">Ditandatangani Digital</span>
                    )}
                  </div>
                  <div>
                    <div className="font-bold underline text-[#1F1A24]">
                      {manifest.coordinatorName}
                    </div>
                    <div className="text-[10px] text-gray-500">Staf Dermaga Dispatch</div>
                  </div>
                </div>

                {/* Supir Ekspedisi */}
                <div className="border border-gray-200 rounded-xl p-4 bg-gray-50 flex flex-col justify-between h-36">
                  <div className="font-semibold text-gray-700">Supir Ekspedisi Pengangkut</div>
                  <div className="h-14 flex items-center justify-center">
                    {manifest.driverSignature ? (
                      <img
                        src={manifest.driverSignature}
                        alt="Tanda Tangan Supir"
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <span className="text-gray-400 italic">Ditandatangani Digital</span>
                    )}
                  </div>
                  <div>
                    <div className="font-bold underline text-[#1F1A24]">
                      {manifest.driverName}
                    </div>
                    <div className="text-[10px] text-gray-500 font-mono">
                      No SIM/KTP: {manifest.driverIdCard}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between text-[10px] text-gray-500 border-t border-gray-200 pt-3">
              <div className="flex items-center gap-1.5">
                <QrCode className="w-5 h-5 text-gray-800" />
                <span>Verifikasi Integritas: npiping.id/verify/{manifest.manifestNumber}</span>
              </div>
              <div>Dicetak 2 Rangkap (Lembar 1: Supir Ekspedisi, Lembar 2: Arsip Gudang)</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
