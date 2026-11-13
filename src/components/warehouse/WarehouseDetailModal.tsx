"use client";

import React from "react";
import {
  X,
  Warehouse,
  MapPin,
  Truck,
  Layers,
  Activity,
  Coins,
  Box,
  Calendar,
  Phone,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { WarehouseDetail } from "@/types";

interface WarehouseDetailModalProps {
  warehouse: WarehouseDetail | null;
  isOpen: boolean;
  onClose: () => void;
  onOpenLayout: (warehouseId: string) => void;
  onOpenStockDetail?: (warehouseId: string) => void;
  onTriggerRebalancing?: (warehouseId: string) => void;
}

export function WarehouseDetailModal({
  warehouse,
  isOpen,
  onClose,
  onOpenLayout,
  onOpenStockDetail,
  onTriggerRebalancing,
}: WarehouseDetailModalProps) {
  if (!isOpen || !warehouse) return null;

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  const utilizationPercent = Math.round(
    (warehouse.usedCapacityM3 / warehouse.capacityM3) * 100
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Warehouse className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs bg-gray-100 px-2 py-0.5 rounded text-[#1F1A24]">
                  {warehouse.code}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    warehouse.operationalStatus === "Aktif Normal"
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : warehouse.operationalStatus === "Kapasitas Padat"
                      ? "bg-[#FEF3C7] text-[#B45309]"
                      : "bg-[#FEE2E2] text-[#B91C1C]"
                  }`}
                >
                  {warehouse.operationalStatus}
                </span>
              </div>
              <h2 className="text-base font-bold text-[#1F1A24] mt-0.5">
                {warehouse.name}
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
        <div className="p-6 overflow-y-auto space-y-6 text-xs flex-1">
          {/* Location & PIC details */}
          <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-[#6B6275] flex items-center gap-1.5 font-semibold mb-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#C2187A]" />
                Alamat Fisik & Koordinat:
              </span>
              <p className="text-[#1F1A24] leading-relaxed font-medium">
                {warehouse.address}
              </p>
              <p className="text-[#6B6275] font-mono text-[11px] mt-1">
                GPS: {warehouse.coordinates.lat}, {warehouse.coordinates.lng}
              </p>
            </div>

            <div className="sm:border-l sm:border-[#EBE4EA] sm:pl-4 space-y-1">
              <span className="text-[#6B6275] flex items-center gap-1.5 font-semibold">
                <Phone className="w-3.5 h-3.5 text-[#C2187A]" />
                Penanggung Jawab (PIC Regional):
              </span>
              <p className="text-sm font-bold text-[#1F1A24]">{warehouse.picName}</p>
              <p className="font-mono text-[#6B6275]">{warehouse.picPhone}</p>
              <p className="text-[11px] text-[#A3115F] font-semibold mt-1">
                Wilayah: {warehouse.region} ({warehouse.type})
              </p>
            </div>
          </div>

          {/* Key Metrics Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3.5 rounded-xl bg-white border border-[#EBE4EA] shadow-xs">
              <span className="text-[#6B6275] block text-[11px] font-semibold">
                Total Nilai Persediaan
              </span>
              <span className="text-sm font-bold text-[#1F1A24] block mt-1 truncate">
                {formatRupiah(warehouse.totalInventoryValue)}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#EBE4EA] shadow-xs">
              <span className="text-[#6B6275] block text-[11px] font-semibold">
                Total SKU Aktif
              </span>
              <span className="text-lg font-bold text-[#1F1A24] block mt-1 tabular-nums">
                {warehouse.totalActiveSkus} SKU
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#EBE4EA] shadow-xs">
              <span className="text-[#6B6275] block text-[11px] font-semibold">
                Utilisasi Ruang (m3)
              </span>
              <span
                className={`text-lg font-bold block mt-1 tabular-nums ${
                  utilizationPercent >= 90
                    ? "text-[#B91C1C]"
                    : utilizationPercent >= 80
                    ? "text-[#B45309]"
                    : "text-[#15803D]"
                }`}
              >
                {utilizationPercent}%
              </span>
              <span className="text-[10px] text-[#6B6275]">
                {warehouse.usedCapacityM3} / {warehouse.capacityM3} m3
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#EBE4EA] shadow-xs">
              <span className="text-[#6B6275] block text-[11px] font-semibold">
                Rata-rata DOI
              </span>
              <span className="text-lg font-bold text-[#A3115F] block mt-1 tabular-nums">
                {warehouse.averageDOI} Hari
              </span>
              <span className="text-[10px] text-[#6B6275]">Ketahanan Stok</span>
            </div>
          </div>

          {/* In-Transit Inbound Trucks Section */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-[#1F1A24] flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#C2187A]" />
                Armada Truk Dalam Perjalanan Menuju Gudang (In-Transit)
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#DCFCE7] text-[#15803D]">
                {warehouse.inTransitTrucks.length} Armada Bergerak
              </span>
            </h3>

            {warehouse.inTransitTrucks.length === 0 ? (
              <div className="p-6 rounded-xl border border-dashed border-[#EBE4EA] text-center text-[#6B6275]">
                Tidak ada armada truk FTL yang sedang dalam perjalanan menuju hub ini saat ini.
              </div>
            ) : (
              <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
                <table className="w-full text-left">
                  <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase">
                    <tr>
                      <th className="px-3 py-2">Nomor ASN</th>
                      <th className="px-3 py-2">No. Polisi / Armada</th>
                      <th className="px-3 py-2">Pabrik Pengirim</th>
                      <th className="px-3 py-2">Muatan</th>
                      <th className="px-3 py-2">Estimasi Tiba (ETA)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE4EA] text-[11px]">
                    {warehouse.inTransitTrucks.map((t) => (
                      <tr key={t.id} className="hover:bg-[#FDF2F8]/40">
                        <td className="px-3 py-2.5 font-mono font-bold text-[#A3115F]">
                          {t.asnNumber}
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-[#1F1A24]">
                          <div>{t.licensePlate}</div>
                          <div className="text-[10px] text-[#6B6275]">{t.driverName}</div>
                        </td>
                        <td className="px-3 py-2.5 text-[#1F1A24]">{t.plantOrigin}</td>
                        <td className="px-3 py-2.5 font-mono tabular-nums font-semibold">
                          {t.palletLoad} Pallet
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-[#15803D]">
                          {t.eta}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-[#EBE4EA] flex flex-wrap items-center justify-between gap-3 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275] transition-colors"
          >
            Tutup
          </button>
          
          <div className="flex flex-wrap items-center gap-2">
            {onOpenStockDetail && (
              <button
                type="button"
                onClick={() => {
                  onOpenStockDetail(warehouse.id);
                  onClose();
                }}
                className="px-3.5 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#1F1A24] transition-colors flex items-center gap-1.5"
              >
                <Box className="w-4 h-4 text-[#C2187A]" />
                <span>Buka Rincian Stok Gudang</span>
              </button>
            )}

            {onTriggerRebalancing && (
              <button
                type="button"
                onClick={() => {
                  onTriggerRebalancing(warehouse.id);
                  onClose();
                }}
                className="px-3.5 h-9 rounded-lg bg-[#FDF2F8] text-[#A3115F] border border-[#FCE7F3] hover:bg-[#FCE7F3] font-semibold transition-colors flex items-center gap-1.5"
              >
                <Truck className="w-4 h-4" />
                <span>Buat STO Rebalancing ke Gudang Ini</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                onOpenLayout(warehouse.id);
                onClose();
              }}
              className="px-4 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold transition-colors shadow-sm flex items-center gap-1.5"
            >
              <Layers className="w-4 h-4" />
              <span>Buka Tata Letak Rak (Layout 2D)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
