"use client";

import React, { useState } from "react";
import { X, Printer, CheckCircle2, ShieldCheck, QrCode } from "lucide-react";
import { DeliveryOrder, PackingItemVerification } from "@/types";

interface DeliveryNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  deliveryOrder: DeliveryOrder;
  items: PackingItemVerification[];
  senderHubName: string;
  senderAddress: string;
  packerName: string;
  totalKoli: number;
  totalWeightKg: number;
}

export function DeliveryNoteModal({
  isOpen,
  onClose,
  deliveryOrder,
  items,
  senderHubName,
  senderAddress,
  packerName,
  totalKoli,
  totalWeightKg,
}: DeliveryNoteModalProps) {
  const [activeCopy, setActiveCopy] = useState<1 | 2 | 3>(1);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const deliveryNoteNumber = `SJ-${deliveryOrder.doNumber.replace("DO-", "")}`;
  const nowStr = `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[92vh]">
        {/* Header Toolbar */}
        <div className="px-6 py-3.5 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between print:hidden">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-[#1F1A24]">
              Pratinjau Surat Jalan Pengiriman Rangkap 3 (A4 Delivery Note)
            </span>
            <div className="flex items-center gap-1">
              {[
                { copy: 1, label: "Lembar 1 (Toko Penerima)" },
                { copy: 2, label: "Lembar 2 (Ekspedisi)" },
                { copy: 3, label: "Lembar 3 (Arsip Gudang)" },
              ].map((c) => (
                <button
                  key={c.copy}
                  onClick={() => setActiveCopy(c.copy as any)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                    activeCopy === c.copy
                      ? "bg-[#C2187A] text-white"
                      : "bg-white border border-[#EBE4EA] text-[#6B6275]"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Surat Jalan</span>
            </button>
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
                <div className="text-[11px] text-gray-600 mt-0.5">
                  Distribusi Resmi FMCG Nusantara
                </div>
                <div className="text-[10px] text-gray-500">
                  {senderHubName} | {senderAddress}
                </div>
              </div>

              <div className="text-right space-y-1">
                <div className="text-base font-bold font-mono text-[#C2187A]">
                  {deliveryNoteNumber}
                </div>
                <div className="text-[11px] text-gray-600">
                  Tanggal: <strong>{nowStr}</strong>
                </div>
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-800 border border-gray-300">
                  {activeCopy === 1
                    ? "LEMBAR 1: ASLI (TOKO PENERIMA)"
                    : activeCopy === 2
                    ? "LEMBAR 2: EKSPEDISI / KURIR PENGANGKUT"
                    : "LEMBAR 3: ARSIP OPERASIONAL GUDANG"}
                </span>
              </div>
            </div>

            {/* Document Title */}
            <div className="text-center py-1 bg-gray-100 rounded-lg">
              <h2 className="text-sm font-black uppercase tracking-wider text-[#1F1A24]">
                SURAT JALAN PENGIRIMAN BARANG (DELIVERY NOTE)
              </h2>
            </div>

            {/* Delivery Meta Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs border border-gray-200 rounded-xl p-4 bg-gray-50/50">
              <div className="space-y-1.5">
                <div className="flex">
                  <span className="w-32 text-gray-500">Nomor DO</span>
                  <span className="font-mono font-bold">: {deliveryOrder.doNumber}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-gray-500">Saluran Distribusi</span>
                  <span className="font-semibold">: {deliveryOrder.channel}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-gray-500">Gudang Asal</span>
                  <span>: {senderHubName}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-gray-500">Petugas Packer</span>
                  <span>: {packerName}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex">
                  <span className="w-32 text-gray-500">Penerima / Outlet</span>
                  <span className="font-bold">: {deliveryOrder.customerName}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-gray-500">Kota Tujuan</span>
                  <span>: {deliveryOrder.destinationCity}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-gray-500">Mitra Ekspedisi</span>
                  <span className="font-semibold">: {deliveryOrder.courier}</span>
                </div>
                <div className="flex">
                  <span className="w-32 text-gray-500">Total Koli &amp; Berat</span>
                  <span className="font-mono font-bold">
                    : {totalKoli} Box / Koli ({totalWeightKg.toFixed(2)} kg)
                  </span>
                </div>
              </div>
            </div>

            {/* Items Table */}
            <div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-100 border-y border-gray-300">
                    <th className="py-2.5 px-3 font-semibold text-gray-700">No</th>
                    <th className="py-2.5 px-3 font-semibold text-gray-700">Kode &amp; Nama SKU FMCG</th>
                    <th className="py-2.5 px-3 font-semibold text-gray-700">Nomor Batch FEFO</th>
                    <th className="py-2.5 px-3 font-semibold text-gray-700">Kedaluwarsa</th>
                    <th className="py-2.5 px-3 text-right font-semibold text-gray-700">Target</th>
                    <th className="py-2.5 px-3 text-right font-semibold text-gray-700">Koli Terverifikasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {items.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2.5 px-3 font-mono text-gray-500">{idx + 1}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#1F1A24]">{item.skuName}</div>
                        <div className="font-mono text-[10px] text-gray-500">{item.skuCode}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono font-medium">{item.batchNumber}</td>
                      <td className="py-2.5 px-3 font-mono text-gray-600">{item.expDate}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium">
                        {item.targetCartons} Ktn
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">
                        {item.verifiedCartons} Ktn (100%)
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-100 font-bold border-t-2 border-gray-300">
                    <td colSpan={4} className="py-2.5 px-3 text-right text-gray-700">
                      TOTAL MUATAN PENGIRIMAN:
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono">
                      {items.reduce((sum, it) => sum + it.targetCartons, 0)} Ktn
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono text-[#C2187A]">
                      {items.reduce((sum, it) => sum + it.verifiedCartons, 0)} Karton
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Note & Guidelines */}
            <div className="text-[10px] text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-200 leading-relaxed">
              <strong>Ketentuan Serah Terima Barang:</strong> Seluruh kardus telah disegel lakban pengaman bersegel dan berlabel resi barcode resmi. Pihak penerima wajib memeriksa keutuhan segel sebelum menandatangani bukti terima. Klaim selisih/rusak hanya dilayani maksimal 1x24 jam sejak surat jalan ditandatangani.
            </div>

            {/* Three Signature Blocks */}
            <div className="pt-4 border-t-2 border-gray-300">
              <div className="grid grid-cols-3 gap-4 text-center text-xs">
                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 flex flex-col justify-between h-32">
                  <div className="font-semibold text-gray-700">Diserahkan Oleh (Gudang)</div>
                  <div className="font-bold underline text-[#1F1A24]">{packerName}</div>
                  <div className="text-[10px] text-gray-500">Packer QC Bertugas</div>
                </div>

                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 flex flex-col justify-between h-32">
                  <div className="font-semibold text-gray-700">Dibawa Oleh (Ekspedisi)</div>
                  <div className="font-bold underline text-[#1F1A24]">
                    ........................................
                  </div>
                  <div className="text-[10px] text-gray-500 font-mono">Supir / Kurir 3PL</div>
                </div>

                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 flex flex-col justify-between h-32">
                  <div className="font-semibold text-gray-700">Diterima Oleh (Toko)</div>
                  <div className="font-bold underline text-[#1F1A24]">
                    ........................................
                  </div>
                  <div className="text-[10px] text-gray-500 font-mono">Stempel &amp; Nama Terang</div>
                </div>
              </div>
            </div>

            {/* Document Integrity Footer */}
            <div className="flex items-center justify-between text-[10px] text-gray-500 border-t border-gray-200 pt-3">
              <div className="flex items-center gap-1.5">
                <QrCode className="w-5 h-5 text-gray-800" />
                <span>Validasi Integritas: npiping.id/verify/{deliveryNoteNumber}</span>
              </div>
              <div>Dicetak otomatis oleh Npiping WMS Station QC Console</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
