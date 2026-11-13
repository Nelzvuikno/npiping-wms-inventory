"use client";

import React, { useState } from "react";
import {
  X,
  Truck,
  Ship,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Building2,
  ShieldCheck,
  Calendar,
} from "lucide-react";
import { StockTransferOrder, STOLineItem, STOTransportMode } from "@/types";
import { ALL_38_PROVINCIAL_HUBS } from "@/lib/doiData";

interface CreateNewSTOModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newSTO: StockTransferOrder) => void;
}

const FLEET_CAPACITY_LIMITS: Record<STOTransportMode, number> = {
  "Tol Laut Kontainer 20ft (Pelni/Meratus)": 10,
  "Truk FTL Tronton Darat/Ferry": 18,
  "Kontainer Reefer 40ft (Chilled)": 21,
};

export function CreateNewSTOModal({
  isOpen,
  onClose,
  onSubmit,
}: CreateNewSTOModalProps) {
  if (!isOpen) return null;

  const generatedSTONumber = `STO-20261111-${Math.floor(1000 + Math.random() * 9000)}`;

  const [originWarehouseId, setOriginWarehouseId] = useState("hub-18"); // Surabaya
  const [destinationWarehouseId, setDestinationWarehouseId] = useState("hub-37"); // Jayapura
  const [transportMode, setTransportMode] = useState<STOTransportMode>(
    "Tol Laut Kontainer 20ft (Pelni/Meratus)"
  );
  const [shippingLine, setShippingLine] = useState("PT Pelayaran Nasional Indonesia (Pelni)");
  const [vesselOrFleetName, setVesselOrFleetName] = useState("KM Dobonsolo Voyage 26-12");
  const [containerNumber, setContainerNumber] = useState("PLNI-592011-9");
  const [sealNumber, setSealNumber] = useState("SEAL-PLN-99120");
  const [etdDate, setEtdDate] = useState("2026-11-12 16:00");
  const [etaDate, setEtaDate] = useState("2026-11-26 09:00");
  const [rebalancingReason, setRebalancingReason] = useState(
    "Rebalancing alokasi stok penyangga wilayah timur guna mencegah stockout FMCG."
  );

  // Line items
  const [items, setItems] = useState<STOLineItem[]>([
    {
      id: "sto-item-1",
      skuId: "sku-01",
      skuCode: "SKU-FMCG-001",
      skuName: "Indomie Goreng Spesial 85g",
      batchNumber: "BATCH-202610-01A",
      expDate: "2027-10-15",
      cartonQty: 480,
      pcsQty: 19200,
      weightGrossKg: 3840,
      volumeM3: 14.2,
    },
  ]);

  const originWh = ALL_38_PROVINCIAL_HUBS.find((h) => h.id === originWarehouseId);
  const destWh = ALL_38_PROVINCIAL_HUBS.find((h) => h.id === destinationWarehouseId);

  // Calculate totals
  const totalCartons = items.reduce((acc, it) => acc + it.cartonQty, 0);
  const totalPallets = Math.ceil(totalCartons / 80); // ~80 cartons per pallet
  const totalWeight = items.reduce((acc, it) => acc + it.weightGrossKg, 0);

  const maxPalletCapacity = FLEET_CAPACITY_LIMITS[transportMode] || 18;
  const isOverCapacity = totalPallets > maxPalletCapacity;

  const handleAddItem = () => {
    const newItem: STOLineItem = {
      id: `sto-item-${Date.now()}`,
      skuId: "sku-02",
      skuCode: "SKU-FMCG-002",
      skuName: "Ultra Milk UHT Cokelat 250ml",
      batchNumber: "BATCH-202610-02B",
      expDate: "2027-08-10",
      cartonQty: 240,
      pcsQty: 5760,
      weightGrossKg: 1920,
      volumeM3: 6.3,
    };
    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length <= 1) return;
    setItems(items.filter((i) => i.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (originWarehouseId === destinationWarehouseId) {
      alert("Gudang Asal dan Gudang Tujuan tidak boleh sama.");
      return;
    }
    if (isOverCapacity) {
      alert("Total muatan melebihi batas kapasitas armada terpilih.");
      return;
    }

    const newSTO: StockTransferOrder = {
      id: `sto-${Date.now()}`,
      stoNumber: generatedSTONumber,
      originWarehouseId,
      originWarehouseCode: originWh?.code || "HUB-ORIGIN",
      originWarehouseName: originWh?.name || "DC Asal",
      originCity: originWh?.city || "Kota Asal",
      destinationWarehouseId,
      destinationWarehouseCode: destWh?.code || "HUB-DEST",
      destinationWarehouseName: destWh?.name || "DC Tujuan",
      destinationCity: destWh?.city || "Kota Tujuan",
      transportMode,
      shippingLine,
      vesselOrFleetName,
      containerNumber,
      sealNumber,
      etdDate,
      etaDate,
      status: "MENUNGGU_APPROVAL",
      items,
      totalPallets,
      totalCartons,
      totalGrossWeightKg: totalWeight,
      rebalancingReason,
      createdByName: "Budi Santoso (PPIC Planner)",
    };

    onSubmit(newSTO);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Ship className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#A3115F]">
                  {generatedSTONumber}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309]">
                  Draft Permintaan STO
                </span>
              </div>
              <h2 className="text-base font-bold text-[#1F1A24] mt-0.5">
                Buat Permintaan Stock Transfer Order (STO Antarpulau)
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
          {/* Origin & Destination Warehouse Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA]">
            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Gudang Asal (Donor / Pengirim) *
              </label>
              <select
                value={originWarehouseId}
                onChange={(e) => setOriginWarehouseId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-medium focus:outline-none focus:border-[#C2187A]"
                required
              >
                {ALL_38_PROVINCIAL_HUBS.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.code} - {wh.name} ({wh.region})
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-[#6B6275] mt-1">
                Saldo berlebih: <strong>DOI {originWh?.averageDOI} Hari</strong>
              </p>
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Gudang Tujuan (Penerima) *
              </label>
              <select
                value={destinationWarehouseId}
                onChange={(e) => setDestinationWarehouseId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-medium focus:outline-none focus:border-[#C2187A]"
                required
              >
                {ALL_38_PROVINCIAL_HUBS.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.code} - {wh.name} ({wh.region})
                  </option>
                ))}
              </select>
              <p className="text-[10px] text-[#6B6275] mt-1">
                Ketahanan stok penerima: <strong>DOI {destWh?.averageDOI} Hari</strong>
              </p>
            </div>
          </div>

          {/* Transport Fleet & Carrier Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Moda Transportasi *
              </label>
              <select
                value={transportMode}
                onChange={(e) => setTransportMode(e.target.value as STOTransportMode)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="Tol Laut Kontainer 20ft (Pelni/Meratus)">
                  Tol Laut Kontainer 20ft (Maks 10 Pallet)
                </option>
                <option value="Truk FTL Tronton Darat/Ferry">
                  Truk Tronton FTL (Maks 18 Pallet)
                </option>
                <option value="Kontainer Reefer 40ft (Chilled)">
                  Kontainer 40ft (Maks 21 Pallet)
                </option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Nama Vendor Pelayaran / Ekspedisi *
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
                Nama Kapal / Identitas Truk *
              </label>
              <input
                type="text"
                value={vesselOrFleetName}
                onChange={(e) => setVesselOrFleetName(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] font-medium focus:outline-none focus:border-[#C2187A]"
                required
              />
            </div>
          </div>

          {/* Container & Seal Numbers + Schedules */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                No. Kontainer / No. Polisi *
              </label>
              <input
                type="text"
                value={containerNumber}
                onChange={(e) => setContainerNumber(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] font-mono uppercase focus:outline-none focus:border-[#C2187A]"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                No. Segel Kontainer (Seal) *
              </label>
              <input
                type="text"
                value={sealNumber}
                onChange={(e) => setSealNumber(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] font-mono uppercase focus:outline-none focus:border-[#C2187A]"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Jadwal Berangkat (ETD) *
              </label>
              <input
                type="text"
                value={etdDate}
                onChange={(e) => setEtdDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] font-medium focus:outline-none focus:border-[#C2187A]"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Target Tiba (ETA) *
              </label>
              <input
                type="text"
                value={etaDate}
                onChange={(e) => setEtaDate(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] font-medium focus:outline-none focus:border-[#C2187A]"
                required
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#1F1A24]">
                Daftar SKU &amp; Batch yang Ditransfer
              </span>
              <button
                type="button"
                onClick={handleAddItem}
                className="px-2.5 py-1 rounded-lg border border-[#C2187A] text-[#C2187A] hover:bg-[#FDF2F8] text-[11px] font-bold flex items-center gap-1 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah SKU Lain</span>
              </button>
            </div>

            <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
              <table className="w-full text-left">
                <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-bold text-[#6B6275] uppercase">
                  <tr>
                    <th className="px-3 py-2">Produk &amp; Batch</th>
                    <th className="px-3 py-2 text-right">Karton</th>
                    <th className="px-3 py-2 text-right">Pcs</th>
                    <th className="px-3 py-2 text-right">Berat (Kg)</th>
                    <th className="px-2 py-2 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE4EA]">
                  {items.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-[#FDF2F8]/30">
                      <td className="px-3 py-2">
                        <div className="font-bold text-[#1F1A24]">{item.skuName}</div>
                        <div className="text-[10px] font-mono text-[#6B6275] flex items-center gap-2">
                          <span className="text-[#A3115F]">{item.skuCode}</span>
                          <span>&bull;</span>
                          <span>{item.batchNumber}</span>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-bold text-[#1F1A24]">
                        {item.cartonQty}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-[#6B6275]">
                        {item.pcsQty.toLocaleString("id-ID")}
                      </td>
                      <td className="px-3 py-2 text-right font-mono text-[#6B6275]">
                        {item.weightGrossKg.toLocaleString("id-ID")}
                      </td>
                      <td className="px-2 py-2 text-center">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Capacity meter */}
            <div className={`p-3 rounded-xl border flex items-center justify-between ${
              isOverCapacity
                ? "bg-[#FEE2E2] border-[#EF4444] text-[#B91C1C]"
                : "bg-[#FBF5F9] border-[#EBE4EA] text-[#1F1A24]"
            }`}>
              <div className="flex items-center gap-2">
                {isOverCapacity ? (
                  <AlertTriangle className="w-4 h-4 text-[#EF4444]" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                )}
                <span className="font-semibold text-[11px]">
                  Estimasi Muatan: <strong>{totalPallets} Pallet</strong> (~{totalCartons} Karton, {totalWeight} Kg)
                </span>
              </div>
              <span className="text-[10px] font-bold">
                Kapasitas Armada: {maxPalletCapacity} Pallet {isOverCapacity && "(OVERLOAD!)"}
              </span>
            </div>
          </div>

          {/* Reason */}
          <div>
            <label className="block font-bold text-[#1F1A24] mb-1">
              Alasan Justifikasi Rebalancing (Audit SCM)
            </label>
            <textarea
              value={rebalancingReason}
              onChange={(e) => setRebalancingReason(e.target.value)}
              rows={2}
              className="w-full p-2.5 rounded-lg border border-[#EBE4EA] text-xs font-medium focus:outline-none focus:border-[#C2187A]"
              required
            />
          </div>

          {/* Footer Actions */}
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
              disabled={isOverCapacity}
              className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold transition-colors shadow-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              <Ship className="w-4 h-4" />
              <span>Ajukan Dokumen STO ke SCM Manager</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
