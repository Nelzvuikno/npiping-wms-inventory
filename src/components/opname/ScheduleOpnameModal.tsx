"use client";

import React, { useState } from "react";
import {
  X,
  Calendar,
  Lock,
  Layers,
  CheckCircle2,
  AlertTriangle,
  Building2,
  Users,
  ShieldCheck,
  EyeOff,
} from "lucide-react";
import { StockOpnameSession, BlindCountItem } from "@/types";
import { ALL_38_PROVINCIAL_HUBS } from "@/lib/doiData";

interface ScheduleOpnameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newSession: StockOpnameSession) => void;
}

export function ScheduleOpnameModal({
  isOpen,
  onClose,
  onSubmit,
}: ScheduleOpnameModalProps) {
  if (!isOpen) return null;

  const generatedCode = `OPN-SBY-20261111-${Math.floor(1000 + Math.random() * 9000)}`;

  const [warehouseId, setWarehouseId] = useState("hub-18");
  const [opnameType, setOpnameType] = useState("Cycle Count Berkala (Per Lorong / Zona Rak)");
  const [scopeAisles, setScopeAisles] = useState<string[]>(["Lorong A", "Lorong B"]);
  const [isBlindCount, setIsBlindCount] = useState(true);
  const [counter1, setCounter1] = useState("Rian Hidayat (Checker Inbound)");
  const [counter2, setCounter2] = useState("Doni Pratama (Picker / Packer)");
  const [executionDate, setExecutionDate] = useState("2026-11-12 08:30");

  const selectedWh = ALL_38_PROVINCIAL_HUBS.find((h) => h.id === warehouseId);

  const toggleAisle = (aisle: string) => {
    if (scopeAisles.includes(aisle)) {
      if (scopeAisles.length > 1) {
        setScopeAisles(scopeAisles.filter((a) => a !== aisle));
      }
    } else {
      setScopeAisles([...scopeAisles, aisle]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const sampleItems: BlindCountItem[] = [
      {
        id: `bci-${Date.now()}-1`,
        binCode: "A-01-01-A",
        skuId: "sku-01",
        skuCode: "SKU-FMCG-001",
        skuName: "Indomie Goreng Spesial 85g",
        batchNumber: "BATCH-202610-01A",
        systemStockCartons: 80,
        systemStockPcs: 3200,
        varianceCartons: 0,
        variancePcs: 0,
        varianceValueIdr: 0,
        requiresRecount: false,
      },
      {
        id: `bci-${Date.now()}-2`,
        binCode: "A-01-02-B",
        skuId: "sku-02",
        skuCode: "SKU-FMCG-002",
        skuName: "Ultra Milk UHT Cokelat 250ml",
        batchNumber: "BATCH-202610-02A",
        systemStockCartons: 64,
        systemStockPcs: 1536,
        varianceCartons: 0,
        variancePcs: 0,
        varianceValueIdr: 0,
        requiresRecount: false,
      },
      {
        id: `bci-${Date.now()}-3`,
        binCode: "A-02-01-A",
        skuId: "sku-04",
        skuCode: "SKU-FMCG-004",
        skuName: "Bimoli Minyak Goreng Klasik Pouch 2L",
        batchNumber: "BATCH-202609-04A",
        systemStockCartons: 40,
        systemStockPcs: 240,
        varianceCartons: 0,
        variancePcs: 0,
        varianceValueIdr: 0,
        requiresRecount: false,
      },
    ];

    const newSession: StockOpnameSession = {
      id: `opn-${Date.now()}`,
      opnameNumber: generatedCode,
      warehouseId,
      warehouseName: selectedWh?.name || "DC Hub Surabaya Rungkut",
      zone: `${scopeAisles.join(", ")} - Zona Fast/Slow Moving`,
      executionDate,
      status: "COUNT_1_AKTIF",
      totalAssignedBins: scopeAisles.length * 8,
      completedBins: 0,
      items: sampleItems,
      totalVarianceValueIdr: 0,
      approvalTier: "TIER_1_SUPERVISOR",
    };

    onSubmit(newSession);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold text-[#A3115F]">
                  {generatedCode}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E0F2FE] text-[#0284C7]">
                  Jadwal Audit Fisik
                </span>
              </div>
              <h2 className="text-base font-bold text-[#1F1A24] mt-0.5">
                Jadwalkan Sesi Stock Opname &amp; Audit Fisik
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {/* Warehouse & Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Gudang Cabang Distribusi *
              </label>
              <select
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-medium focus:outline-none focus:border-[#C2187A]"
                required
              >
                {ALL_38_PROVINCIAL_HUBS.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.code} - {wh.name} ({wh.region})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Tipe Pelaksanaan Opname *
              </label>
              <select
                value={opnameType}
                onChange={(e) => setOpnameType(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="Cycle Count Berkala (Per Lorong / Zona Rak)">
                  Cycle Count Berkala (Per Lorong / Zona Rak)
                </option>
                <option value="Kategori SKU Spesifik (Per Kategori Produk)">
                  Kategori SKU Spesifik (Per Kategori Produk)
                </option>
                <option value="Audit Menyeluruh (Wall-to-Wall Full Opname)">
                  Audit Menyeluruh (Wall-to-Wall Full Opname)
                </option>
              </select>
            </div>
          </div>

          {/* Scope selection */}
          <div className="space-y-2 p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA]">
            <label className="block font-bold text-[#1F1A24]">
              Cakupan Lorong Rak yang Diaudit (Otomatis Dikunci LOCKED_OPNAME) *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {["Lorong A", "Lorong B", "Lorong C", "Lorong D"].map((aisle) => {
                const isSelected = scopeAisles.includes(aisle);
                return (
                  <button
                    key={aisle}
                    type="button"
                    onClick={() => toggleAisle(aisle)}
                    className={`p-2.5 rounded-xl border text-center transition-all ${
                      isSelected
                        ? "bg-[#C2187A] text-white border-[#C2187A] font-bold shadow-xs"
                        : "bg-white text-[#6B6275] border-[#EBE4EA] hover:border-[#C2187A]"
                    }`}
                  >
                    <div className="text-xs">{aisle}</div>
                    <div className="text-[10px] opacity-80">8 Kolom &bull; 3 Level</div>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-[#A3115F] font-semibold mt-1">
              Penguncian transaksional aktif: Picking &amp; Putaway diblokir pada lorong terpilih.
            </p>
          </div>

          {/* Blind Count Guarantee */}
          <div className="p-3.5 rounded-xl bg-[#FDF2F8] border border-[#FCE7F3] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <EyeOff className="w-5 h-5 text-[#C2187A]" />
              <div>
                <strong className="text-[#A3115F] block text-xs">
                  Protokol Blind Count (Wajib Aktif)
                </strong>
                <span className="text-[11px] text-[#6B6275]">
                  Angka saldo sistem DILARANG tampil di layar scanner operator lantai
                </span>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isBlindCount}
              readOnly
              className="w-4 h-4 accent-[#C2187A] rounded cursor-not-allowed"
            />
          </div>

          {/* Assigned Counters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Petugas Penghitung Utama (Counter 1) *
              </label>
              <select
                value={counter1}
                onChange={(e) => setCounter1(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="Rian Hidayat (Checker Inbound)">
                  Rian Hidayat (Checker Inbound)
                </option>
                <option value="Ahmad Fauzi (Checker Inbound)">
                  Ahmad Fauzi (Checker Inbound)
                </option>
                <option value="M. Yusuf (Checker Inbound)">
                  M. Yusuf (Checker Inbound)
                </option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-[#1F1A24] mb-1">
                Petugas Hitung Ulang Independen (Counter 2) *
              </label>
              <select
                value={counter2}
                onChange={(e) => setCounter2(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="Doni Pratama (Picker / Packer)">
                  Doni Pratama (Picker / Packer)
                </option>
                <option value="Budi Santoso (Supervisor Lantai)">
                  Budi Santoso (Supervisor Lantai)
                </option>
                <option value="Agus Santoso (QC Specialist)">
                  Agus Santoso (QC Specialist)
                </option>
              </select>
            </div>
          </div>

          {/* Execution Time */}
          <div>
            <label className="block font-bold text-[#1F1A24] mb-1">
              Jadwal Mulai Audit Lantai *
            </label>
            <input
              type="text"
              value={executionDate}
              onChange={(e) => setExecutionDate(e.target.value)}
              className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] font-medium focus:outline-none focus:border-[#C2187A]"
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
              className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold transition-colors shadow-sm flex items-center gap-1.5"
            >
              <Lock className="w-4 h-4" />
              <span>Rilis Jadwal &amp; Kunci Bin Rak (LOCKED_OPNAME)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
