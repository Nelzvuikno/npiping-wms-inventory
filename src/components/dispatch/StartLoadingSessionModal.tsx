"use client";

import React, { useState } from "react";
import { X, Truck, CheckCircle2, AlertTriangle, Layers, Building2 } from "lucide-react";
import { DispatchDockBay, CourierType } from "@/types";

interface StartLoadingSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  bays: DispatchDockBay[];
  onStartSession: (sessionData: {
    bayId: string;
    truckPlate: string;
    carrierName: CourierType;
    driverName: string;
    driverPhone: string;
    destinationRoute: string;
    targetKoli: number;
    volumeM3Capacity: number;
  }) => void;
}

export function StartLoadingSessionModal({
  isOpen,
  onClose,
  bays,
  onStartSession,
}: StartLoadingSessionModalProps) {
  const availableBays = bays.filter((b) => b.status === "KOSONG");
  const defaultBayId = availableBays[0]?.bayId || bays[0]?.bayId || "DOCK-OUT-01";

  const [selectedBayId, setSelectedBayId] = useState(defaultBayId);
  const [truckPlate, setTruckPlate] = useState("L 9840 UQ");
  const [carrierName, setCarrierName] = useState<CourierType>("Npiping Fleet");
  const [driverName, setDriverName] = useState("Bambang Sudarmono");
  const [driverPhone, setDriverPhone] = useState("081234567891");
  const [destinationRoute, setDestinationRoute] = useState(
    "Rute Koridor Timur (Surabaya - Malang - Pasuruan)"
  );
  const [targetKoli, setTargetKoli] = useState<number>(200);
  const [volumeM3Capacity, setVolumeM3Capacity] = useState<number>(50.0);
  const [errorMessage, setErrorMessage] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!truckPlate.trim()) {
      setErrorMessage("Nomor polisi truk wajib diisi.");
      return;
    }
    if (!driverName.trim()) {
      setErrorMessage("Nama supir wajib diisi.");
      return;
    }
    if (targetKoli <= 0) {
      setErrorMessage("Target koli harus lebih dari 0.");
      return;
    }

    onStartSession({
      bayId: selectedBayId,
      truckPlate: truckPlate.trim().toUpperCase(),
      carrierName,
      driverName: driverName.trim(),
      driverPhone: driverPhone.trim(),
      destinationRoute,
      targetKoli,
      volumeM3Capacity,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Inisiasi Sesi Pemuatan Truk di Dermaga (AC B.2)
              </h2>
              <p className="text-xs text-[#6B6275]">
                Penugasan pintu dermaga muat dan aktivasi pemindaian anti-salah muat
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-medium">
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Pilih Pintu Dermaga Muat *
              </label>
              <select
                value={selectedBayId}
                onChange={(e) => setSelectedBayId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-xl border border-[#EBE4EA] bg-white text-xs font-semibold"
              >
                {bays.map((b) => (
                  <option key={b.bayId} value={b.bayId}>
                    {b.bayName} ({b.status})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Nomor Polisi Truk *
              </label>
              <input
                type="text"
                placeholder="Contoh: L 9840 UQ"
                value={truckPlate}
                onChange={(e) => setTruckPlate(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-[#EBE4EA] font-mono font-bold text-xs bg-white uppercase"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Mitra Ekspedisi 3PL *
              </label>
              <select
                value={carrierName}
                onChange={(e) => setCarrierName(e.target.value as any)}
                className="w-full h-9 px-2.5 rounded-xl border border-[#EBE4EA] bg-white text-xs font-medium"
              >
                <option value="Npiping Fleet">Npiping Fleet</option>
                <option value="J&T Cargo">J&T Cargo</option>
                <option value="SiCepat Cargo">SiCepat Cargo</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Kapasitas Kubikasi Truk (m3) *
              </label>
              <input
                type="number"
                min="10"
                max="100"
                value={volumeM3Capacity}
                onChange={(e) => setVolumeM3Capacity(parseFloat(e.target.value) || 45.0)}
                className="w-full h-9 px-3 rounded-xl border border-[#EBE4EA] font-mono text-xs bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Rute Distribusi Kendaraan *
            </label>
            <select
              value={destinationRoute}
              onChange={(e) => setDestinationRoute(e.target.value)}
              className="w-full h-9 px-2.5 rounded-xl border border-[#EBE4EA] bg-white text-xs font-medium"
            >
              <option value="Rute Koridor Timur (Surabaya - Malang - Pasuruan)">
                Rute Koridor Timur (Surabaya - Malang - Pasuruan)
              </option>
              <option value="Rute Jawa Timur Selatan (Surabaya - Jember - Banyuwangi)">
                Rute Jawa Timur Selatan (Surabaya - Jember - Banyuwangi)
              </option>
              <option value="Rute Pantura Barat (Surabaya - Gresik - Tuban)">
                Rute Pantura Barat (Surabaya - Gresik - Tuban)
              </option>
              <option value="Rute Mataraman (Surabaya - Madiun - Kediri)">
                Rute Mataraman (Surabaya - Madiun - Kediri)
              </option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Nama Supir Pengangkut *
              </label>
              <input
                type="text"
                value={driverName}
                onChange={(e) => setDriverName(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-[#EBE4EA] text-xs bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                No Telepon Supir *
              </label>
              <input
                type="text"
                value={driverPhone}
                onChange={(e) => setDriverPhone(e.target.value)}
                className="w-full h-9 px-3 rounded-xl border border-[#EBE4EA] font-mono text-xs bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#1F1A24] mb-1">
              Target Jumlah Koli Muatan (Karton) *
            </label>
            <input
              type="number"
              min="1"
              max="1000"
              value={targetKoli}
              onChange={(e) => setTargetKoli(parseInt(e.target.value) || 200)}
              className="w-full h-9 px-3 rounded-xl border border-[#EBE4EA] font-mono font-bold text-xs bg-white"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-[#EBE4EA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#6B6275]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Buka Sesi Pemuatan (Dock Aktif)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
