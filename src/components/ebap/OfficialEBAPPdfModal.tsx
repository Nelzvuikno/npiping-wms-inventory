"use client";

import React from "react";
import { X, Printer, Download, CheckCircle2, QrCode, ShieldCheck } from "lucide-react";
import { DiscrepancyEBAP } from "@/types";

interface OfficialEBAPPdfModalProps {
  isOpen: boolean;
  onClose: () => void;
  ebap: DiscrepancyEBAP;
}

export function OfficialEBAPPdfModal({
  isOpen,
  onClose,
  ebap,
}: OfficialEBAPPdfModalProps) {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[92vh]">
        {/* Modal Toolbar */}
        <div className="px-6 py-3.5 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#1F1A24]">
              Pratinjau Dokumen Berita Acara Pemeriksaan Legal (PDF)
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-100 text-emerald-800 font-bold">
              {ebap.status}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak / Simpan PDF</span>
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
            <div className="flex items-start justify-between border-b-2 border-gray-900 pb-4">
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
                  {ebap.warehouseName} | ISO 9001:2015 &amp; WMS Compliance Standard
                </div>
              </div>

              <div className="text-right space-y-1">
                <div className="text-base font-bold font-mono text-[#C2187A]">
                  {ebap.bapNumber}
                </div>
                <div className="text-[11px] text-gray-600">
                  Tanggal Terbit: <strong>{ebap.issueDate}</strong>
                </div>
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-800 border border-gray-300">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>DOKUMEN HUKUM SAH</span>
                </div>
              </div>
            </div>

            {/* Document Title Banner */}
            <div className="text-center py-1 bg-gray-100 rounded-lg">
              <h2 className="text-sm font-black uppercase tracking-wider text-[#1F1A24]">
                BERITA ACARA PEMERIKSAAN KETIDAKSESUAIAN &amp; KERUSAKAN BARANG (e-BAP)
              </h2>
            </div>

            {/* Meta Info Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs border border-gray-200 rounded-xl p-4 bg-gray-50/50">
              <div className="space-y-1.5">
                <div className="flex">
                  <span className="w-36 text-gray-500">Nomor Dokumen ASN</span>
                  <span className="font-mono font-bold">: {ebap.asnNumber}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Surat Jalan Pabrik</span>
                  <span className="font-mono">: {ebap.deliveryOrderNumber}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Pabrik Pengirim</span>
                  <span className="font-semibold">: {ebap.plantOrigin}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Gudang Penerima</span>
                  <span className="font-semibold">: {ebap.warehouseName}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex">
                  <span className="w-36 text-gray-500">Perusahaan Ekspedisi</span>
                  <span className="font-semibold">: {ebap.carrierName}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">No Polisi Truk</span>
                  <span className="font-mono font-bold">: {ebap.licensePlate}</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Nama Supir / KTP</span>
                  <span>: {ebap.driverName} ({ebap.driverIdCard})</span>
                </div>
                <div className="flex">
                  <span className="w-36 text-gray-500">Nomor Segel Truk</span>
                  <span className="font-mono">: {ebap.sealNumber}</span>
                </div>
              </div>
            </div>

            {/* KPI Discrepancy Summary */}
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl">
                <div className="text-[10px] text-gray-500 uppercase font-semibold">
                  Total Selisih (Variance)
                </div>
                <div className="text-base font-bold font-mono text-[#1F1A24]">
                  {ebap.totalVariancePcs} Pcs ({ebap.varianceRatePercent}%)
                </div>
              </div>

              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl">
                <div className="text-[10px] text-rose-700 uppercase font-semibold">
                  Total Fisik Rusak (Damage)
                </div>
                <div className="text-base font-bold font-mono text-rose-700">
                  {ebap.totalDamagedPcs} Pcs ({ebap.damageRatePercent}%)
                </div>
              </div>

              <div className="p-3 bg-fuchsia-50 border border-fuchsia-200 rounded-xl">
                <div className="text-[10px] text-fuchsia-800 uppercase font-semibold">
                  Total Tuntutan Klaim (IDR)
                </div>
                <div className="text-base font-bold font-mono text-[#C2187A]">
                  Rp {ebap.totalEstimatedClaimIdr.toLocaleString("id-ID")}
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div>
              <div className="text-xs font-bold uppercase tracking-wider mb-2 text-gray-700">
                Rincian Barang Ketidaksesuaian &amp; Kerusakan
              </div>
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-gray-100 border-y border-gray-300">
                    <th className="py-2 px-3 font-semibold text-gray-700">No</th>
                    <th className="py-2 px-3 font-semibold text-gray-700">Kode &amp; Nama SKU</th>
                    <th className="py-2 px-3 font-semibold text-gray-700">Batch / EXP</th>
                    <th className="py-2 px-3 font-semibold text-gray-700">Kategori Cacat</th>
                    <th className="py-2 px-3 font-semibold text-gray-700 text-right">Karton</th>
                    <th className="py-2 px-3 font-semibold text-gray-700 text-right">Pcs</th>
                    <th className="py-2 px-3 font-semibold text-gray-700 text-right">Nilai Klaim (Rp)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {ebap.items.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="py-2.5 px-3 font-mono text-gray-500">{idx + 1}</td>
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-[#1F1A24]">{item.skuName}</div>
                        <div className="font-mono text-[10px] text-gray-500">{item.skuCode}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono text-[11px]">
                        <div>{item.batchNumber}</div>
                        <div className="text-gray-500">{item.expDate}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-rose-700">{item.issueCategory}</span>
                        {item.notes && (
                          <div className="text-[10px] text-gray-600 italic mt-0.5">{item.notes}</div>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-medium">
                        {item.damagedCarton}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold">
                        {item.totalPcs}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-[#C2187A]">
                        Rp {item.subtotalLossIdr.toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-gray-100 font-bold border-t-2 border-gray-300">
                    <td colSpan={5} className="py-2 px-3 text-right text-gray-700">
                      TOTAL ESTIMASI KLAIM KERUGIAN:
                    </td>
                    <td className="py-2 px-3 text-right font-mono">
                      {ebap.items.reduce((acc, it) => acc + it.totalPcs, 0)} Pcs
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-[#C2187A]">
                      Rp {ebap.totalEstimatedClaimIdr.toLocaleString("id-ID")}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Photo Attachments with Watermark */}
            {ebap.items.some((it) => it.photos.length > 0) && (
              <div className="space-y-2">
                <div className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Lampiran Foto Bukti Fisik Lapangan (Berstempel Air Resmi)
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {ebap.items.flatMap((it) => it.photos).slice(0, 3).map((photoUrl, pIdx) => (
                    <div key={pIdx} className="border border-gray-200 rounded-xl overflow-hidden bg-black aspect-video relative">
                      <img
                        src={photoUrl}
                        alt={`Bukti ${pIdx + 1}`}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute bottom-0 inset-x-0 bg-black/70 text-white text-[8px] font-mono p-1">
                        Watermark: {ebap.bapNumber} | {ebap.issueDate}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Legal Signatures Section (3 Parties) */}
            <div className="pt-4 border-t-2 border-gray-300">
              <div className="text-xs font-bold uppercase tracking-wider mb-3 text-gray-700 text-center">
                PENGESAHAN DOKUMEN TIGA PIHAK (AC D)
              </div>
              <div className="grid grid-cols-3 gap-4 text-center text-xs">
                {/* 1. Checker Inbound */}
                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 flex flex-col justify-between h-36">
                  <div className="font-semibold text-gray-700">Checker Inbound Gudang</div>
                  <div className="h-16 flex items-center justify-center">
                    {ebap.checkerSignature ? (
                      <img
                        src={ebap.checkerSignature}
                        alt="Tanda Tangan Checker"
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <span className="text-gray-400 italic">Belum Ditandatangani</span>
                    )}
                  </div>
                  <div>
                    <div className="font-bold underline text-[#1F1A24]">{ebap.checkerName}</div>
                    <div className="text-[10px] text-gray-500 font-mono">NIK: {ebap.checkerNik}</div>
                  </div>
                </div>

                {/* 2. Driver / Ekspedisi */}
                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 flex flex-col justify-between h-36">
                  <div className="font-semibold text-gray-700">Supir Ekspedisi 3PL</div>
                  <div className="h-16 flex items-center justify-center">
                    {ebap.driverRefused ? (
                      <div className="text-rose-600 font-bold text-[11px] leading-tight">
                        SUPIR MENOLAK TANDA TANGAN<br />
                        <span className="text-[9px] font-normal italic">Foto Saksi Tervalidasi</span>
                      </div>
                    ) : ebap.driverSignature ? (
                      <img
                        src={ebap.driverSignature}
                        alt="Tanda Tangan Supir"
                        className="max-h-12 object-contain"
                      />
                    ) : (
                      <span className="text-gray-400 italic">Belum Ditandatangani</span>
                    )}
                  </div>
                  <div>
                    <div className="font-bold underline text-[#1F1A24]">{ebap.driverName}</div>
                    <div className="text-[10px] text-gray-500 font-mono">KTP: {ebap.driverIdCard}</div>
                  </div>
                </div>

                {/* 3. Supervisor Gudang */}
                <div className="border border-gray-200 rounded-xl p-3 bg-gray-50 flex flex-col justify-between h-36">
                  <div className="font-semibold text-gray-700">Supervisor Gudang Cabang</div>
                  <div className="h-16 flex items-center justify-center">
                    {ebap.supervisorSignature ? (
                      <img
                        src={ebap.supervisorSignature}
                        alt="Tanda Tangan Supervisor"
                        className="max-h-12 object-contain"
                      />
                    ) : ebap.status === "NEED_APPROVAL" ? (
                      <span className="text-amber-600 font-bold text-[11px]">Menunggu Approval</span>
                    ) : (
                      <span className="text-gray-400 italic">Belum Disetujui</span>
                    )}
                  </div>
                  <div>
                    <div className="font-bold underline text-[#1F1A24]">
                      {ebap.supervisorName || "Budi Santoso, S.T."}
                    </div>
                    <div className="text-[10px] text-gray-500">
                      {ebap.supervisorSignedAt ? `Disetujui: ${ebap.supervisorSignedAt}` : "Supervisor Operasional"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Document Verification Footer */}
            <div className="flex items-center justify-between text-[10px] text-gray-500 border-t border-gray-200 pt-3">
              <div className="flex items-center gap-2">
                <QrCode className="w-6 h-6 text-gray-800" />
                <span>
                  Verifikasi Keaslian Dokumen: <code>npiping.id/verify/{ebap.bapNumber}</code>
                </span>
              </div>
              <div>
                Lokasi Karantina: <strong>{ebap.destinationBin}</strong> | Zero Commercial Allocation
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
