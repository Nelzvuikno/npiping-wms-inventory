"use client";

import React, { useState, useMemo } from "react";
import {
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Lock,
  Unlock,
  Plus,
  Search,
  Smartphone,
  EyeOff,
  Printer,
  TrendingUp,
  Clock,
  Layers,
  ArrowRight,
  ShieldAlert,
} from "lucide-react";
import { StockOpnameSession, BlindCountItem } from "@/types";
import { INITIAL_OPNAME_SESSIONS, calculateIRA } from "@/lib/opnameData";
import { ScheduleOpnameModal } from "./ScheduleOpnameModal";
import { BlindCountScannerModal } from "./BlindCountScannerModal";
import { WriteOffApprovalModal } from "./WriteOffApprovalModal";

export function StockOpnameView() {
  const [sessions, setSessions] = useState<StockOpnameSession[]>(INITIAL_OPNAME_SESSIONS);
  const [activeTab, setActiveTab] = useState<"in_progress" | "pending_approval" | "completed">(
    "in_progress"
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedSessionForScanner, setSelectedSessionForScanner] =
    useState<StockOpnameSession | null>(null);
  const [selectedSessionForApproval, setSelectedSessionForApproval] =
    useState<StockOpnameSession | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  // KPI Calculations
  const nationalIRA = useMemo(() => {
    const allItems = sessions.flatMap((s) => s.items);
    return calculateIRA(allItems);
  }, [sessions]);

  const activeSessionCount = useMemo(() => {
    return sessions.filter((s) => s.status === "COUNT_1_AKTIF" || s.status === "COUNT_2_RECOUNT")
      .length;
  }, [sessions]);

  const totalVarianceIdr = useMemo(() => {
    return sessions.reduce((acc, s) => acc + Math.abs(s.totalVarianceValueIdr), 0);
  }, [sessions]);

  const lockedBinsCount = useMemo(() => {
    return sessions
      .filter((s) => s.status !== "SELESAI")
      .reduce((acc, s) => acc + (s.totalAssignedBins - s.completedBins), 0);
  }, [sessions]);

  // Tab filtering
  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        s.opnameNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.warehouseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.zone.toLowerCase().includes(searchQuery.toLowerCase());

      let matchTab = false;
      if (activeTab === "in_progress") {
        matchTab = s.status === "COUNT_1_AKTIF" || s.status === "COUNT_2_RECOUNT";
      } else if (activeTab === "pending_approval") {
        matchTab = s.status === "MENUNGGU_APPROVAL_WRITEOFF";
      } else if (activeTab === "completed") {
        matchTab = s.status === "SELESAI";
      }

      return matchSearch && matchTab;
    });
  }, [sessions, searchQuery, activeTab]);

  // Action handlers
  const handleSaveCount = (
    sessionId: string,
    itemId: string,
    physicalCartons: number,
    physicalPcs: number
  ) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const updatedItems = s.items.map((it) => {
          if (it.id !== itemId) return it;
          const varianceCartons = physicalCartons - it.systemStockCartons;
          const variancePcs = physicalPcs - it.systemStockPcs;
          const pricePerCarton = 120000;
          const varianceValueIdr = varianceCartons * pricePerCarton;
          const deviationPercent = Math.abs(varianceCartons / (it.systemStockCartons || 1)) * 100;
          const requiresRecount = deviationPercent > 2.0;

          return {
            ...it,
            count1Cartons: physicalCartons,
            count1Pcs: physicalPcs,
            count1By: "Petugas Lapangan (Counter 1)",
            finalCountPcs: physicalPcs,
            varianceCartons,
            variancePcs,
            varianceValueIdr,
            requiresRecount,
          };
        });

        const completedBins = updatedItems.filter((i) => i.count1Cartons !== undefined).length;
        const totalVarianceValueIdr = updatedItems.reduce((acc, i) => acc + i.varianceValueIdr, 0);
        const hasVariance = totalVarianceValueIdr !== 0;

        return {
          ...s,
          completedBins,
          items: updatedItems,
          totalVarianceValueIdr,
          status:
            completedBins === s.totalAssignedBins
              ? hasVariance
                ? "MENUNGGU_APPROVAL_WRITEOFF"
                : "SELESAI"
              : "COUNT_1_AKTIF",
        };
      })
    );
    showToast(`Hasil hitung fisik bin berhasil disimpan secara transaksional.`);
  };

  const handleApproveWriteOff = (sessionId: string, approverName: string) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return {
          ...s,
          status: "SELESAI",
          approvedBy: approverName,
          approvalTimestamp: "2026-11-11 14:00",
          writeOffJournalReference: `JRN-ADJ-202611-${Math.floor(1000 + Math.random() * 9000)}`,
        };
      })
    );
    showToast(`Penyesuaian stok disetujui. Buku besar diperbarui dan kunci bin rak dibuka.`);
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
        {/* Card 1: Nilai IRA */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#10B981] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Akurasi Saldo Fisik (IRA %)
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#15803D] tabular-nums">
              {nationalIRA}%
            </span>
            <span className="text-[11px] font-semibold text-[#15803D]">
              Target FMCG &gt;= 99.0%
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Persentase bin dengan saldo fisik 100% cocok
          </p>
        </div>

        {/* Card 2: Sesi Aktif */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#C2187A] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Sesi Opname Sedang Berjalan
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#1F1A24] tabular-nums">
              {activeSessionCount} Sesi
            </span>
            <span className="text-[11px] font-semibold text-[#A3115F]">
              Blind Count
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Penghitungan fisik independen di lantai
          </p>
        </div>

        {/* Card 3: Total Nilai Selisih */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#F59E0B] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Total Nilai Selisih Bulan Ini
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-[#B45309] tabular-nums truncate">
              {formatRupiah(totalVarianceIdr)}
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Menunggu otorisasi write-off bertingkat
          </p>
        </div>

        {/* Card 4: Bin Terkunci */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#C2187A] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Bin Terkunci Opname
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FDF2F8] text-[#A3115F] flex items-center justify-center font-bold">
              <Lock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#A3115F] tabular-nums">
              {lockedBinsCount} Lokasi Bin
            </span>
            <span className="text-[11px] font-semibold text-[#6B6275]">
              LOCKED_OPNAME
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Dibekukan dari Picking &amp; Putaway
          </p>
        </div>
      </div>

      {/* Main Console Box */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
        {/* Navigation Tabs Header */}
        <div className="px-6 pt-5 pb-3 border-b border-[#EBE4EA] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 bg-[#FBF5F9] p-1 rounded-xl border border-[#EBE4EA]">
            <button
              onClick={() => setActiveTab("in_progress")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "in_progress"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Sesi Berjalan (In Progress)
            </button>
            <button
              onClick={() => setActiveTab("pending_approval")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "pending_approval"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Menunggu Persetujuan (Pending Approval)
            </button>
            <button
              onClick={() => setActiveTab("completed")}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "completed"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Selesai &amp; Riwayat (Completed)
            </button>
          </div>

          {/* Primary Action Button */}
          <button
            onClick={() => setIsScheduleModalOpen(true)}
            className="px-4 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs transition-colors shadow-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>+ Jadwalkan Sesi Opname Baru</span>
          </button>
        </div>

        {/* Search Toolbar */}
        <div className="p-6 border-b border-[#EBE4EA] bg-[#FDF2F8]/30 flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#6B6275]" />
            <input
              type="text"
              placeholder="Cari Kode Sesi, Gudang, atau Lorong Rak..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#EBE4EA] bg-white text-xs placeholder:text-[#6B6275] focus:outline-none focus:border-[#C2187A]"
            />
          </div>

          <div className="text-xs text-[#6B6275] flex items-center gap-2">
            <EyeOff className="w-4 h-4 text-[#C2187A]" />
            <span>Protokol Blind Count aktif:</span>
            <strong className="text-[#1F1A24]">Angka sistem tidak ditampilkan ke pemindai</strong>
          </div>
        </div>

        {/* Tab Content List / Table */}
        <div className="p-6">
          {filteredSessions.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-[#EBE4EA] rounded-xl text-[#6B6275]">
              Tidak ada sesi opname pada antrean ini.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredSessions.map((session) => {
                const progressPercent = Math.round(
                  (session.completedBins / (session.totalAssignedBins || 1)) * 100
                );

                return (
                  <div
                    key={session.id}
                    className="p-5 rounded-2xl border border-[#EBE4EA] hover:border-[#C2187A] transition-all bg-white"
                  >
                    {/* Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EBE4EA]">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-bold text-[#A3115F]">
                          {session.opnameNumber}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            session.status === "COUNT_1_AKTIF"
                              ? "bg-[#E0F2FE] text-[#0284C7]"
                              : session.status === "MENUNGGU_APPROVAL_WRITEOFF"
                              ? "bg-[#FEF3C7] text-[#B45309]"
                              : "bg-[#DCFCE7] text-[#15803D]"
                          }`}
                        >
                          {session.status}
                        </span>
                      </div>
                      <div className="text-xs text-[#6B6275]">
                        Jadwal: <strong>{session.executionDate}</strong>
                      </div>
                    </div>

                    {/* Body Info */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 text-xs">
                      <div>
                        <span className="text-[#6B6275] block text-[11px]">Gudang &amp; Cakupan:</span>
                        <div className="font-bold text-[#1F1A24] mt-0.5">{session.warehouseName}</div>
                        <div className="text-[11px] text-[#A3115F] font-semibold">{session.zone}</div>
                      </div>

                      {/* Progress bar */}
                      <div>
                        <span className="text-[#6B6275] block text-[11px]">Progres Hitung Fisik:</span>
                        <div className="flex items-center justify-between text-xs font-bold text-[#1F1A24] mt-0.5">
                          <span>{session.completedBins} / {session.totalAssignedBins} Bin Selesai</span>
                          <span>{progressPercent}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mt-1.5">
                          <div
                            style={{ width: `${progressPercent}%` }}
                            className="h-full bg-[#C2187A] rounded-full transition-all"
                          />
                        </div>
                      </div>

                      {/* Variance & Tier */}
                      <div>
                        <span className="text-[#6B6275] block text-[11px]">Deviasi Selisih Finansial:</span>
                        <div className={`font-mono font-bold text-sm mt-0.5 ${
                          session.totalVarianceValueIdr < 0 ? "text-[#B91C1C]" : "text-[#15803D]"
                        }`}>
                          {formatRupiah(session.totalVarianceValueIdr)}
                        </div>
                        <div className="text-[10px] text-[#6B6275]">
                          Otorisasi: <strong>{session.approvalTier}</strong>
                        </div>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-3 border-t border-[#EBE4EA] flex flex-wrap items-center justify-between gap-3">
                      <div className="text-[11px] text-[#6B6275]">
                        {session.status === "SELESAI" ? (
                          <span className="text-[#15803D] font-semibold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Disetujui: {session.approvedBy} ({session.writeOffJournalReference})
                          </span>
                        ) : (
                          <span className="flex items-center gap-1.5 text-[#A3115F] font-semibold">
                            <Lock className="w-3.5 h-3.5" />
                            {session.totalAssignedBins - session.completedBins} Bin Masih Terkunci
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {session.status === "COUNT_1_AKTIF" && (
                          <button
                            type="button"
                            onClick={() => setSelectedSessionForScanner(session)}
                            className="px-4 h-8 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                          >
                            <Smartphone className="w-3.5 h-3.5" />
                            <span>Buka Scanner Blind Count</span>
                          </button>
                        )}

                        {session.status === "MENUNGGU_APPROVAL_WRITEOFF" && (
                          <button
                            type="button"
                            onClick={() => setSelectedSessionForApproval(session)}
                            className="px-4 h-8 rounded-lg bg-[#B45309] text-white hover:bg-[#92400E] font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-xs"
                          >
                            <Unlock className="w-3.5 h-3.5" />
                            <span>Tinjau Persetujuan Write-Off</span>
                          </button>
                        )}

                        {session.status === "SELESAI" && (
                          <button
                            type="button"
                            onClick={() =>
                              showToast(`Mengunduh Berita Acara Rekonsiliasi ${session.opnameNumber} (PDF A4)...`)
                            }
                            className="px-3.5 h-8 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-[#1F1A24] font-semibold text-xs transition-colors flex items-center gap-1.5"
                          >
                            <Printer className="w-3.5 h-3.5 text-[#C2187A]" />
                            <span>Unduh Berita Acara (A4)</span>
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

      {/* Modal Penjadwalan Sesi Opname Baru */}
      <ScheduleOpnameModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        onSubmit={(newSession) => {
          setSessions([newSession, ...sessions]);
          showToast(`Sesi opname ${newSession.opnameNumber} dirilis. Bin rak berhasil dikunci.`);
        }}
      />

      {/* Modal Scanner Blind Count */}
      <BlindCountScannerModal
        session={selectedSessionForScanner}
        isOpen={!!selectedSessionForScanner}
        onClose={() => setSelectedSessionForScanner(null)}
        onSaveCount={handleSaveCount}
      />

      {/* Modal Persetujuan Write-Off */}
      <WriteOffApprovalModal
        session={selectedSessionForApproval}
        isOpen={!!selectedSessionForApproval}
        onClose={() => setSelectedSessionForApproval(null)}
        onApproveWriteOff={handleApproveWriteOff}
      />
    </div>
  );
}
