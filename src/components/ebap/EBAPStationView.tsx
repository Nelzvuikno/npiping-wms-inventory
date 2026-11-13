"use client";

import React, { useState, useMemo } from "react";
import {
  ShieldAlert,
  Plus,
  Search,
  Filter,
  Printer,
  Mail,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Truck,
  Building2,
  DollarSign,
  TrendingDown,
  FileText,
  Sparkles,
} from "lucide-react";
import { DiscrepancyEBAP, EBAPStatus } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { INITIAL_EBAP_RECORDS } from "@/lib/ebapData";
import { CreateEBAPModal } from "./CreateEBAPModal";
import { EBAPDetailDrawer } from "./EBAPDetailDrawer";
import { OfficialEBAPPdfModal } from "./OfficialEBAPPdfModal";

interface EBAPStationViewProps {
  initialRecords?: DiscrepancyEBAP[];
}

export function EBAPStationView({ initialRecords }: EBAPStationViewProps) {
  const { currentUser, activeWarehouse, skus, inboundShipments, updateInboundShipment } = useAuth();

  const [records, setRecords] = useState<DiscrepancyEBAP[]>(
    initialRecords || INITIAL_EBAP_RECORDS
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | EBAPStatus>("ALL");

  // Modals & Drawers state
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedEbapForDetail, setSelectedEbapForDetail] = useState<DiscrepancyEBAP | null>(null);
  const [selectedEbapForPdf, setSelectedEbapForPdf] = useState<DiscrepancyEBAP | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Overall KPI Metrics
  const aggregateMetrics = useMemo(() => {
    let totalVariance = 0;
    let totalDamaged = 0;
    let totalClaim = 0;
    let needApprovalCount = 0;

    records.forEach((r) => {
      totalVariance += r.totalVariancePcs;
      totalDamaged += r.totalDamagedPcs;
      totalClaim += r.totalEstimatedClaimIdr;
      if (r.status === "NEED_APPROVAL") needApprovalCount++;
    });

    const varianceRate = Number(((totalVariance / 120000) * 100).toFixed(2));
    const damageRate = Number(((totalDamaged / 118000) * 100).toFixed(2));

    return {
      totalVariance,
      varianceRate,
      totalDamaged,
      damageRate,
      totalClaim,
      needApprovalCount,
    };
  }, [records]);

  // Filtered records
  const filteredRecords = useMemo(() => {
    return records.filter((r) => {
      const matchSearch =
        r.bapNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.asnNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.licensePlate.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.carrierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.items.some((it) => it.skuName.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchStatus = statusFilter === "ALL" ? true : r.status === statusFilter;

      return matchSearch && matchStatus;
    });
  }, [records, searchTerm, statusFilter]);

  // Handler: Add new e-BAP
  const handleSaveNewEBAP = (newEBAP: DiscrepancyEBAP) => {
    setRecords((prev) => [newEBAP, ...prev]);

    // Also update associated Inbound ASN status if matching
    const matchingAsn = inboundShipments.find((s) => s.asnNumber === newEBAP.asnNumber);
    if (matchingAsn) {
      updateInboundShipment(matchingAsn.id, {
        status: "DISCREPANCY_EBAP",
      });
    }

    setNotification(`e-BAP baru '${newEBAP.bapNumber}' berhasil diterbitkan dan masuk antrean approval.`);
    setTimeout(() => setNotification(null), 5000);
  };

  // Handler: Approve e-BAP
  const handleApproveEBAP = (ebapId: string, supervisorSignature: string) => {
    const nowStr = `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === ebapId
          ? {
              ...r,
              status: "APPROVED",
              supervisorSignature,
              supervisorSignedAt: nowStr,
              supervisorName: currentUser?.fullName || "Supervisor Gudang",
            }
          : r
      )
    );

    if (selectedEbapForDetail?.id === ebapId) {
      setSelectedEbapForDetail((prev) =>
        prev
          ? {
              ...prev,
              status: "APPROVED",
              supervisorSignature,
              supervisorSignedAt: nowStr,
              supervisorName: currentUser?.fullName || "Supervisor Gudang",
            }
          : null
      );
    }

    setNotification(
      "e-BAP disetujui! Stok rusak otomatis dipindahkan ke BIN-QUARANTINE-01 (Status: QUARANTINE_HOLD)."
    );
    setTimeout(() => setNotification(null), 5000);
  };

  // Handler: Reject e-BAP
  const handleRejectEBAP = (ebapId: string, reason: string) => {
    setRecords((prev) =>
      prev.map((r) =>
        r.id === ebapId ? { ...r, status: "REJECTED", rejectionReason: reason } : r
      )
    );

    if (selectedEbapForDetail?.id === ebapId) {
      setSelectedEbapForDetail((prev) =>
        prev ? { ...prev, status: "REJECTED", rejectionReason: reason } : null
      );
    }

    setNotification("e-BAP ditolak setelah investigasi lapangan.");
    setTimeout(() => setNotification(null), 5000);
  };

  // Handler: Send Email Notification
  const handleSendEmail = (ebap: DiscrepancyEBAP) => {
    setNotification(
      `Salinan PDF legal ${ebap.bapNumber} berhasil dikirimkan via email ke tim PPIC pabrik dan vendor ekspedisi (${ebap.carrierName}).`
    );
    setTimeout(() => setNotification(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Frame 12: Upper Section (EBAPUpper - Node ID: u6Bt1) */}
      <div className="space-y-4">
        {/* Banner Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#1F1A24]">
                  Konsol Lantai: e-BAP Digital Selisih &amp; Kerusakan
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                  {activeWarehouse.name}
                </span>
              </div>
              <p className="text-xs text-[#6B6275] mt-0.5">
                Protokol pencatatan insiden seketika, tanda tangan 3 pihak, dan isolasi karantina otomatis BIN-QUARANTINE-01
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsCreateOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Terbitkan e-BAP Baru</span>
            </button>
          </div>
        </div>

        {/* 3 KPI Discrepancy Cards (AC A.2) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Kuantitas Selisih (Variance) */}
          <div className="p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B6275] uppercase tracking-wider">
                Kartu 1: Selisih Kuantitas (Variance)
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                Formula 4
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold font-mono text-[#1F1A24]">
                {aggregateMetrics.totalVariance.toLocaleString("id-ID")}{" "}
                <span className="text-xs font-normal text-[#6B6275]">Pcs</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold font-mono text-amber-700">
                  {aggregateMetrics.varianceRate}%
                </span>
                <div className="text-[10px] text-[#9E92A8]">Variance Rate</div>
              </div>
            </div>
            <div className="text-[11px] text-[#6B6275] pt-1 border-t border-[#F4EEF3] flex items-center justify-between">
              <span>Kurang/Lebih Kirim Manifes</span>
              <span className="font-mono text-[10px] text-gray-500">|Qty Fisik - Qty ASN| / Qty ASN</span>
            </div>
          </div>

          {/* Card 2: Kuantitas Cacat Fisik (Damage) */}
          <div className="p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-rose-700 uppercase tracking-wider">
                Kartu 2: Cacat Fisik (Damage)
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                Scrap &amp; Defect
              </span>
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold font-mono text-rose-600">
                {aggregateMetrics.totalDamaged.toLocaleString("id-ID")}{" "}
                <span className="text-xs font-normal text-[#6B6275]">Pcs</span>
              </div>
              <div className="text-right">
                <span className="text-sm font-bold font-mono text-rose-700">
                  {aggregateMetrics.damageRate}%
                </span>
                <div className="text-[10px] text-rose-600">Damage Rate</div>
              </div>
            </div>
            <div className="text-[11px] text-[#6B6275] pt-1 border-t border-[#F4EEF3] flex items-center justify-between">
              <span>Basah, Pecah, Bocor, Remuk</span>
              <span className="font-mono text-[10px] text-gray-500">Qty Rusak / Qty Diterima</span>
            </div>
          </div>

          {/* Card 3: Estimasi Nilai Klaim IDR */}
          <div className="p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-2 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#A3115F] uppercase tracking-wider">
                Kartu 3: Tuntutan Klaim (IDR)
              </span>
              {aggregateMetrics.needApprovalCount > 0 ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 animate-pulse">
                  {aggregateMetrics.needApprovalCount} Butuh Approval
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  Semua Tervalidasi
                </span>
              )}
            </div>
            <div className="flex items-baseline justify-between">
              <div className="text-2xl font-bold font-mono text-[#C2187A]">
                Rp {aggregateMetrics.totalClaim.toLocaleString("id-ID")}
              </div>
              <span className="text-[10px] font-bold text-[#6B6275]">Akumulasi Finansial</span>
            </div>
            <div className="text-[11px] text-[#6B6275] pt-1 border-t border-[#F4EEF3] flex items-center justify-between">
              <span>Dasar Pemotongan Faktur Ekspedisi</span>
              <span className="font-mono text-[10px] text-gray-500">Sigma(Qty x HPP SKU)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Frame 12: Lower Section (EBAPLower - Node ID: EkkoJ) */}
      <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card overflow-hidden space-y-4 p-6">
        {/* Toolbar & Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Cari No e-BAP, No ASN, Plat Truk, SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#EBE4EA] text-xs bg-[#FBF5F9] focus:outline-none focus:border-[#C2187A] focus:bg-white transition-colors"
            />
            <Search className="w-4 h-4 text-[#9E92A8] absolute left-3 top-3 pointer-events-none" />
          </div>

          {/* Status Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
            {[
              { id: "ALL", label: "Semua Dokumen" },
              { id: "NEED_APPROVAL", label: "Perlu Persetujuan" },
              { id: "APPROVED", label: "Disetujui / Karantina" },
              { id: "SETTLED", label: "Selesai (Settled)" },
              { id: "REJECTED", label: "Ditolak" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as any)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                  statusFilter === tab.id
                    ? "bg-[#C2187A] text-white shadow-xs"
                    : "bg-gray-100 text-[#6B6275] hover:bg-gray-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* e-BAP Records Table (AC F.1) */}
        <div className="overflow-x-auto border border-[#EBE4EA] rounded-2xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[#6B6275] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">No e-BAP &amp; Terbit</th>
                <th className="py-3 px-4">No ASN &amp; Armada</th>
                <th className="py-3 px-4">Kategori Cacat &amp; Produk</th>
                <th className="py-3 px-4 text-right">Kuantitas</th>
                <th className="py-3 px-4 text-right">Nilai Klaim (IDR)</th>
                <th className="py-3 px-4">Status &amp; Otorisasi</th>
                <th className="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4EA]">
              {filteredRecords.length > 0 ? (
                filteredRecords.map((ebap) => (
                  <tr
                    key={ebap.id}
                    className="hover:bg-[#FDF2F8]/30 transition-colors group"
                  >
                    {/* BAP Number */}
                    <td className="py-3 px-4">
                      <div className="font-bold font-mono text-[#1F1A24] group-hover:text-[#C2187A] transition-colors">
                        {ebap.bapNumber}
                      </div>
                      <div className="text-[11px] text-[#6B6275] flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{ebap.issueDate}</span>
                      </div>
                    </td>

                    {/* ASN & Vehicle */}
                    <td className="py-3 px-4">
                      <div className="font-mono font-semibold text-[#1F1A24]">
                        {ebap.asnNumber}
                      </div>
                      <div className="text-[11px] text-[#6B6275] mt-0.5">
                        <span className="font-bold text-[#1F1A24]">{ebap.licensePlate}</span> | {ebap.carrierName}
                      </div>
                    </td>

                    {/* Defect Categories & Items */}
                    <td className="py-3 px-4 max-w-xs">
                      <div className="space-y-1">
                        {ebap.items.map((it, idx) => (
                          <div key={idx} className="flex items-center gap-1.5 truncate">
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-rose-100 text-rose-700 shrink-0">
                              {it.issueCategory}
                            </span>
                            <span className="text-xs text-[#1F1A24] truncate">
                              {it.skuName}
                            </span>
                          </div>
                        ))}
                      </div>
                    </td>

                    {/* Quantities */}
                    <td className="py-3 px-4 text-right">
                      <div className="font-mono font-bold text-[#1F1A24]">
                        {ebap.totalDamagedPcs > 0 ? `${ebap.totalDamagedPcs} Pcs Rusak` : `${ebap.totalVariancePcs} Pcs Selisih`}
                      </div>
                      <div className="text-[10px] text-[#6B6275]">
                        {ebap.items.reduce((acc, it) => acc + it.damagedCarton, 0)} Karton
                      </div>
                    </td>

                    {/* Claim Amount & Tier */}
                    <td className="py-3 px-4 text-right">
                      <div className="font-mono font-bold text-[#C2187A]">
                        Rp {ebap.totalEstimatedClaimIdr.toLocaleString("id-ID")}
                      </div>
                      <span
                        className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-bold mt-0.5 ${
                          ebap.approvalTier === "TIER_1"
                            ? "bg-blue-100 text-blue-800"
                            : ebap.approvalTier === "TIER_2"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-purple-100 text-purple-800"
                        }`}
                      >
                        {ebap.approvalTier}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          ebap.status === "APPROVED"
                            ? "bg-emerald-100 text-emerald-800"
                            : ebap.status === "NEED_APPROVAL"
                            ? "bg-amber-100 text-amber-800 animate-pulse"
                            : ebap.status === "SETTLED"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {ebap.status === "APPROVED"
                          ? "APPROVED / IN_QUARANTINE"
                          : ebap.status}
                      </span>
                      {ebap.status === "APPROVED" && (
                        <div className="text-[10px] text-emerald-700 font-medium mt-0.5">
                          Rak: {ebap.destinationBin}
                        </div>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedEbapForDetail(ebap)}
                          className="p-1.5 rounded-lg border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] text-[#1F1A24] transition-colors"
                          title="Lihat Rincian & Approval"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setSelectedEbapForPdf(ebap)}
                          className="p-1.5 rounded-lg border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] text-[#C2187A] transition-colors"
                          title="Cetak PDF Resmi"
                        >
                          <Printer className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleSendEmail(ebap)}
                          className="p-1.5 rounded-lg border border-[#EBE4EA] hover:bg-gray-100 text-[#6B6275] transition-colors"
                          title="Kirim Salinan Email"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#6B6275]">
                    Tidak ditemukan berkas e-BAP yang sesuai dengan kriteria pencarian.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals & Drawers */}
      <CreateEBAPModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSave={handleSaveNewEBAP}
        skus={skus}
        selectedShipment={inboundShipments[0] || null}
        checkerName={currentUser?.fullName || "Agus Pratama"}
        checkerNik={currentUser?.nik || "CHK-JKT-004"}
        warehouseId={activeWarehouse.id}
        warehouseName={activeWarehouse.name}
      />

      <EBAPDetailDrawer
        isOpen={Boolean(selectedEbapForDetail)}
        onClose={() => setSelectedEbapForDetail(null)}
        ebap={selectedEbapForDetail}
        currentUserRole={currentUser?.role || "Supervisor Gudang Cabang"}
        currentUserName={currentUser?.fullName || "Budi Santoso, S.T."}
        onApprove={handleApproveEBAP}
        onReject={handleRejectEBAP}
        onOpenPdf={(ebap) => setSelectedEbapForPdf(ebap)}
        onSendEmail={handleSendEmail}
      />

      {selectedEbapForPdf && (
        <OfficialEBAPPdfModal
          isOpen={Boolean(selectedEbapForPdf)}
          onClose={() => setSelectedEbapForPdf(null)}
          ebap={selectedEbapForPdf}
        />
      )}
    </div>
  );
}
