"use client";

import React, { useState } from "react";
import {
  X,
  Layers,
  History,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle2,
  Barcode,
  Calendar,
  Building2,
  FileSpreadsheet,
  ArrowRight,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownLeft,
} from "lucide-react";
import { MultiBinStockItem, StockAuditTrailLog } from "@/types";
import { INITIAL_AUDIT_LOGS } from "@/lib/multiBinData";

interface SKUMultiBinDetailModalProps {
  stockItem: MultiBinStockItem | null;
  isOpen: boolean;
  onClose: () => void;
  warehouseName?: string;
  onUpdateHoldStatus?: (skuId: string, binCode: string, isHold: boolean, reason: string) => void;
}

export function SKUMultiBinDetailModal({
  stockItem,
  isOpen,
  onClose,
  warehouseName = "DC Hub Surabaya Rungkut",
  onUpdateHoldStatus,
}: SKUMultiBinDetailModalProps) {
  if (!isOpen || !stockItem) return null;

  const [activeTab, setActiveTab] = useState<"bins" | "audit">("bins");
  const [auditLogs, setAuditLogs] = useState<StockAuditTrailLog[]>(
    INITIAL_AUDIT_LOGS.filter((l) => l.skuCode === stockItem.skuCode)
  );

  // Manual Hold modal state
  const [selectedBinForHold, setSelectedBinForHold] = useState<string | null>(null);
  const [holdReason, setHoldReason] = useState("Pemeriksaan Sampel Laboratorium");
  const [holdNotes, setHoldNotes] = useState("");
  const [isHoldModalOpen, setIsHoldModalOpen] = useState(false);

  const handleOpenHoldModal = (binCode: string) => {
    setSelectedBinForHold(binCode);
    setIsHoldModalOpen(true);
  };

  const handleConfirmHold = () => {
    if (!selectedBinForHold) return;
    if (onUpdateHoldStatus) {
      onUpdateHoldStatus(stockItem.skuId, selectedBinForHold, true, `${holdReason}: ${holdNotes}`);
    }
    // Add audit trail event
    const newLog: StockAuditTrailLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString().replace("T", " ").split(".")[0],
      eventType: "BATCH_FREEZE",
      skuCode: stockItem.skuCode,
      skuName: stockItem.skuName,
      batchNumber: "BATCH-202610-01A",
      warehouseCode: "WH-SBY",
      sourceBin: selectedBinForHold,
      destinationBin: selectedBinForHold,
      quantityChangePcs: 0,
      balanceBeforePcs: stockItem.totalStockPcs,
      balanceAfterPcs: stockItem.totalStockPcs,
      referenceNumber: `HOLD-${Date.now().toString().slice(-4)}`,
      operatorName: "Agus Santoso",
      operatorRole: "QC Specialist",
      notes: `Penahanan stok manual: ${holdReason}. ${holdNotes}`,
    };
    setAuditLogs([newLog, ...auditLogs]);
    setIsHoldModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#A3115F]">
                  {stockItem.skuCode}
                </span>
                <span className="font-mono text-[11px] text-[#6B6275] bg-gray-100 px-2 py-0.5 rounded">
                  EAN-13: {stockItem.barcodeEAN13}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0284C7]">
                  {warehouseName}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#1F1A24] mt-0.5">
                {stockItem.skuName}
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

        {/* Tab Switcher */}
        <div className="px-6 pt-3 border-b border-[#EBE4EA] bg-[#FBF5F9] flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab("bins")}
            className={`pb-2.5 font-bold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === "bins"
                ? "border-[#C2187A] text-[#A3115F]"
                : "border-transparent text-[#6B6275] hover:text-[#1F1A24]"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Sebaran Lokasi Bin Rak Fisik ({stockItem.binLocations.length} Bin)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("audit")}
            className={`pb-2.5 font-bold border-b-2 flex items-center gap-1.5 transition-colors ${
              activeTab === "audit"
                ? "border-[#C2187A] text-[#A3115F]"
                : "border-transparent text-[#6B6275] hover:text-[#1F1A24]"
            }`}
          >
            <History className="w-4 h-4" />
            <span>Riwayat Mutasi &amp; Audit Trail ({auditLogs.length} Entri)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
          {activeTab === "bins" ? (
            /* Tab 1: Bin Locations */
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] text-[11px]">
                <div>
                  <span className="text-[#6B6275] block">Total Stok Fisik:</span>
                  <strong className="text-sm font-bold text-[#1F1A24]">
                    {stockItem.totalStockCartons} Karton
                  </strong>
                  <span className="text-[10px] text-[#6B6275] block">
                    (~{stockItem.totalStockPcs.toLocaleString("id-ID")} Pcs)
                  </span>
                </div>
                <div>
                  <span className="text-[#6B6275] block">Teralokasi Wave DO:</span>
                  <strong className="text-sm font-bold text-[#0284C7]">
                    {stockItem.totalAllocatedPcs / 40} Karton
                  </strong>
                  <span className="text-[10px] text-[#6B6275] block">
                    ({stockItem.totalAllocatedPcs.toLocaleString("id-ID")} Pcs)
                  </span>
                </div>
                <div>
                  <span className="text-[#6B6275] block">Karantina Rusak:</span>
                  <strong className="text-sm font-bold text-[#B91C1C]">
                    {stockItem.totalQuarantinePcs / 40} Karton
                  </strong>
                  <span className="text-[10px] text-[#6B6275] block">
                    ({stockItem.totalQuarantinePcs} Pcs)
                  </span>
                </div>
                <div>
                  <span className="text-[#6B6275] block">Siap Jual (Available):</span>
                  <strong className="text-sm font-bold text-[#15803D]">
                    {(stockItem.totalStockPcs - stockItem.totalAllocatedPcs - stockItem.totalQuarantinePcs) / 40} Karton
                  </strong>
                  <span className="text-[10px] text-[#6B6275] block">Bebas alokasi</span>
                </div>
              </div>

              {/* Table of bins */}
              <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
                <table className="w-full text-left">
                  <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-bold text-[#6B6275] uppercase">
                    <tr>
                      <th className="px-3 py-2.5">Koordinat Bin Rak</th>
                      <th className="px-3 py-2.5">Zonasi Area</th>
                      <th className="px-3 py-2.5">Batch &amp; Expiry (RSL %)</th>
                      <th className="px-3 py-2.5 text-right">Tersimpan (Karton)</th>
                      <th className="px-3 py-2.5 text-right">Available (Pcs)</th>
                      <th className="px-3 py-2.5 text-center">Status</th>
                      <th className="px-3 py-2.5 text-center">Aksi Mutu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE4EA]">
                    {stockItem.binLocations.map((bin) => {
                      const isQuarantine = bin.zone === "QUARANTINE";

                      return (
                        <tr key={bin.binCode} className="hover:bg-[#FDF2F8]/30">
                          <td className="px-3 py-2.5 font-mono font-bold text-[#A3115F]">
                            {bin.binCode}
                          </td>
                          <td className="px-3 py-2.5">
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-[#1F1A24]">
                              {bin.zone}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="font-mono font-bold text-[#1F1A24] text-[11px]">
                              {bin.batchNumber}
                            </div>
                            <div className="text-[10px] text-[#6B6275]">
                              Exp: {bin.expDate} &bull;{" "}
                              <strong className="text-[#15803D]">{bin.rslPercent}% RSL</strong>
                            </div>
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-[#1F1A24]">
                            {bin.availableCartons + (bin.allocatedPcs / 40) + (bin.quarantinePcs / 40)} Krt
                          </td>
                          <td className="px-3 py-2.5 text-right font-mono font-bold text-[#15803D]">
                            {bin.availablePcs.toLocaleString("id-ID")}
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            <span
                              className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                                isQuarantine
                                  ? "bg-[#FEE2E2] text-[#B91C1C]"
                                  : "bg-[#DCFCE7] text-[#15803D]"
                              }`}
                            >
                              {isQuarantine ? "QUARANTINE_HOLD" : "AVAILABLE"}
                            </span>
                          </td>
                          <td className="px-3 py-2.5 text-center">
                            {!isQuarantine && (
                              <button
                                type="button"
                                onClick={() => handleOpenHoldModal(bin.binCode)}
                                className="px-2.5 py-1 rounded-lg border border-[#F59E0B] text-[#B45309] hover:bg-[#FEF3C7] text-[10px] font-semibold transition-colors"
                              >
                                Tahan Stok (QC)
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Tab 2: Audit Trail Log */
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-[#6B6275]">
                <span>Buku Besar Mutasi Elektronik (Append-Only Log):</span>
                <span>Terverifikasi SHA-256</span>
              </div>

              <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
                <table className="w-full text-left">
                  <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-bold text-[#6B6275] uppercase">
                    <tr>
                      <th className="px-3 py-2">Waktu Transaksi</th>
                      <th className="px-3 py-2">Jenis Event</th>
                      <th className="px-3 py-2">Dokumen Referensi</th>
                      <th className="px-3 py-2">Pergerakan Bin</th>
                      <th className="px-3 py-2 text-right">Mutasi (+/-)</th>
                      <th className="px-3 py-2 text-right">Saldo Pasca</th>
                      <th className="px-3 py-2">Petugas Eksekutor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE4EA]">
                    {auditLogs.map((log) => {
                      const isPositive = log.quantityChangePcs >= 0;

                      return (
                        <tr key={log.id} className="hover:bg-[#FDF2F8]/20">
                          <td className="px-3 py-2 font-mono text-[10px] text-[#6B6275]">
                            {log.timestamp}
                          </td>
                          <td className="px-3 py-2">
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-[#1F1A24]">
                              {log.eventType}
                            </span>
                          </td>
                          <td className="px-3 py-2 font-mono font-bold text-[#A3115F] text-[11px]">
                            {log.referenceNumber}
                          </td>
                          <td className="px-3 py-2 font-mono text-[11px] text-[#1F1A24]">
                            {log.sourceBin || "-"} &rarr; {log.destinationBin || "-"}
                          </td>
                          <td
                            className={`px-3 py-2 text-right font-mono font-bold ${
                              isPositive ? "text-[#15803D]" : "text-[#B91C1C]"
                            }`}
                          >
                            {isPositive
                              ? `+${log.quantityChangePcs.toLocaleString("id-ID")}`
                              : log.quantityChangePcs.toLocaleString("id-ID")}{" "}
                            Pcs
                          </td>
                          <td className="px-3 py-2 text-right font-mono font-bold text-[#1F1A24]">
                            {log.balanceAfterPcs.toLocaleString("id-ID")}
                          </td>
                          <td className="px-3 py-2 text-[11px]">
                            <div className="font-semibold text-[#1F1A24]">{log.operatorName}</div>
                            <div className="text-[10px] text-[#6B6275]">{log.operatorRole}</div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275] transition-colors"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => alert(`Mengunduh Kartu Stok ${stockItem.skuCode} dalam format Excel (.xlsx)...`)}
            className="px-4 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold transition-colors shadow-sm flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Export Kartu Stok (Excel)</span>
          </button>
        </div>
      </div>

      {/* Manual Hold Confirmation Modal */}
      {isHoldModalOpen && (
        <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-[#A3115F] font-bold text-sm">
              <ShieldAlert className="w-5 h-5" />
              <span>Konfirmasi Penahanan Mutu Stok (On-Hold QC)</span>
            </div>
            <p className="text-xs text-[#6B6275]">
              Stok pada bin <strong>{selectedBinForHold}</strong> akan dibekukan dari alokasi order siap jual.
            </p>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-[#1F1A24] mb-1">
                  Alasan Penahanan Wajib *
                </label>
                <select
                  value={holdReason}
                  onChange={(e) => setHoldReason(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] font-medium"
                >
                  <option value="Pemeriksaan Sampel Laboratorium">
                    Pemeriksaan Sampel Laboratorium
                  </option>
                  <option value="Keluhan Retur Konsumen">
                    Keluhan Retur Konsumen
                  </option>
                  <option value="Karton Diduga Lembab">
                    Karton Diduga Lembab
                  </option>
                  <option value="Investigasi Selisih Fisik">
                    Investigasi Selisih Fisik
                  </option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-[#1F1A24] mb-1">
                  Catatan Tambahan
                </label>
                <textarea
                  value={holdNotes}
                  onChange={(e) => setHoldNotes(e.target.value)}
                  rows={2}
                  className="w-full p-2.5 rounded-lg border border-[#EBE4EA] text-xs"
                  placeholder="Instruksi pengambilan sampel atau observasi..."
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setIsHoldModalOpen(false)}
                className="px-3.5 h-8 rounded-lg border border-[#EBE4EA] text-[#6B6275] text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmHold}
                className="px-4 h-8 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold"
              >
                Simpan Penahanan Stok
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
