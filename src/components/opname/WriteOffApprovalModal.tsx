"use client";

import React, { useState, useRef } from "react";
import {
  X,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Building2,
  Lock,
  Unlock,
  Printer,
  PenTool,
} from "lucide-react";
import { StockOpnameSession, WriteOffTier } from "@/types";

interface WriteOffApprovalModalProps {
  session: StockOpnameSession | null;
  isOpen: boolean;
  onClose: () => void;
  onApproveWriteOff: (sessionId: string, approverName: string) => void;
}

export function WriteOffApprovalModal({
  session,
  isOpen,
  onClose,
  onApproveWriteOff,
}: WriteOffApprovalModalProps) {
  if (!isOpen || !session) return null;

  const [approverName, setApproverName] = useState("Agus Santoso (Supervisor Gudang)");
  const [hasSignature, setHasSignature] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Canvas drawing handlers
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1F1A24";
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    setHasSignature(true);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleClearSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
  };

  const handleApprove = () => {
    onApproveWriteOff(session.id, approverName);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#A3115F]">
                  {session.opnameNumber}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309]">
                  Menunggu Otorisasi Write-Off
                </span>
              </div>
              <h2 className="text-base font-bold text-[#1F1A24] mt-0.5">
                Persetujuan Penyesuaian Selisih Stok &amp; Buka Kunci Bin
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {/* Summary Details */}
          <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px]">
            <div>
              <span className="text-[#6B6275] block">Gudang Cabang:</span>
              <strong className="text-[#1F1A24]">{session.warehouseName}</strong>
            </div>
            <div>
              <span className="text-[#6B6275] block">Cakupan Audit:</span>
              <strong className="text-[#1F1A24]">{session.zone}</strong>
            </div>
            <div>
              <span className="text-[#6B6275] block">Total Kerugian Selisih:</span>
              <strong className="text-[#B91C1C] font-mono text-xs">
                {formatRupiah(Math.abs(session.totalVarianceValueIdr))}
              </strong>
            </div>
            <div>
              <span className="text-[#6B6275] block">Tier Otorisasi:</span>
              <span className="inline-block px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#DCFCE7] text-[#15803D]">
                {session.approvalTier}
              </span>
            </div>
          </div>

          {/* Discrepancy Table */}
          <div className="space-y-2">
            <h4 className="font-bold text-[#1F1A24]">
              Rincian Selisih Hasil Audit Fisik (Sistem vs Realita Lapangan)
            </h4>
            <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
              <table className="w-full text-left">
                <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-bold text-[#6B6275] uppercase">
                  <tr>
                    <th className="px-3 py-2">Bin &amp; SKU</th>
                    <th className="px-3 py-2 text-right">Saldo Sistem</th>
                    <th className="px-3 py-2 text-right">Fisik Akhir</th>
                    <th className="px-3 py-2 text-right">Deviasi</th>
                    <th className="px-3 py-2 text-right">Nilai Selisih</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE4EA]">
                  {session.items
                    .filter((item) => item.varianceCartons !== 0)
                    .map((item) => (
                      <tr key={item.id} className="hover:bg-[#FDF2F8]/20">
                        <td className="px-3 py-2.5">
                          <div className="font-mono font-bold text-[#A3115F]">{item.binCode}</div>
                          <div className="text-[11px] font-bold text-[#1F1A24]">{item.skuName}</div>
                          <div className="text-[10px] text-[#6B6275]">
                            {item.rootCauseCategory || "KERUSAKAN_FISIK"}: {item.rootCauseNote || "Selisih fisik riil"}
                          </div>
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-[#6B6275]">
                          {item.systemStockCartons} Krt
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-[#1F1A24]">
                          {item.count1Cartons} Krt
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-[#B91C1C]">
                          {item.varianceCartons > 0 ? `+${item.varianceCartons}` : item.varianceCartons} Krt
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono font-bold text-[#B91C1C]">
                          {formatRupiah(item.varianceValueIdr)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Digital Signature Canvas for Approving Official */}
          <div className="p-4 rounded-xl border border-[#EBE4EA] bg-white space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-bold text-[#1F1A24] flex items-center gap-1.5">
                <PenTool className="w-3.5 h-3.5 text-[#C2187A]" />
                Tanda Tangan Digital Pejabat Berwenang *
              </label>
              <button
                type="button"
                onClick={handleClearSignature}
                className="text-[10px] text-[#A3115F] hover:underline font-semibold"
              >
                Hapus Tanda Tangan
              </button>
            </div>

            <div className="border border-dashed border-gray-300 rounded-xl bg-gray-50 flex items-center justify-center overflow-hidden">
              <canvas
                ref={canvasRef}
                width={500}
                height={120}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                className="cursor-crosshair w-full h-[120px]"
              />
            </div>
            <p className="text-[10px] text-[#6B6275]">
              Dengan menandatangani, Anda menyetujui penerbitan jurnal penyesuaian persediaan dan pembukaan kunci bin rak.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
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
            onClick={handleApprove}
            className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold transition-colors shadow-sm flex items-center gap-1.5"
          >
            <Unlock className="w-4 h-4" />
            <span>Setujui Penyesuaian Saldo &amp; Buka Kunci Bin</span>
          </button>
        </div>
      </div>
    </div>
  );
}
