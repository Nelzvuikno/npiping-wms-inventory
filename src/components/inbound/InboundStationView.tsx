"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  PackageCheck,
  Truck,
  Clock,
  Layers,
  Barcode,
  Printer,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Warehouse,
} from "lucide-react";
import { InboundShipment, MasterSKU, StorageBin, WarehouseDetail } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { PrintSSCCLabelModal } from "./PrintSSCCLabelModal";
import { PutawayGuidanceModal } from "./PutawayGuidanceModal";
import { RequestInboundASNModal } from "./RequestInboundASNModal";

interface InboundStationViewProps {
  shipments: InboundShipment[];
  onUpdateShipment: (id: string, updates: Partial<InboundShipment>) => void;
  onAddShipment: (shipment: InboundShipment) => void;
  onNavigateToEBAP?: () => void;
}

export function InboundStationView({
  shipments,
  onUpdateShipment,
  onAddShipment,
  onNavigateToEBAP,
}: InboundStationViewProps) {
  const { currentUser, activeWarehouse, warehouses, skus, bins, updateBin } = useAuth();

  const [activeTab, setActiveTab] = useState<"scheduled" | "unloading" | "completed">("unloading");
  const [selectedDockBay, setSelectedDockBay] = useState("Dock Inbound Bay 02");
  const [selectedShipmentId, setSelectedShipmentId] = useState<string>(
    shipments.find((s) => s.status === "UNLOADING")?.id || shipments[0]?.id || ""
  );

  // Modals
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isPrintSSCCOpen, setIsPrintSSCCOpen] = useState(false);
  const [isPutawayModalOpen, setIsPutawayModalOpen] = useState(false);
  const [isCompleteModalOpen, setIsCompleteModalOpen] = useState(false);

  // Scanner input state
  const [scannedBarcode, setScannedBarcode] = useState("");
  const [scanFeedback, setScanFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Live timer for active unloading
  const [elapsedSeconds, setElapsedSeconds] = useState(38 * 60 + 20); // 38m 20s

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const activeShipment = useMemo(
    () => shipments.find((s) => s.id === selectedShipmentId) || shipments[0],
    [shipments, selectedShipmentId]
  );

  const formatTimer = (totalSec: number) => {
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hours > 0) {
      return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
    }
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleStartUnloading = (shipmentId: string) => {
    onUpdateShipment(shipmentId, {
      status: "UNLOADING",
      dockBay: selectedDockBay,
      checkerName: currentUser?.fullName || "Dimas Anggara",
      unloadingStartTime: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
    });
    setSelectedShipmentId(shipmentId);
    setActiveTab("unloading");
    setElapsedSeconds(0);
    alert(`Pembongkaran dimulai di ${selectedDockBay}. Timer aktif berjalan.`);
  };

  const handleScanBarcode = (e: React.FormEvent) => {
    e.preventDefault();
    setScanFeedback(null);

    const code = scannedBarcode.trim();
    if (!code) return;

    // Check against active shipment SSCC tags or master SKU barcodes
    const matchedItem = activeShipment.items.find(
      (item) => item.ssccTags.includes(code) || item.skuCode === code
    );

    if (matchedItem || code.startsWith("(00)")) {
      // Simulate fast <= 300ms verification
      setTimeout(() => {
        const newReceivedPallets = Math.min(
          activeShipment.totalPallets,
          activeShipment.receivedPallets + 1
        );
        const newReceivedCartons = Math.min(
          activeShipment.totalCartons,
          activeShipment.receivedCartons + 40
        );

        onUpdateShipment(activeShipment.id, {
          receivedPallets: newReceivedPallets,
          receivedCartons: newReceivedCartons,
        });

        setScanFeedback({
          type: "success",
          message: `Pemindaian Valid (<= 180 ms): SSCC ${code} cocok dengan manifes ASN. Palet ke-${newReceivedPallets} terverifikasi.`,
        });
        setScannedBarcode("");
      }, 150);
    } else {
      setTimeout(() => {
        setScanFeedback({
          type: "error",
          message: `Barang Tidak Sesuai ASN: Barcode '${code}' tidak terdaftar pada manifes truk ini!`,
        });
      }, 150);
    }
  };

  const handleConfirmPutaway = (binCode: string) => {
    // Update bin status to Occupied
    const targetBin = bins.find((b) => b.binCode === binCode);
    if (targetBin) {
      updateBin(targetBin.id, {
        occupancyStatus: "Full",
        occupancyPercent: 100,
        currentPallets: 1,
        currentWeightKg: activeShipment.items[0]?.skuId === "sku-001" ? 1050 : 850,
        currentStock: {
          skuCode: activeShipment.items[0]?.skuCode || "SKU-FMCG-001",
          skuName: activeShipment.items[0]?.skuName || "Indomie Goreng",
          batchNumber: activeShipment.items[0]?.batchNumber || "BN-20241108-01",
          quantityPcs: activeShipment.items[0]?.pcsQty || 1600,
          putawayDate: new Date().toISOString().slice(0, 10),
        },
      });
    }
  };

  const handleCompleteShipment = () => {
    setIsCompleteModalOpen(true);
  };

  const handleFinishCompletion = () => {
    const duration = Math.round(elapsedSeconds / 60);
    onUpdateShipment(activeShipment.id, {
      status: "COMPLETED",
      unloadingEndTime: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      durationMinutes: duration,
    });
    setIsCompleteModalOpen(false);
    setActiveTab("completed");
    alert(`Penerimaan truk selesai. Durasi: ${duration} Menit. Status diperbarui ke COMPLETED.`);
  };

  // Progress computations
  const palletProgress = Math.round(
    (activeShipment.receivedPallets / activeShipment.totalPallets) * 100
  );

  const isCompleteEligible =
    activeShipment.receivedPallets >= activeShipment.totalPallets;

  return (
    <div className="space-y-5">
      {/* Station Dock Header Card */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#C2187A] text-white flex items-center justify-center font-bold shadow-sm">
            <PackageCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-base text-[#1F1A24]">
                Stasiun Inbound & Bongkar Truk Dermaga
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#DCFCE7] text-[#15803D]">
                Dermaga Online
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#6B6275] mt-0.5">
              <span>Lokasi: <strong className="text-[#1F1A24]">{activeWarehouse.name}</strong></span>
              <span>Pintu: <strong className="text-[#A3115F]">{selectedDockBay}</strong></span>
              <span>Checker: <strong className="text-[#1F1A24]">{currentUser?.fullName || "Dimas Anggara"}</strong></span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsRequestModalOpen(true)}
            className="h-9 px-3.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
          >
            <Truck className="w-4 h-4" />
            <span>+ Buat Request ASN Pabrik</span>
          </button>
        </div>
      </div>

      {/* 3 Tabs */}
      <div className="flex gap-2 border-b border-[#EBE4EA] pb-0 text-xs font-semibold text-[#6B6275]">
        <button
          onClick={() => setActiveTab("unloading")}
          className={`pb-3 px-4 border-b-2 flex items-center gap-2 transition-all ${
            activeTab === "unloading"
              ? "border-[#C2187A] text-[#A3115F] font-bold"
              : "border-transparent hover:text-[#1F1A24]"
          }`}
        >
          <Clock className="w-4 h-4" />
          <span>Sedang Dibongkar (Unloading Active)</span>
          <span className="px-1.5 py-0.2 rounded-full bg-[#FCE7F3] text-[#A3115F] text-[10px]">
            {shipments.filter((s) => s.status === "UNLOADING").length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("scheduled")}
          className={`pb-3 px-4 border-b-2 flex items-center gap-2 transition-all ${
            activeTab === "scheduled"
              ? "border-[#C2187A] text-[#A3115F] font-bold"
              : "border-transparent hover:text-[#1F1A24]"
          }`}
        >
          <Truck className="w-4 h-4" />
          <span>Menunggu Kedatangan (Scheduled)</span>
          <span className="px-1.5 py-0.2 rounded-full bg-gray-100 text-[#1F1A24] text-[10px]">
            {shipments.filter((s) => s.status === "SCHEDULED").length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab("completed")}
          className={`pb-3 px-4 border-b-2 flex items-center gap-2 transition-all ${
            activeTab === "completed"
              ? "border-[#C2187A] text-[#A3115F] font-bold"
              : "border-transparent hover:text-[#1F1A24]"
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Selesai Hari Ini (Completed)</span>
          <span className="px-1.5 py-0.2 rounded-full bg-emerald-50 text-emerald-800 text-[10px]">
            {shipments.filter((s) => s.status === "COMPLETED").length}
          </span>
        </button>
      </div>

      {/* TAB 1: Unloading Active Console */}
      {activeTab === "unloading" && (
        <div className="space-y-5">
          {/* Active Truck Details & Live Timer Card */}
          <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#EBE4EA]">
              <div>
                <span className="text-[11px] font-bold text-[#A3115F] uppercase tracking-wider block">
                  NOMOR DOKUMEN: {activeShipment.asnNumber}
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <h3 className="text-lg font-bold text-[#1F1A24]">
                    {activeShipment.licensePlate} ({activeShipment.vehicleType.split(" (")[0]})
                  </h3>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#DCFCE7] text-[#15803D]">
                    Proses Bongkar Aktif
                  </span>
                </div>
                <p className="text-xs text-[#6B6275]">
                  Asal: {activeShipment.plantOrigin} | Pengemudi: {activeShipment.driverName} ({activeShipment.driverPhone})
                </p>
              </div>

              {/* Big Stopwatch Timer */}
              <div className="text-right">
                <span className="text-[10px] text-[#6B6275] font-semibold block uppercase">
                  Durasi Waktu Bongkar (Live):
                </span>
                <div className="text-3xl font-extrabold text-[#1F1A24] font-mono tabular-nums tracking-wider mt-0.5">
                  {formatTimer(elapsedSeconds)}
                </div>
                <span className="text-[10px] text-[#15803D] font-bold">Target SLA: &lt; 90 Menit</span>
              </div>
            </div>

            {/* Horizontal Progress Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#1F1A24]">
                  Progres Pembongkaran Pallet & Karton:
                </span>
                <span className="font-mono font-bold text-[#A3115F] tabular-nums">
                  {activeShipment.receivedPallets} / {activeShipment.totalPallets} Pallet ({activeShipment.receivedCartons} / {activeShipment.totalCartons} Karton) - {palletProgress}%
                </span>
              </div>
              <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden border border-[#EBE4EA]">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    palletProgress >= 100
                      ? "bg-[#15803D]"
                      : palletProgress >= 50
                      ? "bg-[#C2187A]"
                      : "bg-[#1D4ED8]"
                  }`}
                  style={{ width: `${Math.min(100, palletProgress)}%` }}
                />
              </div>
            </div>

            {/* Scan Feedback Banner */}
            {scanFeedback && (
              <div
                className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold ${
                  scanFeedback.type === "success"
                    ? "bg-[#DCFCE7] border-[#86EFAC] text-[#15803D]"
                    : "bg-[#FEE2E2] border-[#FCA5A5] text-[#B91C1C]"
                }`}
              >
                {scanFeedback.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{scanFeedback.message}</span>
              </div>
            )}

            {/* Barcode Scanner Input Simulator */}
            <form onSubmit={handleScanBarcode} className="flex gap-2 pt-1">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={scannedBarcode}
                  onChange={(e) => setScannedBarcode(e.target.value)}
                  placeholder="Pindai barcode pallet tag SSCC-18 atau karton produk..."
                  className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#EBE4EA] bg-[#FBF5F9] focus:bg-white focus:border-[#C2187A] text-xs font-mono font-bold"
                />
                <Barcode className="w-4 h-4 text-[#C2187A] absolute left-3 top-3 pointer-events-none" />
              </div>

              <button
                type="submit"
                className="h-10 px-4 rounded-xl bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs transition-colors shadow-sm"
              >
                Simulasi Scan
              </button>

              <button
                type="button"
                onClick={() => setScannedBarcode("(00)189988661000000018")}
                className="h-10 px-3 rounded-xl border border-[#EBE4EA] hover:bg-gray-50 text-[11px] font-semibold text-[#6B6275]"
              >
                Preset SSCC Valid
              </button>
            </form>
          </div>

          {/* Line Items Table & Putaway Actions */}
          <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
            <div className="p-4 border-b border-[#EBE4EA] flex items-center justify-between">
              <h4 className="font-bold text-xs text-[#1F1A24]">
                Daftar Muatan Truk & Eksekusi Penempatan Rak
              </h4>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPrintSSCCOpen(true)}
                  className="h-8 px-3 rounded-lg border border-[#EBE4EA] hover:bg-[#FDF2F8] text-xs font-semibold text-[#A3115F] flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>+ Cetak SSCC Baru</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsPutawayModalOpen(true)}
                  className="h-8 px-3 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>Panduan Putaway Rak</span>
                </button>
              </div>
            </div>

            <table className="w-full text-left text-xs">
              <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase">
                <tr>
                  <th className="px-4 py-2">Kode SKU</th>
                  <th className="px-4 py-2">Nama Produk</th>
                  <th className="px-4 py-2">Nomor Batch</th>
                  <th className="px-4 py-2">Tgl Expired</th>
                  <th className="px-4 py-2">Target ASN</th>
                  <th className="px-4 py-2">Diterima Aktual</th>
                  <th className="px-4 py-2">Status Baris</th>
                  <th className="px-4 py-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4EA]">
                {activeShipment.items.map((item) => {
                  const isItemComplete = item.receivedPallets >= item.palletQty;
                  return (
                    <tr key={item.id} className="hover:bg-[#FDF2F8]/30 h-12">
                      <td className="px-4 py-2 font-mono font-bold text-[#A3115F]">
                        {item.skuCode}
                      </td>
                      <td className="px-4 py-2 font-medium text-[#1F1A24]">{item.skuName}</td>
                      <td className="px-4 py-2 font-mono">{item.batchNumber}</td>
                      <td className="px-4 py-2 font-mono">{item.expDate}</td>
                      <td className="px-4 py-2 font-mono font-bold">
                        {item.palletQty} Plt ({item.cartonQty} Ktn)
                      </td>
                      <td className="px-4 py-2 font-mono font-bold text-[#15803D]">
                        {item.receivedPallets} Plt ({item.receivedCartons} Ktn)
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            isItemComplete
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : "bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          {isItemComplete ? "Lengkap" : "Sedang Diterima"}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-right">
                        <button
                          onClick={() => setIsPutawayModalOpen(true)}
                          className="px-2.5 py-1 rounded border border-[#EBE4EA] hover:bg-[#FDF2F8] text-[11px] font-semibold text-[#1F1A24]"
                        >
                          Putaway
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Bottom Actions Footer */}
            <div className="p-4 border-t border-[#EBE4EA] bg-[#FBF5F9] flex items-center justify-between">
              <span className="text-xs text-[#6B6275]">
                Pastikan seluruh palet dan karton telah diverifikasi fisik dan di-putaway ke rak sebelum menutup ASN.
              </span>
              <div className="flex items-center gap-2">
                {onNavigateToEBAP && (
                  <button
                    onClick={onNavigateToEBAP}
                    className="px-4 h-9 rounded-lg border border-rose-300 bg-white text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
                  >
                    <ShieldAlert className="w-4 h-4 text-rose-600" />
                    <span>Terbitkan e-BAP Selisih/Rusak</span>
                  </button>
                )}
                <button
                  onClick={handleCompleteShipment}
                  className="px-5 h-9 rounded-lg bg-[#15803D] text-white hover:bg-[#166534] text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Selesaikan Penerimaan Truk</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Scheduled Queue */}
      {activeTab === "scheduled" && (
        <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
          <div className="p-4 border-b border-[#EBE4EA]">
            <h4 className="font-bold text-xs text-[#1F1A24]">
              Antrean Truk FTL Terjadwal Tiba Hari Ini
            </h4>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase">
              <tr>
                <th className="px-4 py-2">Nomor ASN</th>
                <th className="px-4 py-2">Armada & No. Polisi</th>
                <th className="px-4 py-2">Pabrik Pengirim</th>
                <th className="px-4 py-2">Muatan Pallet</th>
                <th className="px-4 py-2">Estimasi Tiba (ETA)</th>
                <th className="px-4 py-2">Supir & No. Telp</th>
                <th className="px-4 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4EA]">
              {shipments
                .filter((s) => s.status === "SCHEDULED")
                .map((s) => (
                  <tr key={s.id} className="hover:bg-[#FDF2F8]/30 h-14">
                    <td className="px-4 py-2 font-mono font-bold text-[#A3115F]">
                      {s.asnNumber}
                    </td>
                    <td className="px-4 py-2 font-bold text-[#1F1A24]">{s.licensePlate}</td>
                    <td className="px-4 py-2 font-medium">{s.plantOrigin}</td>
                    <td className="px-4 py-2 font-mono font-bold tabular-nums">
                      {s.totalPallets} Pallet ({s.totalCartons} Ktn)
                    </td>
                    <td className="px-4 py-2 font-bold text-[#C2187A]">{s.eta}</td>
                    <td className="px-4 py-2">
                      <div>{s.driverName}</div>
                      <div className="text-[10px] text-[#6B6275] font-mono">{s.driverPhone}</div>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <button
                        onClick={() => handleStartUnloading(s.id)}
                        className="px-3.5 h-8 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-[11px] shadow-xs flex items-center gap-1.5 ml-auto"
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>Mulai Bongkar</span>
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: Completed History */}
      {activeTab === "completed" && (
        <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
          <div className="p-4 border-b border-[#EBE4EA]">
            <h4 className="font-bold text-xs text-[#1F1A24]">
              Histori Pembongkaran Selesai & Evaluasi SLA Waktu Bongkar
            </h4>
          </div>

          <table className="w-full text-left text-xs">
            <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase">
              <tr>
                <th className="px-4 py-2">Nomor ASN</th>
                <th className="px-4 py-2">Armada</th>
                <th className="px-4 py-2">Dermaga & Checker</th>
                <th className="px-4 py-2">Pallet Diterima</th>
                <th className="px-4 py-2">Waktu Selesai</th>
                <th className="px-4 py-2">Durasi Bongkar</th>
                <th className="px-4 py-2 text-right">Evaluasi SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4EA]">
              {shipments
                .filter((s) => s.status === "COMPLETED")
                .map((s) => (
                  <tr key={s.id} className="hover:bg-[#FDF2F8]/30 h-14">
                    <td className="px-4 py-2 font-mono font-bold text-[#A3115F]">
                      {s.asnNumber}
                    </td>
                    <td className="px-4 py-2 font-bold text-[#1F1A24]">{s.licensePlate}</td>
                    <td className="px-4 py-2">
                      <div>{s.dockBay}</div>
                      <div className="text-[10px] text-[#6B6275]">{s.checkerName}</div>
                    </td>
                    <td className="px-4 py-2 font-mono font-bold text-[#15803D]">
                      {s.receivedPallets} / {s.totalPallets} Pallet
                    </td>
                    <td className="px-4 py-2 font-mono">{s.unloadingEndTime || "-"}</td>
                    <td className="px-4 py-2 font-bold tabular-nums">
                      {s.durationMinutes || 74} Menit
                    </td>
                    <td className="px-4 py-2 text-right">
                      <span
                        className={`px-2.5 py-1 rounded text-[10px] font-bold ${
                          (s.durationMinutes || 74) <= 90
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : "bg-[#FEE2E2] text-[#B91C1C]"
                        }`}
                      >
                        {(s.durationMinutes || 74) <= 90 ? "LULUS SLA (< 90 Menit)" : "MELEWATI BATAS SLA"}
                      </span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Completion Modal */}
      {isCompleteModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] p-6 space-y-4 text-xs">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-[#DCFCE7] text-[#15803D] mx-auto flex items-center justify-center font-bold">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1F1A24]">
                Konfirmasi Penyelesaian Pembongkaran Truk
              </h3>
              <p className="text-[#6B6275] text-[11px]">
                {activeShipment.asnNumber} ({activeShipment.licensePlate})
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#6B6275]">Total Pallet Diterima:</span>
                <span className="font-bold font-mono text-[#15803D]">
                  {activeShipment.receivedPallets} / {activeShipment.totalPallets} Pallet
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6275]">Total Karton Diterima:</span>
                <span className="font-bold font-mono text-[#15803D]">
                  {activeShipment.receivedCartons} / {activeShipment.totalCartons} Karton
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B6275]">Durasi Bongkar Aktual:</span>
                <span className="font-bold text-[#1F1A24]">
                  {Math.round(elapsedSeconds / 60)} Menit
                </span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-[#EBE4EA]">
                <span className="text-[#6B6275]">Evaluasi SLA:</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#DCFCE7] text-[#15803D]">
                  LULUS SLA (&lt; 90 Menit)
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsCompleteModalOpen(false)}
                className="flex-1 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleFinishCompletion}
                className="flex-1 h-9 rounded-lg bg-[#15803D] text-white hover:bg-[#166534] font-semibold"
              >
                Selesaikan & Tutup ASN
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print SSCC Modal */}
      <PrintSSCCLabelModal
        isOpen={isPrintSSCCOpen}
        skuName={activeShipment.items[0]?.skuName || "Indomie Goreng Spesial 85g"}
        skuCode={activeShipment.items[0]?.skuCode || "SKU-FMCG-001"}
        batchNumber={activeShipment.items[0]?.batchNumber || "BN-20241108-01"}
        expDate={activeShipment.items[0]?.expDate || "2025-11-08"}
        cartonQty={40}
        pcsQty={1600}
        onClose={() => setIsPrintSSCCOpen(false)}
        onPrinted={(tag) => {
          onUpdateShipment(activeShipment.id, {
            items: activeShipment.items.map((it, idx) =>
              idx === 0 ? { ...it, ssccTags: [...it.ssccTags, tag] } : it
            ),
          });
        }}
      />

      {/* Putaway Guidance Modal */}
      <PutawayGuidanceModal
        isOpen={isPutawayModalOpen}
        palletNumber={activeShipment.receivedPallets + 1}
        sku={skus.find((s) => s.id === activeShipment.items[0]?.skuId) || skus[0]}
        batchNumber={activeShipment.items[0]?.batchNumber || "BN-20241108-01"}
        palletGrossWeightKg={272}
        availableBins={bins.filter((b) => b.warehouseId === activeShipment.destinationWarehouseId)}
        onClose={() => setIsPutawayModalOpen(false)}
        onConfirmPutaway={handleConfirmPutaway}
      />

      {/* Request Inbound Modal */}
      <RequestInboundASNModal
        isOpen={isRequestModalOpen}
        warehouses={warehouses}
        skus={skus}
        defaultWarehouseId={activeWarehouse.id}
        onClose={() => setIsRequestModalOpen(false)}
        onSubmitASN={onAddShipment}
      />
    </div>
  );
}
