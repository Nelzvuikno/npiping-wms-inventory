"use client";

import React, { useState } from "react";
import {
  X,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Printer,
  Mail,
  Camera,
  Layers,
  Truck,
  Building2,
  Calendar,
  AlertTriangle,
  FileText,
  User,
  ArrowRight,
} from "lucide-react";
import { DiscrepancyEBAP, RoleType } from "@/types";
import { SignaturePad } from "./SignaturePad";

interface EBAPDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  ebap: DiscrepancyEBAP | null;
  currentUserRole: RoleType;
  currentUserName: string;
  onApprove: (ebapId: string, supervisorSignature: string) => void;
  onReject: (ebapId: string, reason: string) => void;
  onOpenPdf: (ebap: DiscrepancyEBAP) => void;
  onSendEmail: (ebap: DiscrepancyEBAP) => void;
}

export function EBAPDetailDrawer({
  isOpen,
  onClose,
  ebap,
  currentUserRole,
  currentUserName,
  onApprove,
  onReject,
  onOpenPdf,
  onSendEmail,
}: EBAPDetailDrawerProps) {
  const [isApproving, setIsApproving] = useState(false);
  const [supervisorSig, setSupervisorSig] = useState("");
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  if (!isOpen || !ebap) return null;

  const canApprove =
    currentUserRole === "SuperAdmin" ||
    currentUserRole === "Supervisor Gudang Cabang" ||
    currentUserRole === "National Supply Chain Manager" ||
    currentUserRole === "Quality Control (QC) Specialist";

  const handleConfirmApproval = () => {
    const sig =
      supervisorSig ||
      "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M10 20 Q 30 35, 70 10 T 95 30' fill='none' stroke='%2315803D' stroke-width='2'/></svg>";
    onApprove(ebap.id, sig);
    setIsApproving(false);
  };

  const handleConfirmReject = () => {
    if (!rejectReason.trim()) return;
    onReject(ebap.id, rejectReason);
    setIsRejecting(false);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/50 backdrop-blur-xs flex justify-end animate-fadeIn">
      <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col border-l border-[#EBE4EA] animate-slideLeft">
        {/* Drawer Header */}
        <div className="p-6 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
                ebap.status === "APPROVED"
                  ? "bg-emerald-100 text-emerald-700"
                  : ebap.status === "NEED_APPROVAL"
                  ? "bg-amber-100 text-amber-700"
                  : ebap.status === "SETTLED"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-700"
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#1F1A24]">{ebap.bapNumber}</h2>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    ebap.status === "APPROVED"
                      ? "bg-emerald-100 text-emerald-800"
                      : ebap.status === "NEED_APPROVAL"
                      ? "bg-amber-100 text-amber-800"
                      : ebap.status === "SETTLED"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {ebap.status === "APPROVED"
                    ? "APPROVED / IN_QUARANTINE"
                    : ebap.status}
                </span>
              </div>
              <p className="text-xs text-[#6B6275]">
                Diterbitkan pada {ebap.issueDate} | Checker: {ebap.checkerName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenPdf(ebap)}
              className="p-2 rounded-xl text-[#C2187A] hover:bg-[#FDF2F8] border border-[#FCE7F3] transition-colors"
              title="Cetak PDF Resmi"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={() => onSendEmail(ebap)}
              className="p-2 rounded-xl text-[#6B6275] hover:bg-gray-100 border border-[#EBE4EA] transition-colors"
              title="Kirim Salinan Email"
            >
              <Mail className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#6B6275] hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body Scrollable */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-3 rounded-2xl bg-[#FBF5F9] border border-[#EBE4EA]">
              <div className="text-[10px] font-bold text-[#6B6275] uppercase">Selisih</div>
              <div className="text-base font-bold font-mono text-[#1F1A24] mt-0.5">
                {ebap.totalVariancePcs} Pcs
              </div>
              <div className="text-[10px] text-[#9E92A8]">Rate: {ebap.varianceRatePercent}%</div>
            </div>

            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200">
              <div className="text-[10px] font-bold text-rose-700 uppercase">Cacat Fisik</div>
              <div className="text-base font-bold font-mono text-rose-700 mt-0.5">
                {ebap.totalDamagedPcs} Pcs
              </div>
              <div className="text-[10px] text-rose-600">Rate: {ebap.damageRatePercent}%</div>
            </div>

            <div className="p-3 rounded-2xl bg-[#FDF2F8] border border-[#FCE7F3]">
              <div className="text-[10px] font-bold text-[#A3115F] uppercase">Nilai Klaim</div>
              <div className="text-base font-bold font-mono text-[#C2187A] mt-0.5">
                Rp {ebap.totalEstimatedClaimIdr.toLocaleString("id-ID")}
              </div>
              <div className="text-[10px] text-[#A3115F] font-bold">{ebap.approvalTier}</div>
            </div>
          </div>

          {/* Shipment & Carrier Specs */}
          <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] space-y-2.5 text-xs">
            <div className="font-bold text-[#1F1A24] flex items-center gap-1.5 border-b border-[#F4EEF3] pb-2">
              <Truck className="w-4 h-4 text-[#C2187A]" />
              <span>Spesifikasi Armada & Dokumen Ekspedisi</span>
            </div>
            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <div>
                <span className="text-[#6B6275]">Dokumen ASN:</span>{" "}
                <strong className="font-mono">{ebap.asnNumber}</strong>
              </div>
              <div>
                <span className="text-[#6B6275]">Surat Jalan:</span>{" "}
                <strong className="font-mono">{ebap.deliveryOrderNumber}</strong>
              </div>
              <div>
                <span className="text-[#6B6275]">Ekspedisi:</span>{" "}
                <strong>{ebap.carrierName}</strong>
              </div>
              <div>
                <span className="text-[#6B6275]">No Polisi:</span>{" "}
                <strong className="font-mono">{ebap.licensePlate}</strong>
              </div>
              <div>
                <span className="text-[#6B6275]">Nama Supir:</span>{" "}
                <strong>{ebap.driverName}</strong>
              </div>
              <div>
                <span className="text-[#6B6275]">No KTP / SIM:</span>{" "}
                <strong className="font-mono">{ebap.driverIdCard}</strong>
              </div>
              <div>
                <span className="text-[#6B6275]">Nomor Segel:</span>{" "}
                <strong className="font-mono">{ebap.sealNumber}</strong>
              </div>
              <div>
                <span className="text-[#6B6275]">Gudang Penerima:</span>{" "}
                <strong>{ebap.warehouseName}</strong>
              </div>
            </div>
          </div>

          {/* Damaged Line Items */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-[#1F1A24] uppercase tracking-wider">
              Daftar Baris Barang Bermasalah ({ebap.items.length})
            </h3>
            {ebap.items.map((item, idx) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white border border-[#EBE4EA] space-y-2.5"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs font-bold text-[#1F1A24]">{item.skuName}</div>
                    <div className="text-[10px] font-mono text-[#6B6275]">
                      {item.skuCode} | Batch: {item.batchNumber} | Exp: {item.expDate}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800">
                    {item.issueCategory}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs bg-[#FBF5F9] p-2.5 rounded-xl border border-[#F4EEF3]">
                  <div>
                    Kuantitas Cacat: <strong>{item.damagedCarton} Karton</strong> (
                    <strong>{item.totalPcs} Pcs</strong>)
                  </div>
                  <div className="font-mono font-bold text-[#C2187A]">
                    Rp {item.subtotalLossIdr.toLocaleString("id-ID")}
                  </div>
                </div>

                {item.notes && (
                  <div className="text-xs text-[#6B6275] italic">
                    Catatan: {item.notes}
                  </div>
                )}

                {/* Photos */}
                {item.photos.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="text-[11px] font-semibold text-[#1F1A24]">
                      Foto Bukti Fisik Lapangan ({item.photos.length}):
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {item.photos.map((photo, pIdx) => (
                        <div
                          key={pIdx}
                          className="w-28 h-20 rounded-xl overflow-hidden border border-gray-300 shrink-0 relative"
                        >
                          <img
                            src={photo}
                            alt="Bukti foto"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[8px] font-mono px-1 py-0.5 truncate">
                            Watermark OK
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Signatures Status */}
          <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] space-y-3">
            <h3 className="text-xs font-bold text-[#1F1A24] uppercase tracking-wider">
              Status Tanda Tangan Tiga Pihak
            </h3>
            <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-[10px] text-emerald-800 font-bold">Checker Inbound</div>
                <div className="font-semibold mt-1">{ebap.checkerName}</div>
                <div className="text-[10px] text-emerald-600 font-mono">Ditandatangani</div>
              </div>

              <div
                className={`p-2.5 rounded-xl border ${
                  ebap.driverRefused
                    ? "bg-rose-50 border-rose-200 text-rose-800"
                    : "bg-emerald-50 border-emerald-200 text-emerald-800"
                }`}
              >
                <div className="text-[10px] font-bold">Supir Ekspedisi</div>
                <div className="font-semibold mt-1">{ebap.driverName}</div>
                <div className="text-[10px] font-mono">
                  {ebap.driverRefused ? "Menolak (Saksi OK)" : "Ditandatangani"}
                </div>
              </div>

              <div
                className={`p-2.5 rounded-xl border ${
                  ebap.status === "APPROVED" || ebap.supervisorSignature
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-amber-50 border-amber-200 text-amber-800"
                }`}
              >
                <div className="text-[10px] font-bold">Supervisor Gudang</div>
                <div className="font-semibold mt-1">
                  {ebap.supervisorName || "Budi Santoso, S.T."}
                </div>
                <div className="text-[10px] font-mono">
                  {ebap.status === "APPROVED" ? "Disetujui" : "Menunggu Approval"}
                </div>
              </div>
            </div>
          </div>

          {/* Quarantine Isolation Notice */}
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Layers className="w-5 h-5 text-emerald-700 shrink-0" />
              <div>
                <div className="font-bold">Lokasi Rak Isolasi Karantina:</div>
                <div className="text-[11px] text-emerald-800">
                  Dialokasikan ke <strong>{ebap.destinationBin}</strong> (Status: <code>QUARANTINE_HOLD</code>)
                </div>
              </div>
            </div>
            <span className="px-2 py-1 rounded bg-white font-mono text-[10px] font-bold text-emerald-800 border border-emerald-300">
              Zero Commercial Allocation
            </span>
          </div>

          {/* Approval Action Form (If NEED_APPROVAL) */}
          {ebap.status === "NEED_APPROVAL" && canApprove && (
            <div className="p-5 rounded-2xl bg-[#FDF2F8] border border-[#FCE7F3] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#A3115F] uppercase tracking-wider">
                    Otorisasi &amp; Persetujuan Supervisor (AC E)
                  </h4>
                  <p className="text-[11px] text-[#6B6275]">
                    Persetujuan akan memicu perpindahan stok rusak ke rak isolasi karantina seketika.
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                  Tingkat Otorisasi: {ebap.approvalTier}
                </span>
              </div>

              {!isApproving && !isRejecting ? (
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setIsApproving(true)}
                    className="flex-1 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Setujui e-BAP &amp; Eksekusi Karantina</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRejecting(true)}
                    className="h-10 px-4 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Tolak Laporan</span>
                  </button>
                </div>
              ) : isApproving ? (
                <div className="space-y-3 bg-white p-4 rounded-xl border border-[#EBE4EA]">
                  <SignaturePad
                    label="Tanda Tangan Persetujuan Supervisor"
                    signeeName={currentUserName}
                    signeeRole={currentUserRole}
                    value={supervisorSig}
                    onChange={(sig) => setSupervisorSig(sig)}
                    required
                  />
                  <div className="flex items-center justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsApproving(false)}
                      className="px-3 py-1.5 rounded-lg border border-[#EBE4EA] text-xs text-[#6B6275]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmApproval}
                      className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Konfirmasi Persetujuan &amp; Karantina</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 bg-white p-4 rounded-xl border border-rose-200">
                  <label className="text-xs font-bold text-rose-800">
                    Alasan Penolakan e-BAP *
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Masukkan alasan investigasi penolakan klaim..."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    className="w-full p-2.5 rounded-lg border border-rose-300 text-xs focus:outline-none"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsRejecting(false)}
                      className="px-3 py-1.5 rounded-lg border border-[#EBE4EA] text-xs text-[#6B6275]"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmReject}
                      className="px-4 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-semibold"
                    >
                      Konfirmasi Tolak e-BAP
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer */}
        <div className="p-4 bg-[#FBF5F9] border-t border-[#EBE4EA] flex items-center justify-between">
          <div className="text-xs text-[#6B6275]">
            Penyesuaian <strong>Good Received</strong> ASN otomatis terkalkulasi.
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white border border-[#EBE4EA] text-xs font-semibold text-[#1F1A24] hover:bg-gray-50 transition-colors"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
