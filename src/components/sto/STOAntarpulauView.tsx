"use client";

import React, { useState, useMemo } from "react";
import {
  Truck,
  Ship,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  Building2,
  Calendar,
  Layers,
  ChevronRight,
  RotateCcw,
  Compass,
  FileText,
} from "lucide-react";
import { StockTransferOrder, STOStatus } from "@/types";
import { INITIAL_STO_ORDERS } from "@/lib/stoData";
import { CreateNewSTOModal } from "./CreateNewSTOModal";
import { STOReceivingModal } from "./STOReceivingModal";

interface STOAntarpulauViewProps {
  onNavigateToEBAP?: () => void;
  onNavigateToInbound?: () => void;
}

export function STOAntarpulauView({
  onNavigateToEBAP,
  onNavigateToInbound,
}: STOAntarpulauViewProps) {
  const [stoList, setStoList] = useState<StockTransferOrder[]>(INITIAL_STO_ORDERS);
  const [activeTab, setActiveTab] = useState<
    "pending" | "in_transit" | "arrived" | "completed"
  >("in_transit");

  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedSTOForReceiving, setSelectedSTOForReceiving] =
    useState<StockTransferOrder | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // KPI Calculations
  const totalActiveSTO = stoList.length;
  const maritimeCount = stoList.filter((s) => s.transportMode.includes("Tol Laut")).length;
  const landCount = stoList.filter((s) => s.transportMode.includes("Truk FTL")).length;

  // Delayed shipments: ETA passed by > 24 hours while still in transit
  const delayedSTOCount = useMemo(() => {
    const now = new Date("2026-11-11T12:00:00");
    return stoList.filter((s) => {
      if (s.status !== "DALAM_PELAYARAN") return false;
      const eta = new Date(s.etaDate.replace(" ", "T"));
      const diffHours = (now.getTime() - eta.getTime()) / (1000 * 3600);
      return diffHours > 24;
    }).length;
  }, [stoList]);

  // Tab filter
  const filteredSTOs = useMemo(() => {
    return stoList.filter((sto) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        sto.stoNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sto.originWarehouseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sto.destinationWarehouseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sto.containerNumber.toLowerCase().includes(searchQuery.toLowerCase());

      let matchTab = false;
      if (activeTab === "pending") {
        matchTab = sto.status === "DRAFT" || sto.status === "MENUNGGU_APPROVAL";
      } else if (activeTab === "in_transit") {
        matchTab = sto.status === "DALAM_PELAYARAN";
      } else if (activeTab === "arrived") {
        matchTab = sto.status === "TIBA_DOCK_TUJUAN";
      } else if (activeTab === "completed") {
        matchTab = sto.status === "DITERIMA_LENGKAP" || sto.status === "SELISIH_EBAP";
      }

      return matchSearch && matchTab;
    });
  }, [stoList, searchQuery, activeTab]);

  // Actions
  const handleApproveSTO = (stoId: string) => {
    setStoList((prev) =>
      prev.map((s) => {
        if (s.id !== stoId) return s;
        return {
          ...s,
          status: "DALAM_PELAYARAN",
          approvalStatus: {
            approvedBySCM: true,
            approvedAt: "2026-11-11 12:00",
            scmManagerName: "Hendrawan Prasetya (National SCM Manager)",
          },
        };
      })
    );
    showToast(`Dokumen ${stoId} disetujui. Perintah muat diterbitkan ke gudang pengirim.`);
  };

  const handleConfirmComplete = (stoId: string) => {
    setStoList((prev) =>
      prev.map((s) => {
        if (s.id !== stoId) return s;
        return {
          ...s,
          status: "DITERIMA_LENGKAP",
          actualArrivalDate: "2026-11-11 12:30",
        };
      })
    );
    showToast(`STO ${stoId} selesai dibongkar. Saldo masuk ke buku besar gudang penerima.`);
  };

  const handleReportEBAP = (stoId: string) => {
    setStoList((prev) =>
      prev.map((s) => {
        if (s.id !== stoId) return s;
        return {
          ...s,
          status: "SELISIH_EBAP",
        };
      })
    );
    showToast(`Insiden selisih STO ${stoId} dialihkan ke Konsol e-BAP Karantina.`);
    if (onNavigateToEBAP) onNavigateToEBAP();
  };

  const handleRerouteEmergency = (stoNumber: string) => {
    const reason = prompt(
      "Masukkan alasan pengalihan rute darurat (misal: Pelabuhan Jayapura gelombang tinggi):",
      "Ombak barat tinggi di Selat Dampier. Armada dialihkan sandar ke DC Hub Sorong."
    );
    if (!reason) return;
    showToast(`Armada ${stoNumber} berhasil dialihkan ke rute alternatif darurat.`);
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#1F1A24] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs border border-[#C2187A] animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-[#C2187A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 4 Summary KPI Cards (PeopleOS Magenta Layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total STO Aktif */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#C2187A] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Total STO Aktif Berjalan
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#1F1A24] tabular-nums">
              {totalActiveSTO} STO Aktif
            </span>
            <span className="text-[11px] font-semibold text-[#6B6275]">
              Antarpulau
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Penyeimbangan buffer 38 provinsi
          </p>
        </div>

        {/* Card 2: Muatan Laut */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#38BDF8] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Muatan In-Transit Maritim (Tol Laut)
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center font-bold">
              <Ship className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0284C7] tabular-nums">
              {maritimeCount} Kontainer
            </span>
            <span className="text-[11px] font-semibold text-[#0284C7]">
              Pelni &amp; Meratus
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Kargo laut 20ft &amp; 40ft Pelayaran
          </p>
        </div>

        {/* Card 3: Muatan Darat */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#10B981] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Muatan In-Transit Darat (FTL)
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#15803D] tabular-nums">
              {landCount} Armada
            </span>
            <span className="text-[11px] font-semibold text-[#15803D]">
              Wingbox / Tronton
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Trans Jawa &amp; Lintas Sumatera
          </p>
        </div>

        {/* Card 4: Terlambat Deviasi ETA */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#F59E0B] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              STO Terlambat (Deviasi ETA &gt; 24 Jam)
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#B45309] tabular-nums">
              {delayedSTOCount} Pengiriman
            </span>
            <span className="text-[11px] font-bold text-[#B45309] animate-pulse">
              Kendala Cuaca
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Mewajibkan koordinasi agen pelayaran
          </p>
        </div>
      </div>

      {/* Main Console Container */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
        {/* Navigation Tabs Header */}
        <div className="px-6 pt-5 pb-3 border-b border-[#EBE4EA] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 bg-[#FBF5F9] p-1 rounded-xl border border-[#EBE4EA]">
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "pending"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Permintaan Transfer (Draft / Pending)
            </button>
            <button
              onClick={() => setActiveTab("in_transit")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "in_transit"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              <Ship className="w-3.5 h-3.5" />
              <span>Sedang Dalam Perjalanan (In-Transit)</span>
              {delayedSTOCount > 0 && (
                <span className="w-2 h-2 rounded-full bg-[#EF4444] animate-ping" />
              )}
            </button>
            <button
              onClick={() => setActiveTab("arrived")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "arrived"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Tiba di Gudang Tujuan (Arrived &amp; Receiving)
            </button>
            <button
              onClick={() => setActiveTab("completed")}
              className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "completed"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Selesai &amp; Rekonsiliasi (Completed)
            </button>
          </div>

          {/* Primary Action Button */}
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs transition-colors shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ Buat Permintaan STO Baru</span>
          </button>
        </div>

        {/* Search & Filter Toolbar */}
        <div className="p-6 border-b border-[#EBE4EA] bg-[#FDF2F8]/30 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#6B6275]" />
            <input
              type="text"
              placeholder="Cari Nomor STO, Gudang Asal, Gudang Tujuan, atau Kontainer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#EBE4EA] bg-white text-xs placeholder:text-[#6B6275] focus:outline-none focus:border-[#C2187A]"
            />
          </div>

          <div className="text-xs text-[#6B6275] flex items-center gap-2">
            <span>Buku besar mutasi:</span>
            <span className="font-mono font-bold text-[#A3115F]">
              Available &rarr; Allocated for STO &rarr; In-Transit &rarr; Available at Destination
            </span>
          </div>
        </div>

        {/* Tab Content List / Table */}
        <div className="p-6">
          {filteredSTOs.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-[#EBE4EA] rounded-xl text-[#6B6275]">
              Tidak ada dokumen STO pada status ini.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSTOs.map((sto) => {
                const now = new Date("2026-11-11T12:00:00");
                const eta = new Date(sto.etaDate.replace(" ", "T"));
                const isDelayed =
                  sto.status === "DALAM_PELAYARAN" &&
                  (now.getTime() - eta.getTime()) / (1000 * 3600) > 24;

                return (
                  <div
                    key={sto.id}
                    className={`p-5 rounded-2xl border transition-all ${
                      isDelayed
                        ? "bg-[#FEF3C7]/20 border-[#F59E0B] shadow-xs"
                        : "bg-white border-[#EBE4EA] hover:border-[#C2187A]"
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EBE4EA]">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#A3115F]">
                          {sto.stoNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            sto.status === "MENUNGGU_APPROVAL"
                              ? "bg-[#FEF3C7] text-[#B45309]"
                              : sto.status === "DALAM_PELAYARAN"
                              ? isDelayed
                                ? "bg-[#FEE2E2] text-[#B91C1C] animate-pulse"
                                : "bg-[#E0F2FE] text-[#0284C7]"
                              : sto.status === "TIBA_DOCK_TUJUAN"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : "bg-gray-100 text-[#6B6275]"
                          }`}
                        >
                          {sto.status}
                        </span>

                        {isDelayed && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#B91C1C] text-white flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" />
                            TERLAMBAT: Deviasi &gt;24 Jam dari Target ETA
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-[#6B6275]">Dibuat oleh:</span>
                        <strong className="text-[#1F1A24]">{sto.createdByName}</strong>
                      </div>
                    </div>

                    {/* Route Diagram & Fleet Details */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 py-4 text-xs">
                      {/* Origin -> Destination Route */}
                      <div className="p-3.5 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-2">
                        <div className="text-[11px] font-bold text-[#6B6275] uppercase">
                          Rute Distribusi Antarpulau:
                        </div>
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="font-bold text-[#1F1A24]">{sto.originWarehouseName}</div>
                            <div className="text-[10px] text-[#6B6275]">{sto.originCity}</div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#C2187A] shrink-0 mx-1" />
                          <div>
                            <div className="font-bold text-[#1F1A24]">{sto.destinationWarehouseName}</div>
                            <div className="text-[10px] text-[#6B6275]">{sto.destinationCity}</div>
                          </div>
                        </div>
                        <p className="text-[11px] text-[#6B6275] pt-1 border-t border-[#EBE4EA]">
                          Alasan: <em>{sto.rebalancingReason}</em>
                        </p>
                      </div>

                      {/* Fleet & Maritime Carrier Details */}
                      <div className="p-3.5 rounded-xl bg-white border border-[#EBE4EA] space-y-1.5">
                        <div className="text-[11px] font-bold text-[#6B6275] uppercase flex items-center justify-between">
                          <span>Armada &amp; Kontainer:</span>
                          <span className="text-[10px] text-[#A3115F] font-bold font-mono">
                            {sto.transportMode.split(" (")[0]}
                          </span>
                        </div>
                        <div className="font-semibold text-[#1F1A24]">
                          {sto.vesselOrFleetName} ({sto.shippingLine})
                        </div>
                        <div className="text-[11px] text-[#6B6275] flex items-center gap-3">
                          <span>
                            No. Kontainer: <strong className="font-mono text-[#1F1A24]">{sto.containerNumber}</strong>
                          </span>
                          <span>
                            Segel: <strong className="font-mono text-[#A3115F]">{sto.sealNumber}</strong>
                          </span>
                        </div>
                        <div className="text-[11px] text-[#15803D] font-semibold pt-1">
                          Muatan: {sto.totalPallets} Pallet (~{sto.totalCartons} Karton, {sto.totalGrossWeightKg} Kg)
                        </div>
                      </div>

                      {/* Schedules & ETA Countdown */}
                      <div className="p-3.5 rounded-xl bg-white border border-[#EBE4EA] space-y-1.5 flex flex-col justify-between">
                        <div>
                          <div className="text-[11px] font-bold text-[#6B6275] uppercase">
                            Jadwal Keberangkatan &amp; ETA:
                          </div>
                          <div className="text-[11px] mt-1 space-y-0.5">
                            <div>ETD: <strong>{sto.etdDate}</strong></div>
                            <div>Target ETA: <strong className={isDelayed ? "text-[#B91C1C]" : ""}>{sto.etaDate}</strong></div>
                            {sto.actualArrivalDate && (
                              <div className="text-[#15803D]">Tiba: <strong>{sto.actualArrivalDate}</strong></div>
                            )}
                          </div>
                        </div>

                        {/* In-Transit Countdown */}
                        {sto.status === "DALAM_PELAYARAN" && (
                          <div className="pt-2 border-t border-[#EBE4EA] flex items-center justify-between">
                            <span className="text-[10px] text-[#6B6275] flex items-center gap-1 font-semibold">
                              <Compass className="w-3.5 h-3.5 text-[#C2187A]" />
                              Posisi: Dalam Pelayaran
                            </span>
                            <span className="text-[10px] font-bold text-[#A3115F] font-mono">
                              ETA: {sto.etaDate.split(" ")[0]}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Footer Actions Row */}
                    <div className="pt-3 border-t border-[#EBE4EA] flex flex-wrap items-center justify-between gap-3">
                      <div className="text-[11px] text-[#6B6275]">
                        {sto.approvalStatus?.approvedBySCM ? (
                          <span className="text-[#15803D] font-semibold flex items-center gap-1">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            Disetujui SCM: {sto.approvalStatus.scmManagerName} ({sto.approvalStatus.approvedAt})
                          </span>
                        ) : (
                          <span className="text-[#B45309] font-semibold">
                            Menunggu Otorisasi Digital National SCM Manager
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {sto.status === "MENUNGGU_APPROVAL" && (
                          <button
                            type="button"
                            onClick={() => handleApproveSTO(sto.id)}
                            className="px-4 h-8 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Setujui Dokumen STO (SCM Manager)</span>
                          </button>
                        )}

                        {sto.status === "DALAM_PELAYARAN" && (
                          <button
                            type="button"
                            onClick={() => handleRerouteEmergency(sto.stoNumber)}
                            className="px-3.5 h-8 rounded-lg border border-[#F59E0B] text-[#B45309] hover:bg-[#FEF3C7] font-semibold text-xs transition-colors flex items-center gap-1.5"
                          >
                            <Compass className="w-3.5 h-3.5" />
                            <span>Re-route STO Darurat</span>
                          </button>
                        )}

                        {sto.status === "TIBA_DOCK_TUJUAN" && (
                          <button
                            type="button"
                            onClick={() => setSelectedSTOForReceiving(sto)}
                            className="px-4 h-8 rounded-lg bg-[#15803D] text-white hover:bg-[#166534] font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Bongkar &amp; Rekonsiliasi Inbound</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Buat STO Baru */}
      <CreateNewSTOModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={(newSTO) => {
          setStoList([newSTO, ...stoList]);
          showToast(`Dokumen ${newSTO.stoNumber} berhasil diajukan ke antrean persetujuan.`);
        }}
      />

      {/* Modal Penerimaan & Rekonsiliasi Inbound */}
      <STOReceivingModal
        sto={selectedSTOForReceiving}
        isOpen={!!selectedSTOForReceiving}
        onClose={() => setSelectedSTOForReceiving(null)}
        onConfirmComplete={handleConfirmComplete}
        onReportEBAP={handleReportEBAP}
      />
    </div>
  );
}
