"use client";

import React, { useState } from "react";
import {
  X,
  Truck,
  ArrowRight,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  Ship,
  CheckCircle2,
  Box,
  Building2,
} from "lucide-react";
import { StockHealthDOIAlertItem, STOTransportMode } from "@/types";

interface CreateSTORebalancingModalProps {
  alertItem: StockHealthDOIAlertItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (stoNumber: string) => void;
}

export function CreateSTORebalancingModal({
  alertItem,
  isOpen,
  onClose,
  onSuccess,
}: CreateSTORebalancingModalProps) {
  if (!isOpen || !alertItem) return null;

  // Calculate recommended transfer cartons to restore buffer to 21 days
  const targetDays = 21;
  const deficitDays = Math.max(0, targetDays - alertItem.doiDays);
  const neededPcs = Math.round(deficitDays * alertItem.dailyRunRatePcs);
  const pcsPerCarton = alertItem.availableStockCartons > 0
    ? Math.round(alertItem.availableStockPcs / alertItem.availableStockCartons)
    : 40;
  const recommendedCartons = Math.ceil(neededPcs / pcsPerCarton);

  const [donorWarehouseId, setDonorWarehouseId] = useState(
    alertItem.recommendedDonor?.warehouseId || "hub-18"
  );
  const [donorWarehouseName, setDonorWarehouseName] = useState(
    alertItem.recommendedDonor?.warehouseName || "DC Hub Surabaya Rungkut"
  );
  const [transferCartons, setTransferCartons] = useState(recommendedCartons);
  const [transportMode, setTransportMode] = useState<STOTransportMode>(
    alertItem.region === "Maluku-Papua" || alertItem.region === "Sulawesi"
      ? "Tol Laut Kontainer 20ft (Pelni/Meratus)"
      : "Truk FTL Tronton Darat/Ferry"
  );
  const [shippingLine, setShippingLine] = useState(
    alertItem.region === "Maluku-Papua" ? "PT Pelayaran Nasional Indonesia (Pelni)" : "PT Samudera Logistik Indonesia"
  );
  const [rebalancingReason, setRebalancingReason] = useState(
    `Rebalancing mitigasi risiko stockout nasional. DOI saat ini ${alertItem.doiDays} hari di bawah lead time ${alertItem.leadTimeDays} hari.`
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      const generatedSTONumber = `STO-2026-XISL-${Math.floor(1000 + Math.random() * 9000)}`;
      setIsSubmitting(false);
      onSuccess(generatedSTONumber);
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEE2E2] text-[#B91C1C]">
                  Rebalancing Understock Kritis
                </span>
                <span className="font-mono text-xs text-[#6B6275]">
                  {alertItem.skuCode}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#1F1A24] mt-0.5">
                Buat Permintaan STO Rebalancing Antar-Gudang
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
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {/* Diagnostic Context Alert */}
          <div className="p-4 rounded-xl bg-[#FDF2F8] border border-[#FCE7F3] space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#A3115F] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-[#C2187A]" />
                Diagnostik Ketahanan Buffer DOI
              </span>
              <span className="font-mono font-bold text-[#C2187A]">
                DOI Saat Ini: {alertItem.doiDays} Hari
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
              <div>
                <span className="text-[#6B6275] block">Gudang Kritis:</span>
                <strong className="text-[#1F1A24]">{alertItem.warehouseName}</strong>
              </div>
              <div>
                <span className="text-[#6B6275] block">Stok Fisik Tersedia:</span>
                <strong className="text-[#1F1A24]">{alertItem.availableStockCartons} Karton</strong>
              </div>
              <div>
                <span className="text-[#6B6275] block">Lead Time Armada:</span>
                <strong className="text-[#B91C1C]">{alertItem.leadTimeDays} Hari</strong>
              </div>
              <div>
                <span className="text-[#6B6275] block">Proyeksi Stockout:</span>
                <strong className="text-[#B91C1C]">{alertItem.projectedStockoutDate}</strong>
              </div>
            </div>
          </div>

          {/* Transfer Route: Donor -> Destination */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA]">
            <div>
              <label className="block text-[11px] font-bold text-[#6B6275] uppercase mb-1">
                Gudang Asal (Donor Overstock Terdekat)
              </label>
              <div className="p-3 bg-white rounded-xl border border-[#EBE4EA] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1F1A24]">{donorWarehouseName}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEF3C7] text-[#B45309]">
                    Overstock {alertItem.recommendedDonor?.donorDOI || 34.5} Hari
                  </span>
                </div>
                <p className="text-[#6B6275] text-[11px]">
                  Stok Berlebih: {alertItem.recommendedDonor?.availableOverstockCartons || 1800} Karton
                </p>
                <p className="text-[10px] text-[#A3115F] font-semibold">
                  Jarak Antar-Hub: ~{alertItem.recommendedDonor?.distanceKm || 2850} km
                </p>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#6B6275] uppercase mb-1">
                Gudang Tujuan (Penerima)
              </label>
              <div className="p-3 bg-white rounded-xl border border-[#EBE4EA] space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#1F1A24]">{alertItem.warehouseName}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C]">
                    Kritis Understock
                  </span>
                </div>
                <p className="text-[#6B6275] text-[11px]">
                  Kota: {alertItem.city} ({alertItem.region})
                </p>
                <p className="text-[10px] text-[#B91C1C] font-semibold">
                  Ambang Batas Buffer: Min 21 Hari
                </p>
              </div>
            </div>
          </div>

          {/* Transfer Quantity & Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Kuantitas Transfer (Karton)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={transferCartons}
                  onChange={(e) => setTransferCartons(Number(e.target.value))}
                  className="w-full h-10 px-3 rounded-lg border border-[#EBE4EA] font-mono text-sm font-bold focus:outline-none focus:border-[#C2187A]"
                  required
                />
                <span className="absolute right-3 top-2.5 text-[#6B6275] font-semibold text-xs">
                  Karton (~{transferCartons * pcsPerCarton} Pcs)
                </span>
              </div>
              <p className="text-[11px] text-[#6B6275] mt-1">
                Rekomendasi sistem: <strong>{recommendedCartons} Karton</strong> untuk mencapai buffer 21 hari.
              </p>
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Moda Transportasi Antarpulau
              </label>
              <select
                value={transportMode}
                onChange={(e) => setTransportMode(e.target.value as STOTransportMode)}
                className="w-full h-10 px-3 rounded-lg border border-[#EBE4EA] bg-white font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="Tol Laut Kontainer 20ft (Pelni/Meratus)">
                  Tol Laut Kontainer 20ft (Pelni/Meratus)
                </option>
                <option value="Truk FTL Tronton Darat/Ferry">
                  Truk FTL Tronton Darat/Ferry
                </option>
                <option value="Kontainer Reefer 40ft (Chilled)">
                  Kontainer Reefer 40ft (Chilled)
                </option>
              </select>
            </div>
          </div>

          {/* Shipping Line & Reason */}
          <div className="space-y-3">
            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Operator Pelayaran / Ekspedisi Logistik
              </label>
              <input
                type="text"
                value={shippingLine}
                onChange={(e) => setShippingLine(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] font-medium focus:outline-none focus:border-[#C2187A]"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Alasan Justifikasi Rebalancing (Audit Log)
              </label>
              <textarea
                value={rebalancingReason}
                onChange={(e) => setRebalancingReason(e.target.value)}
                rows={2}
                className="w-full p-2.5 rounded-lg border border-[#EBE4EA] text-xs font-medium focus:outline-none focus:border-[#C2187A]"
                required
              />
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="pt-3 border-t border-[#EBE4EA] flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275] transition-colors"
            >
              Batalkan
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold transition-colors shadow-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Memproses STO...</span>
              ) : (
                <>
                  <Ship className="w-4 h-4" />
                  <span>Kirim Permintaan STO Rebalancing</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
