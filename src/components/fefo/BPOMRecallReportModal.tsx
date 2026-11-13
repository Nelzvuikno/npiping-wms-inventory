"use client";

import React from "react";
import { X, Printer, ShieldAlert, Download, QrCode, Building2 } from "lucide-react";
import { InventoryBatch } from "@/types";

interface BPOMRecallReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  batch: InventoryBatch;
}

export function BPOMRecallReportModal({
  isOpen,
  onClose,
  batch,
}: BPOMRecallReportModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const recallItems = batch.recallList || [
    {
      invoiceNumber: "INV-SBY-202611-094",
      shipmentDate: "2026-11-08",
      outletName: "Toko Grosir Barokah Rungkut",
      outletAddress: "Jl. Rungkut Menanggal No. 12, Surabaya",
      contactPhone: "081233445566",
      deliveredCartons: 40,
    },
    {
      invoiceNumber: "INV-SMG-202611-081",
      shipmentDate: "2026-11-09",
      outletName: "Toko Rejeki Terboyo",
      outletAddress: "Kawasan Industri Terboyo Blok C-4, Semarang",
      contactPhone: "081399887766",
      deliveredCartons: 60,
    },
  ];

  const totalDelivered = recallItems.reduce((sum, it) => sum + it.deliveredCartons, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[92vh]">
        {/* Toolbar */}
        <div className="px-6 py-3.5 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1F1A24]">
              Laporan Jejak Penarikan Produk Standar BPOM (Recall Traceability)
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
              AUDIT TRAIL RESMI
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Laporan BPOM (PDF)</span>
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
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50 print:p-0 print:bg-white text-xs text-[#1F1A24]">
          <div className="max-w-[210mm] mx-auto bg-white p-8 rounded-2xl shadow-sm border border-gray-200 print:shadow-none print:border-none print:p-6 space-y-6">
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
                  Departemen Pengendalian Mutu (QC) &amp; Regulatory Compliance
                </div>
                <div className="text-[10px] text-gray-500">
                  Laporan Kepatuhan Peraturan BPOM No. 22 Tahun 2021 &amp; ISO 22000
                </div>
              </div>

              <div className="text-right space-y-1">
                <div className="text-base font-bold font-mono text-[#C2187A]">
                  RECALL-BPOM-{batch.batchNumber}
                </div>
                <div className="text-[11px] text-gray-600">
                  Tanggal Cetak: <strong>{new Date().toISOString().split("T")[0]}</strong>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-900 border border-rose-300">
                  <ShieldAlert className="w-3 h-3 text-rose-700" />
                  <span>DOKUMEN PENARIKAN RESMI</span>
                </div>
              </div>
            </div>

            {/* Document Title */}
            <div className="text-center py-1.5 bg-rose-50 border border-rose-200 rounded-lg">
              <h2 className="text-sm font-black uppercase tracking-wider text-rose-900">
                MATRIKS PENELUSURAN PENARIKAN BATCH PRODUK (PRODUCT RECALL TRACEABILITY)
              </h2>
            </div>

            {/* Target Batch Information */}
            <div className="grid grid-cols-2 gap-4 border border-gray-200 rounded-xl p-4 bg-gray-50/50">
              <div className="space-y-1.5">
                <div className="flex">
                  <span className="w-36 text-gray-500">Nama Produk</span>
                  <span className="font-bold">: {batch.skuName}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Kode SKU</span>
                  <span className="font-mono">: {batch.skuCode}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Nomor Batch Target</span>
                  <span className="font-mono font-bold text-rose-700">: {batch.batchNumber}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Tgl Produksi / EXP</span>
                  <span className="font-mono">: {batch.mfgDate} / {batch.expDate}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex">
                  <span className="w-36 text-gray-500">Alasan Recall</span>
                  <span className="font-semibold text-rose-800">: {batch.freezeReason || "Pemeriksaan Mutu"}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Klasifikasi Bahaya</span>
                  <span className="font-semibold">: {batch.freezeHazardLevel || "Mayor Class 2 Recall"}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Stok di Gudang</span>
                  <span className="font-mono font-bold">: {batch.totalNationalCartons} Karton (Terkunci)</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Terlanjur Dikirim</span>
                  <span className="font-mono font-bold text-rose-700">: {totalDelivered} Karton (Wajib Ditarik)</span>
                </div>
              </div>
            </div>

            {/* Recall Recipients Table */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-2 text-gray-700">
                Daftar Outlet Toko / Ritel Penerima Barang (Daftar Penarikan)
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-100 border-y border-gray-300">
                    <th className="py-2 px-3 font-semibold text-gray-700">No</th>
                    <th className="py-2 px-3 font-semibold text-gray-700">Nomor Faktur DO</th>
                    <th className="py-2 px-3 font-semibold text-gray-700">Tgl Kirim</th>
                    <th className="py-2 px-3 font-semibold text-gray-700">Nama Toko / Outlet</th>
                    <th className="py-2 px-3 font-semibold text-gray-700">Alamat Lengkap</th>
                    <th className="py-2 px-3 font-semibold text-gray-700">Kontak Outlet</th>
                    <th className="py-2 px-3 font-semibold text-gray-700 text-right">Koli (Ktn)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recallItems.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3 font-mono text-gray-500">{idx + 1}</td>
                      <td className="py-2 px-3 font-mono font-bold">{item.invoiceNumber}</td>
                      <td className="py-2 px-3 font-mono text-gray-600">{item.shipmentDate}</td>
                      <td className="py-2 px-3 font-bold text-[#1F1A24]">{item.outletName}</td>
                      <td className="py-2 px-3 text-gray-700 max-w-xs">{item.outletAddress}</td>
                      <td className="py-2 px-3 font-mono text-gray-600">{item.contactPhone}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold text-rose-700">
                        {item.deliveredCartons} Ktn
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-100 font-bold border-t-2 border-gray-300">
                    <td colSpan={6} className="py-2 px-3 text-right text-gray-700">
                      TOTAL KUANTITAS WAJIB DITARIK DARI PASAR:
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-rose-700">
                      {totalDelivered} Karton
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Instruction Box */}
            <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-[11px] leading-relaxed text-gray-700">
              <strong>Instruksi Eksekusi Lapangan:</strong> Tim Logistik Cabang wajib menghubungi masing-masing penanggung jawab outlet di atas dalam waktu 1x24 jam untuk melakukan penahanan fisik barang dan penjemputan kembali ke gudang menggunakan armada retur khusus. Seluruh barang retur recall langsung dialokasikan ke <code>BIN-QUARANTINE-01</code>.
            </div>

            {/* Signatures */}
            <div className="pt-4 border-t-2 border-gray-300">
              <div className="grid grid-cols-2 gap-8 text-center text-xs">
                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 flex flex-col justify-between h-32">
                  <div className="font-semibold text-gray-700">Penanggung Jawab Mutu (QC Lead)</div>
                  <div className="font-bold underline text-[#1F1A24]">
                    Dr. Heni Sulistyo, M.Si.
                  </div>
                  <div className="text-[10px] text-gray-500">QC Specialist Npiping</div>
                </div>

                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 flex flex-col justify-between h-32">
                  <div className="font-semibold text-gray-700">National Supply Chain Director</div>
                  <div className="font-bold underline text-[#1F1A24]">
                    Ir. Hendra Gunawan, MBA
                  </div>
                  <div className="text-[10px] text-gray-500">Supply Chain Directorate</div>
                </div>
              </div>
            </div>

            {/* Verification Footer */}
            <div className="flex items-center justify-between text-[10px] text-gray-500 border-t border-gray-200 pt-3">
              <div className="flex items-center gap-1.5">
                <QrCode className="w-5 h-5 text-gray-800" />
                <span>Validasi Integritas BPOM: npiping.id/recall/{batch.batchNumber}</span>
              </div>
              <div>Audit Traceability Matrix Npiping WMS ISO 22000</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
