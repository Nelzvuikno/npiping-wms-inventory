"use client";

import React, { useState, useMemo } from "react";
import {
  AlertOctagon,
  Search,
  Filter,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Layers,
  Building2,
  FileText,
  FileCheck2,
  Lock,
  Unlock,
  Sparkles,
  ArrowRight,
  TrendingDown,
  Boxes,
} from "lucide-react";
import {
  InventoryBatch,
  BatchQCStatus,
  ChannelEligibility,
} from "@/types";
import { useAuth } from "@/context/AuthContext";
import { INITIAL_INVENTORY_BATCHES } from "@/lib/fefoData";
import { BatchSpreadModal } from "./BatchSpreadModal";
import { EmergencyBatchFreezeModal } from "./EmergencyBatchFreezeModal";
import { UnfreezeCoAWorkflowModal } from "./UnfreezeCoAWorkflowModal";
import { BPOMRecallReportModal } from "./BPOMRecallReportModal";

export function FEFOControlView() {
  const { currentUser, activeWarehouse } = useAuth();

  const [batches, setBatches] = useState<InventoryBatch[]>(
    INITIAL_INVENTORY_BATCHES
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [qcStatusFilter, setQcStatusFilter] = useState<"ALL" | BatchQCStatus>("ALL");
  const [channelFilter, setChannelFilter] = useState<"ALL" | ChannelEligibility>("ALL");
  const [notification, setNotification] = useState<string | null>(null);

  // Modals state
  const [selectedBatchForSpread, setSelectedBatchForSpread] = useState<InventoryBatch | null>(null);
  const [selectedBatchForFreeze, setSelectedBatchForFreeze] = useState<InventoryBatch | null>(null);
  const [selectedBatchForUnfreeze, setSelectedBatchForUnfreeze] = useState<InventoryBatch | null>(null);
  const [selectedBatchForRecall, setSelectedBatchForRecall] = useState<InventoryBatch | null>(null);

  // 5 Health KPI Metrics (AC A)
  const metrics = useMemo(() => {
    const totalBatches = batches.length;
    const modernTradeEligible = batches.filter((b) => b.channelEligibility === "MODERN_TRADE_ELIGIBLE").length;
    const generalTradeOnly = batches.filter((b) => b.channelEligibility === "GENERAL_TRADE_ONLY").length;
    const nearExpiryCritical = batches.filter(
      (b) => b.channelEligibility === "NEAR_EXPIRY_CRITICAL" || b.channelEligibility === "CLEARANCE_PROMO"
    ).length;
    const frozenCount = batches.filter((b) => b.qcStatus === "FROZEN").length;

    const modernTradePercent = totalBatches > 0 ? ((modernTradeEligible / totalBatches) * 100).toFixed(1) : "0";

    return {
      totalBatches,
      modernTradeEligible,
      modernTradePercent,
      generalTradeOnly,
      nearExpiryCritical,
      frozenCount,
    };
  }, [batches]);

  // Filtered Batches
  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      const matchSearch =
        b.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.skuCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.skuName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchQC = qcStatusFilter === "ALL" ? true : b.qcStatus === qcStatusFilter;
      const matchChannel = channelFilter === "ALL" ? true : b.channelEligibility === channelFilter;

      return matchSearch && matchQC && matchChannel;
    });
  }, [batches, searchTerm, qcStatusFilter, channelFilter]);

  // Handler: Execute Emergency Batch Freeze
  const handleConfirmFreeze = (freezeData: {
    batchId: string;
    reason: string;
    hazardLevel: "Kritis (Class 1 Recall - Risiko Kesehatan)" | "Mayor (Class 2 Recall - Cacat Mutu)";
    description: string;
  }) => {
    const nowStr = `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`;
    const userName = currentUser?.fullName || "QC Specialist";

    setBatches((prev) =>
      prev.map((b) =>
        b.id === freezeData.batchId
          ? {
              ...b,
              qcStatus: "FROZEN",
              freezeReason: freezeData.reason,
              freezeHazardLevel: freezeData.hazardLevel,
              freezeDescription: freezeData.description,
              frozenAt: nowStr,
              frozenBy: userName,
            }
          : b
      )
    );

    const target = batches.find((b) => b.id === freezeData.batchId);
    setNotification(
      `PERINGATAN DARURAT: Batch '${target?.batchNumber}' berhasil DIBEKUKAN secara nasional (< 5 Detik). Seluruh alokasi stok di 38 hub provinsi terkunci!`
    );
    setTimeout(() => setNotification(null), 8000);
  };

  // Handler: Confirm Unfreeze via CoA
  const handleConfirmUnfreeze = (batchId: string, labSummary: string) => {
    setBatches((prev) =>
      prev.map((b) =>
        b.id === batchId
          ? {
              ...b,
              qcStatus: "RELEASED",
              freezeReason: undefined,
              freezeHazardLevel: undefined,
              freezeDescription: undefined,
              frozenAt: undefined,
              frozenBy: undefined,
            }
          : b
      )
    );

    const target = batches.find((b) => b.id === batchId);
    setNotification(
      `Batch '${target?.batchNumber}' berhasil dipulihkan (RELEASED) berdasarkan Certificate of Analysis resmi.`
    );
    setTimeout(() => setNotification(null), 6000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 text-xs font-bold flex items-center justify-between shadow-md animate-fadeIn">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-rose-700 hover:text-rose-900"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Frame 11: Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
            <AlertOctagon className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-[#1F1A24]">
                Kontrol Mutu FEFO Terpusat &amp; Batch Freeze Kill-Switch
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                38 Hub Nasional
              </span>
            </div>
            <p className="text-xs text-[#6B6275] mt-0.5">
              Kebijakan alokasi First-Expired First-Out, ambang batas RSL saluran Modern Trade (&gt;= 75%), dan tombol darurat penarikan batch BPOM
            </p>
          </div>
        </div>

        {/* Formula 3 Formula Tag */}
        <div className="p-3 rounded-2xl bg-[#FBF5F9] border border-[#EBE4EA] text-right">
          <div className="text-[10px] text-[#6B6275] font-semibold uppercase">Formula 3 RSL FEFO</div>
          <div className="font-mono text-xs font-bold text-[#C2187A]">
            RSL (%) = ((EXP - Hari Ini) / (EXP - MFG)) x 100%
          </div>
        </div>
      </div>

      {/* 5 Health KPI Cards (AC A) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Total Batches */}
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[10px] font-bold text-[#6B6275] uppercase tracking-wider">
            Total Batch Aktif
          </span>
          <div className="text-2xl font-bold font-mono text-[#1F1A24]">
            {metrics.totalBatches}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Batch</span>
          </div>
          <div className="text-[10px] text-[#6B6275]">
            Di seluruh 38 gudang provinsi
          </div>
        </div>

        {/* Card 2: Modern Trade Eligible (>= 75%) */}
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider">
            Lolos Modern Trade (&gt;= 75%)
          </span>
          <div className="text-2xl font-bold font-mono text-emerald-700">
            {metrics.modernTradeEligible}{" "}
            <span className="text-xs font-normal text-[#6B6275]">
              ({metrics.modernTradePercent}%)
            </span>
          </div>
          <div className="text-[10px] text-emerald-600 font-medium">
            Kepatuhan ritel modern aman
          </div>
        </div>

        {/* Card 3: General Trade Only (50-74%) */}
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">
            Khusus General Trade (50-74%)
          </span>
          <div className="text-2xl font-bold font-mono text-amber-900">
            {metrics.generalTradeOnly}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Batch</span>
          </div>
          <div className="text-[10px] text-amber-700">
            Prioritas pasar tradisional/grosir
          </div>
        </div>

        {/* Card 4: Near Expiry Critical */}
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[10px] font-bold text-orange-700 uppercase tracking-wider">
            Kritis Near-Expiry (&lt; 50%)
          </span>
          <div className="text-2xl font-bold font-mono text-orange-800">
            {metrics.nearExpiryCritical}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Batch</span>
          </div>
          <div className="text-[10px] text-orange-600">
            Perlu program promo cuci gudang
          </div>
        </div>

        {/* Card 5: Frozen Batches (Red Alert) */}
        <div
          className={`p-4 rounded-3xl border shadow-card space-y-1 transition-all ${
            metrics.frozenCount > 0
              ? "bg-rose-50 border-rose-300 ring-2 ring-rose-200"
              : "bg-white border-[#EBE4EA]"
          }`}
        >
          <div className="flex items-center justify-between text-[10px] font-bold text-rose-700 uppercase tracking-wider">
            <span>Batch Dibekukan (FROZEN)</span>
            {metrics.frozenCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
            )}
          </div>
          <div className="text-2xl font-bold font-mono text-rose-700">
            {metrics.frozenCount}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Batch</span>
          </div>
          <div className="text-[10px] text-rose-600 font-semibold">
            {metrics.frozenCount > 0 ? "Penguncian mutlak aktif" : "Kondisi mutu terkendali"}
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card overflow-hidden space-y-4 p-6">
        {/* Toolbar & Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Cari nomor batch, kode SKU, nama produk..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#EBE4EA] text-xs bg-[#FBF5F9] focus:outline-none focus:border-[#C2187A] focus:bg-white transition-colors"
            />
            <Search className="w-4 h-4 text-[#9E92A8] absolute left-3 top-3 pointer-events-none" />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {/* QC Status Filter */}
            <select
              value={qcStatusFilter}
              onChange={(e) => setQcStatusFilter(e.target.value as any)}
              className="h-10 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs text-[#1F1A24] font-medium"
            >
              <option value="ALL">Semua Status QC</option>
              <option value="RELEASED">RELEASED (Lolos)</option>
              <option value="QUARANTINED">QUARANTINED (Karantina)</option>
              <option value="FROZEN">FROZEN (Dibekukan)</option>
              <option value="SCRAP">SCRAP (Kadaluwarsa)</option>
            </select>

            {/* Channel Eligibility Filter */}
            <select
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value as any)}
              className="h-10 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs text-[#1F1A24] font-medium"
            >
              <option value="ALL">Semua Kelayakan Saluran</option>
              <option value="MODERN_TRADE_ELIGIBLE">Modern Trade (&gt;= 75%)</option>
              <option value="GENERAL_TRADE_ONLY">General Trade (50 - 74%)</option>
              <option value="CLEARANCE_PROMO">Promo Cuci Gudang (25 - 49%)</option>
              <option value="NEAR_EXPIRY_CRITICAL">Near-Expiry (&lt; 25%)</option>
              <option value="EXPIRED_SCRAP">Expired Scrap (0%)</option>
            </select>
          </div>
        </div>

        {/* Matrix Table (AC C) */}
        <div className="border border-[#EBE4EA] rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[#6B6275] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Kode SKU &amp; Nama Produk</th>
                <th className="py-3 px-4">Nomor Batch</th>
                <th className="py-3 px-4">Tgl MFG &amp; EXP (Hitung Mundur)</th>
                <th className="py-3 px-4 min-w-[150px]">Sisa Umur Simpan (RSL %)</th>
                <th className="py-3 px-4">Kelayakan Saluran</th>
                <th className="py-3 px-4 text-right">Stok Nasional</th>
                <th className="py-3 px-4">Status QC</th>
                <th className="py-3 px-4 text-center">Aksi Mutu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4EA]">
              {filteredBatches.length > 0 ? (
                filteredBatches.map((batch) => {
                  const isFrozen = batch.qcStatus === "FROZEN";
                  const isScrap = batch.qcStatus === "SCRAP";

                  // Color mapping for RSL bar
                  const barColor =
                    batch.rslPercent >= 75
                      ? "bg-emerald-600"
                      : batch.rslPercent >= 50
                      ? "bg-amber-500"
                      : batch.rslPercent >= 25
                      ? "bg-orange-500"
                      : "bg-rose-600";

                  return (
                    <tr
                      key={batch.id}
                      className={`transition-colors ${
                        isFrozen
                          ? "bg-rose-50/50 hover:bg-rose-100/60"
                          : isScrap
                          ? "bg-gray-100/60 text-gray-500"
                          : "hover:bg-[#FDF2F8]/30"
                      }`}
                    >
                      {/* SKU & Name */}
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#1F1A24]">{batch.skuName}</div>
                        <div className="font-mono text-[10px] text-[#6B6275]">
                          {batch.skuCode} | {batch.packagingVariant}
                        </div>
                      </td>

                      {/* Batch Number */}
                      <td className="py-3 px-4">
                        <div
                          className={`font-mono font-bold ${
                            isFrozen ? "text-rose-700 underline" : "text-[#1F1A24]"
                          }`}
                        >
                          {batch.batchNumber}
                        </div>
                        {isFrozen && (
                          <div className="text-[10px] text-rose-600 font-semibold mt-0.5">
                            Dibekukan: {batch.freezeReason}
                          </div>
                        )}
                      </td>

                      {/* MFG & EXP with countdown */}
                      <td className="py-3 px-4">
                        <div className="font-mono text-[11px] text-[#1F1A24]">
                          Exp: <strong>{batch.expDate}</strong>
                        </div>
                        <div className="text-[10px] text-[#6B6275] flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-[#C2187A]" />
                          <span
                            className={
                              batch.remainingDays <= 30
                                ? "font-bold text-rose-600"
                                : "text-[#6B6275]"
                            }
                          >
                            {batch.remainingDays > 0
                              ? `Sisa ${batch.remainingDays} Hari`
                              : "Telah Kedaluwarsa"}
                          </span>
                        </div>
                      </td>

                      {/* RSL % Indicator */}
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-between text-[11px] mb-1 font-mono">
                          <span className="font-bold text-[#1F1A24]">{batch.rslPercent}% RSL</span>
                          <span className="text-[10px] text-[#6B6275]">
                            {batch.shelfLifeDays} Hari Total
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                          <div
                            className={`h-full ${barColor}`}
                            style={{ width: `${batch.rslPercent}%` }}
                          />
                        </div>
                      </td>

                      {/* Channel Eligibility Badge */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                            batch.channelEligibility === "MODERN_TRADE_ELIGIBLE"
                              ? "bg-emerald-100 text-emerald-800"
                              : batch.channelEligibility === "GENERAL_TRADE_ONLY"
                              ? "bg-amber-100 text-amber-800"
                              : batch.channelEligibility === "CLEARANCE_PROMO"
                              ? "bg-purple-100 text-purple-800"
                              : "bg-rose-100 text-rose-800"
                          }`}
                        >
                          {batch.channelEligibility === "MODERN_TRADE_ELIGIBLE"
                            ? "Modern Trade (>= 75%)"
                            : batch.channelEligibility === "GENERAL_TRADE_ONLY"
                            ? "General Trade Only"
                            : batch.channelEligibility === "CLEARANCE_PROMO"
                            ? "Promo Clearance"
                            : "Near-Expiry / Scrap"}
                        </span>
                      </td>

                      {/* National Stock */}
                      <td className="py-3 px-4 text-right">
                        <div className="font-mono font-bold text-[#1F1A24]">
                          {batch.totalNationalCartons.toLocaleString("id-ID")} Ktn
                        </div>
                        <div className="text-[10px] text-[#6B6275]">
                          {batch.totalNationalPallets} Pallet ({batch.spread.length} Hub)
                        </div>
                      </td>

                      {/* Status QC */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            batch.qcStatus === "RELEASED"
                              ? "bg-emerald-100 text-emerald-800"
                              : batch.qcStatus === "FROZEN"
                              ? "bg-rose-600 text-white animate-pulse"
                              : batch.qcStatus === "QUARANTINED"
                              ? "bg-amber-100 text-amber-800"
                              : "bg-gray-800 text-white"
                          }`}
                        >
                          {batch.qcStatus === "FROZEN" && <Lock className="w-3 h-3" />}
                          <span>{batch.qcStatus}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedBatchForSpread(batch)}
                            className="px-2.5 py-1 rounded-lg border border-[#EBE4EA] hover:bg-[#FDF2F8] text-[#1F1A24] font-semibold text-[11px]"
                            title="Lihat Sebaran di 38 Gudang"
                          >
                            Sebaran 38 Hub
                          </button>

                          {isFrozen ? (
                            <>
                              <button
                                onClick={() => setSelectedBatchForUnfreeze(batch)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] flex items-center gap-1"
                                title="Buka Kunci Berbasis CoA"
                              >
                                <Unlock className="w-3 h-3" />
                                <span>Unfreeze (CoA)</span>
                              </button>
                              <button
                                onClick={() => setSelectedBatchForRecall(batch)}
                                className="px-2 py-1 rounded-lg border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 font-semibold text-[11px]"
                                title="Laporan Recall BPOM"
                              >
                                BPOM Recall
                              </button>
                            </>
                          ) : (
                            <button
                              onClick={() => setSelectedBatchForFreeze(batch)}
                              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-[11px] flex items-center gap-1 shadow-xs"
                              title="Eksekusi Batch Freeze Kill-Switch"
                            >
                              <AlertOctagon className="w-3 h-3" />
                              <span>Freeze</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#6B6275]">
                    Tidak ditemukan nomor batch yang sesuai dengan kriteria filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      {selectedBatchForSpread && (
        <BatchSpreadModal
          isOpen={Boolean(selectedBatchForSpread)}
          onClose={() => setSelectedBatchForSpread(null)}
          batch={selectedBatchForSpread}
        />
      )}

      {selectedBatchForFreeze && (
        <EmergencyBatchFreezeModal
          isOpen={Boolean(selectedBatchForFreeze)}
          onClose={() => setSelectedBatchForFreeze(null)}
          batch={selectedBatchForFreeze}
          onConfirmFreeze={handleConfirmFreeze}
        />
      )}

      {selectedBatchForUnfreeze && (
        <UnfreezeCoAWorkflowModal
          isOpen={Boolean(selectedBatchForUnfreeze)}
          onClose={() => setSelectedBatchForUnfreeze(null)}
          batch={selectedBatchForUnfreeze}
          onConfirmUnfreeze={handleConfirmUnfreeze}
        />
      )}

      {selectedBatchForRecall && (
        <BPOMRecallReportModal
          isOpen={Boolean(selectedBatchForRecall)}
          onClose={() => setSelectedBatchForRecall(null)}
          batch={selectedBatchForRecall}
        />
      )}
    </div>
  );
}
