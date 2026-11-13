"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Layers,
  CheckCircle2,
  AlertTriangle,
  User,
  Truck,
  Package,
  Scale,
  Sparkles,
  ArrowRight,
  Boxes,
} from "lucide-react";
import { DeliveryOrder, OutboundWave, PickTaskItem, UserAccount } from "@/types";
import {
  generateWaveNumber,
  calculateSShapeRoute,
  calculateRouteEstimates,
} from "@/lib/outboundData";

interface CreateWaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  pendingDOs: DeliveryOrder[];
  activeWarehouseId: string;
  activeWarehouseName: string;
  pickers: UserAccount[];
  onCreateWave: (wave: OutboundWave, selectedDoIds: string[]) => void;
}

export function CreateWaveModal({
  isOpen,
  onClose,
  pendingDOs,
  activeWarehouseId,
  activeWarehouseName,
  pickers,
  onCreateWave,
}: CreateWaveModalProps) {
  const [selectedDoIds, setSelectedDoIds] = useState<string[]>(
    pendingDOs.slice(0, 2).map((d) => d.id)
  );
  const [maxCartonLimit, setMaxCartonLimit] = useState<number>(40);
  const [maxWeightKgLimit, setMaxWeightKgLimit] = useState<number>(500);
  const [selectedPickerId, setSelectedPickerId] = useState<string>(
    pickers[0]?.id || "usr-005"
  );
  const [errorMessage, setErrorMessage] = useState("");

  const newWaveNumber = useMemo(() => generateWaveNumber("SBY"), [isOpen]);

  const selectedDOs = useMemo(() => {
    return pendingDOs.filter((d) => selectedDoIds.includes(d.id));
  }, [pendingDOs, selectedDoIds]);

  const totalCartons = useMemo(() => {
    return selectedDOs.reduce((acc, d) => acc + d.totalCartons, 0);
  }, [selectedDOs]);

  const totalWeightKg = useMemo(() => {
    return Number(selectedDOs.reduce((acc, d) => acc + d.totalWeightKg, 0).toFixed(1));
  }, [selectedDOs]);

  if (!isOpen) return null;

  const handleToggleDO = (doId: string) => {
    setSelectedDoIds((prev) =>
      prev.includes(doId) ? prev.filter((id) => id !== doId) : [...prev, doId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDoIds.length === pendingDOs.length) {
      setSelectedDoIds([]);
    } else {
      setSelectedDoIds(pendingDOs.map((d) => d.id));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (selectedDoIds.length === 0) {
      setErrorMessage("Pilih minimal satu Delivery Order untuk dikelompokkan ke dalam wave.");
      return;
    }

    if (totalCartons > maxCartonLimit) {
      setErrorMessage(
        `Total muatan (${totalCartons} karton) melebihi batas kapasitas troli (${maxCartonLimit} karton). Kurangi pesanan terpilih.`
      );
      return;
    }

    if (totalWeightKg > maxWeightKgLimit) {
      setErrorMessage(
        `Total berat muatan (${totalWeightKg} kg) melebihi batas beban (${maxWeightKgLimit} kg).`
      );
      return;
    }

    const assignedPicker = pickers.find((p) => p.id === selectedPickerId);

    // 1. Convert DO line items into individual picking bin tasks
    const unroutedTasks: PickTaskItem[] = [];
    const sampleBins = [
      { binCode: "A-02-01-A", aisle: "A", column: 2, level: 1, position: "A" },
      { binCode: "A-05-01-B", aisle: "A", column: 5, level: 1, position: "B" },
      { binCode: "B-08-01-A", aisle: "B", column: 8, level: 1, position: "A" },
      { binCode: "B-03-01-C", aisle: "B", column: 3, level: 1, position: "C" },
      { binCode: "C-04-01-A", aisle: "C", column: 4, level: 1, position: "A" },
      { binCode: "C-11-01-B", aisle: "C", column: 11, level: 1, position: "B" },
    ];

    let binIdx = 0;
    selectedDOs.forEach((d) => {
      d.items.forEach((item) => {
        const binSlot = sampleBins[binIdx % sampleBins.length];
        binIdx++;

        unroutedTasks.push({
          id: `pt-${Date.now()}-${binIdx}`,
          stepNumber: binIdx,
          binCode: binSlot.binCode,
          aisle: binSlot.aisle,
          column: binSlot.column,
          level: binSlot.level,
          position: binSlot.position,
          skuCode: item.skuCode,
          skuName: item.skuName,
          batchNumber: item.batchNumber,
          expDate: item.expDate,
          targetCartons: item.requestedCartons,
          targetPcs: item.requestedPcs,
          pickedCartons: 0,
          isBinScanned: false,
          isSkuScanned: false,
          status: "PENDING",
        });
      });
    });

    // 2. Sort tasks using S-Shape routing
    const routedTasks = calculateSShapeRoute(unroutedTasks);
    const { estDistanceMeters, estDurationMinutes } = calculateRouteEstimates(routedTasks);

    const newWave: OutboundWave = {
      id: `wav-${Date.now()}`,
      waveNumber: newWaveNumber,
      warehouseId: activeWarehouseId,
      warehouseName: activeWarehouseName,
      assignedPickerId: selectedPickerId,
      assignedPickerName: assignedPicker?.fullName || "Picker Lantai",
      status: "PICKING_ACTIVE",
      doNumbers: selectedDOs.map((d) => d.doNumber),
      totalCartons,
      totalWeightKg,
      totalPcs: selectedDOs.reduce(
        (acc, d) => acc + d.items.reduce((sum, it) => sum + it.requestedPcs, 0),
        0
      ),
      items: routedTasks,
      currentStepIndex: 0,
      estDistanceMeters,
      estDurationMinutes,
      startedAt: `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`,
      elapsedSeconds: 0,
    };

    onCreateWave(newWave, selectedDoIds);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#1F1A24]">
                  Buat Kelompok Petik Baru (Wave Picking)
                </h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                  {newWaveNumber}
                </span>
              </div>
              <p className="text-xs text-[#6B6275]">
                Konsolidasi Delivery Order dan optimasi rute lorong rak pola huruf S (S-Shape Routing)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6275] hover:bg-white hover:text-[#1F1A24] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 font-semibold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Parameters Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#FBF5F9] border border-[#EBE4EA]">
            <div>
              <label className="block text-[11px] font-semibold text-[#1F1A24] mb-1">
                Batas Maksimal Karton *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="5"
                  max="100"
                  value={maxCartonLimit}
                  onChange={(e) => setMaxCartonLimit(parseInt(e.target.value) || 40)}
                  className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono font-bold text-xs"
                />
                <span className="absolute right-2.5 top-2 text-[10px] text-[#6B6275]">
                  Karton / Troli
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1F1A24] mb-1">
                Batas Beban Maksimal (kg) *
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="50"
                  max="1500"
                  value={maxWeightKgLimit}
                  onChange={(e) => setMaxWeightKgLimit(parseInt(e.target.value) || 500)}
                  className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono font-bold text-xs"
                />
                <span className="absolute right-2.5 top-2 text-[10px] text-[#6B6275]">
                  kg
                </span>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#1F1A24] mb-1">
                Tugaskan ke Operator Picker *
              </label>
              <select
                value={selectedPickerId}
                onChange={(e) => setSelectedPickerId(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white text-xs font-medium"
              >
                {pickers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.role})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pending DO Selection Table */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-[#1F1A24] uppercase tracking-wider">
                  Pilih Delivery Order Siap Petik ({selectedDoIds.length}/{pendingDOs.length} Terpilih)
                </h3>
              </div>
              <button
                type="button"
                onClick={handleSelectAll}
                className="text-[11px] font-semibold text-[#C2187A] hover:underline"
              >
                {selectedDoIds.length === pendingDOs.length ? "Batal Pilih Semua" : "Pilih Semua DO"}
              </button>
            </div>

            <div className="border border-[#EBE4EA] rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase">
                  <tr>
                    <th className="py-2.5 px-3 w-8">Pilih</th>
                    <th className="py-2.5 px-3">No DO &amp; Tujuan</th>
                    <th className="py-2.5 px-3">Saluran &amp; Kurir</th>
                    <th className="py-2.5 px-3 text-right">Koli (Karton)</th>
                    <th className="py-2.5 px-3 text-right">Berat (kg)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE4EA]">
                  {pendingDOs.length > 0 ? (
                    pendingDOs.map((d) => {
                      const isSelected = selectedDoIds.includes(d.id);
                      return (
                        <tr
                          key={d.id}
                          onClick={() => handleToggleDO(d.id)}
                          className={`cursor-pointer transition-colors ${
                            isSelected ? "bg-[#FDF2F8]/60" : "hover:bg-gray-50"
                          }`}
                        >
                          <td className="py-2.5 px-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {}}
                              className="rounded border-gray-300 text-[#C2187A] focus:ring-[#C2187A]"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold font-mono text-[#1F1A24]">{d.doNumber}</div>
                            <div className="text-[11px] text-[#6B6275] truncate max-w-xs">
                              {d.customerName} ({d.destinationCity})
                            </div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-gray-100 text-[#1F1A24]">
                              {d.channel}
                            </span>
                            <div className="text-[11px] text-[#6B6275] mt-0.5">{d.courier}</div>
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-[#1F1A24]">
                            {d.totalCartons} Karton
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono text-[#6B6275]">
                            {d.totalWeightKg} kg
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#6B6275]">
                        Tidak ada Delivery Order yang berstatus READY_TO_PICK saat ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Live Capacity Meter */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#FBF5F9] border border-[#EBE4EA]">
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-[#6B6275]">Utilisasi Kapasitas Karton:</span>
                <span className="font-mono font-bold text-[#1F1A24]">
                  {totalCartons} / {maxCartonLimit} Karton (
                  {Math.round((totalCartons / maxCartonLimit) * 100)}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    totalCartons > maxCartonLimit ? "bg-rose-600" : "bg-[#C2187A]"
                  }`}
                  style={{ width: `${Math.min(100, (totalCartons / maxCartonLimit) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-[#6B6275]">Utilisasi Berat Troli:</span>
                <span className="font-mono font-bold text-[#1F1A24]">
                  {totalWeightKg} / {maxWeightKgLimit} kg (
                  {Math.round((totalWeightKg / maxWeightKgLimit) * 100)}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    totalWeightKg > maxWeightKgLimit ? "bg-rose-600" : "bg-emerald-600"
                  }`}
                  style={{ width: `${Math.min(100, (totalWeightKg / maxWeightKgLimit) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          {/* S-Shape Routing Info Banner */}
          <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-600 shrink-0" />
              <span>
                Algoritma S-Shape otomatis mengurutkan lorong ganjil (A, C, E) maju dan lorong genap (B, D) mundur untuk memangkas jarak jalan kaki hingga 40%.
              </span>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EBE4EA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#6B6275]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Rilis Picking Wave ({totalCartons} Karton)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
