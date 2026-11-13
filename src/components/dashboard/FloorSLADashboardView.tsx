"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Truck,
  Clock,
  Layers,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Maximize2,
  Minimize2,
  RefreshCw,
  Wifi,
  WifiOff,
  Sparkles,
  Star,
  User,
  Box,
  Building2,
  FileText,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

interface InboundDockMonitor {
  id: string;
  dockName: string;
  plateNumber: string;
  driverName: string;
  vehicleType: string;
  unloadedPallets: number;
  totalPallets: number;
  startMinutesAgo: number;
  status: "NORMAL" | "WARNING" | "CRITICAL_DEMURRAGE";
}

interface OutboundDockMonitor {
  id: string;
  dockName: string;
  carrierName: string;
  destinationRoute: string;
  loadedKoli: number;
  targetKoli: number;
  cutoffTime: string;
  remainingMinutes: number;
  status: "ON_TRACK" | "APPROACHING_CUTOFF" | "DELAYED";
}

const SAMPLE_INBOUND_DOCKS: InboundDockMonitor[] = [
  {
    id: "dock-in-01",
    dockName: "DOCK INBOUND 01",
    plateNumber: "B 9410 PXT",
    driverName: "Dedi Kusnadi",
    vehicleType: "Wingbox FTL",
    unloadedPallets: 20,
    totalPallets: 24,
    startMinutesAgo: 45, // < 60 mins -> Normal (Green)
    status: "NORMAL",
  },
  {
    id: "dock-in-02",
    dockName: "DOCK INBOUND 02",
    plateNumber: "L 9821 UQ",
    driverName: "Bambang Sudarmono",
    vehicleType: "Wingbox FTL",
    unloadedPallets: 16,
    totalPallets: 24,
    startMinutesAgo: 78, // 60 - 89 mins -> Warning (Yellow)
    status: "WARNING",
  },
  {
    id: "dock-in-03",
    dockName: "DOCK INBOUND 03",
    plateNumber: "B 9188 UYT",
    driverName: "Suryanto",
    vehicleType: "Tronton Box",
    unloadedPallets: 11,
    totalPallets: 18,
    startMinutesAgo: 94, // >= 90 mins -> Critical Demurrage (Red Flashing)
    status: "CRITICAL_DEMURRAGE",
  },
  {
    id: "dock-in-04",
    dockName: "DOCK INBOUND 04",
    plateNumber: "W 8820 NA",
    driverName: "Joko Santoso",
    vehicleType: "CDD Long",
    unloadedPallets: 8,
    totalPallets: 10,
    startMinutesAgo: 32,
    status: "NORMAL",
  },
];

const SAMPLE_OUTBOUND_DOCKS: OutboundDockMonitor[] = [
  {
    id: "dock-out-01",
    dockName: "DOCK OUTBOUND 01",
    carrierName: "Npiping Fleet",
    destinationRoute: "Rute Koridor Timur (Malang)",
    loadedKoli: 180,
    targetKoli: 200,
    cutoffTime: "15:30 WIB",
    remainingMinutes: 48,
    status: "ON_TRACK",
  },
  {
    id: "dock-out-02",
    dockName: "DOCK OUTBOUND 02",
    carrierName: "J&T Cargo",
    destinationRoute: "Rute Jawa Timur Selatan (Jember)",
    loadedKoli: 85,
    targetKoli: 120,
    cutoffTime: "14:45 WIB",
    remainingMinutes: 22, // < 45 mins -> Approaching Cut-off (Yellow)
    status: "APPROACHING_CUTOFF",
  },
  {
    id: "dock-out-03",
    dockName: "DOCK OUTBOUND 03",
    carrierName: "SiCepat Cargo",
    destinationRoute: "Rute Pantura Barat (Tuban)",
    loadedKoli: 150,
    targetKoli: 150,
    cutoffTime: "16:00 WIB",
    remainingMinutes: 95,
    status: "ON_TRACK",
  },
];

const PACKER_THROUGHPUT_DATA = [
  {
    stationId: "STATION-QC-01",
    packerName: "Ahmad Junaidi (CHK-JKT-004)",
    status: "AKTIF",
    completedKoli: 384,
    koliPerHour: 64, // Top performer
    isTopPerformer: true,
  },
  {
    stationId: "STATION-QC-02",
    packerName: "Bambang Trianto (PCK-SBY-002)",
    status: "AKTIF",
    completedKoli: 342,
    koliPerHour: 57,
    isTopPerformer: false,
  },
  {
    stationId: "STATION-QC-03",
    packerName: "Dewi Lestari (PCK-SBY-003)",
    status: "AKTIF",
    completedKoli: 310,
    koliPerHour: 52,
    isTopPerformer: false,
  },
  {
    stationId: "STATION-QC-04",
    packerName: "Fajar Nugraha (PCK-SBY-004)",
    status: "ISTIRAHAT",
    completedKoli: 210,
    koliPerHour: 35, // Low (< 40)
    isTopPerformer: false,
  },
];

interface FloorSLADashboardViewProps {
  onNavigateToEBAP?: () => void;
  onNavigateToInbound?: () => void;
  onNavigateToWave?: () => void;
}

export function FloorSLADashboardView({
  onNavigateToEBAP,
  onNavigateToInbound,
  onNavigateToWave,
}: FloorSLADashboardViewProps) {
  const { activeWarehouse } = useAuth();

  // Multi-state simulation (AC E, F, G, H)
  const [viewState, setViewState] = useState<
    "NORMAL" | "EMPTY" | "SKELETON_LOADING" | "NETWORK_ERROR"
  >("NORMAL");
  const [isOffline, setIsOffline] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [assistantModalOpen, setAssistantModalOpen] = useState(false);
  const [assistantMessage, setAssistantMessage] = useState("");

  // Live timer tick
  const [currentClock, setCurrentClock] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentClock(
        `${now.toLocaleTimeString("id-ID", { hour12: false })} WIB`
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleAllocateAssistant = (dockName: string) => {
    setAssistantMessage(
      `Operator forklift cadangan (Forklift FL-04 & FL-05) berhasil diarahkan ke ${dockName} untuk mempercepat bongkar muat.`
    );
    setAssistantModalOpen(true);
  };

  // 1. SKELETON LOADING STATE (AC F - Zero Layout Shift)
  if (viewState === "SKELETON_LOADING") {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-gray-200 rounded-3xl" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="h-28 bg-gray-200 rounded-3xl" />
          <div className="h-28 bg-gray-200 rounded-3xl" />
          <div className="h-28 bg-gray-200 rounded-3xl" />
          <div className="h-28 bg-gray-200 rounded-3xl" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96 bg-gray-200 rounded-3xl" />
          <div className="h-96 bg-gray-200 rounded-3xl" />
        </div>
        <div className="text-center">
          <button
            onClick={() => setViewState("NORMAL")}
            className="text-xs text-[#C2187A] font-semibold underline"
          >
            Matikan Mode Simulasi Skeleton
          </button>
        </div>
      </div>
    );
  }

  // 2. NETWORK ERROR STATE (AC G - Error with Retry)
  if (viewState === "NETWORK_ERROR") {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center p-8 bg-white rounded-3xl border border-[#EBE4EA] shadow-card text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center">
          <WifiOff className="w-8 h-8" />
        </div>
        <div className="max-w-md">
          <h2 className="text-base font-bold text-[#1F1A24]">
            Gagal Memuat Data Telemetri Dermaga
          </h2>
          <p className="text-xs text-[#6B6275] mt-1.5 leading-relaxed">
            Server backend sedang mengalami kendala jaringan atau pemeliharaan sistem dermaga (HTTP 503 Service Unavailable).
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          <button
            onClick={() => setViewState("NORMAL")}
            className="px-5 py-2.5 rounded-xl bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-2 shadow-sm transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Coba Hubungkan Ulang (Retry)</span>
          </button>
          <button
            onClick={() => alert("Laporan tiket kendala IT #INC-8921 telah dikirim ke Tim Infrastruktur.")}
            className="px-4 py-2.5 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#6B6275] hover:bg-gray-50"
          >
            Laporkan Kendala ke Tim IT
          </button>
        </div>
      </div>
    );
  }

  // 3. EMPTY STATE (AC E - Zero Activity)
  if (viewState === "EMPTY") {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center p-8 bg-white rounded-3xl border border-[#EBE4EA] shadow-card text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center">
          <Truck className="w-8 h-8" />
        </div>
        <div className="max-w-md">
          <h2 className="text-base font-bold text-[#1F1A24]">
            Belum Ada Aktivitas Dermaga
          </h2>
          <p className="text-xs text-[#6B6275] mt-1.5 leading-relaxed">
            Seluruh pintu dermaga inbound dan outbound saat ini berada dalam kondisi kosong dan siap menerima armada baru.
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2">
          {onNavigateToInbound && (
            <button
              onClick={onNavigateToInbound}
              className="px-4 py-2.5 rounded-xl bg-[#C2187A] text-white text-xs font-semibold"
            >
              Lihat Jadwal Inbound Hari Ini
            </button>
          )}
          {onNavigateToWave && (
            <button
              onClick={onNavigateToWave}
              className="px-4 py-2.5 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#1F1A24] hover:bg-gray-50"
            >
              Buat Picking Wave Baru
            </button>
          )}
          <button
            onClick={() => setViewState("NORMAL")}
            className="text-xs text-[#6B6275] underline ml-2"
          >
            Kembali ke Data Normal
          </button>
        </div>
      </div>
    );
  }

  // 4. NORMAL ACTIVE TELEMETRY VIEW
  return (
    <div className="space-y-6">
      {/* Offline State Floating Banner (AC H) */}
      {isOffline && (
        <div className="p-3 bg-amber-500 text-white text-xs font-bold rounded-2xl flex items-center justify-between shadow-md animate-fadeIn">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 animate-pulse" />
            <span>
              Perhatian: Koneksi Jaringan Gudang Terputus. Menampilkan data cache lokal terakhir pukul {currentClock}. Sistem akan otomatis memperbarui tampilan saat koneksi pulih kembali.
            </span>
          </div>
          <button
            onClick={() => setIsOffline(false)}
            className="px-2 py-0.5 rounded bg-amber-700 text-white text-[11px] hover:bg-amber-800"
          >
            Pulihkan Koneksi
          </button>
        </div>
      )}

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-[#1F1A24]">
                Dashboard SLA Lantai &amp; Monitoring Dermaga Real-Time
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                {activeWarehouse.name}
              </span>
            </div>
            <p className="text-xs text-[#6B6275] mt-0.5">
              Live Operations Control Tower: Dock-to-Stock SLA, peringatan demurrage, dan throughput stasiun kerja
            </p>
          </div>
        </div>

        {/* Action Controls & Simulator Dropdown */}
        <div className="flex items-center gap-2.5">
          <div className="font-mono text-xs font-bold text-[#1F1A24] bg-[#FBF5F9] px-3 py-2 rounded-xl border border-[#EBE4EA]">
            {currentClock}
          </div>

          <button
            onClick={handleToggleFullscreen}
            className="p-2 rounded-xl border border-[#EBE4EA] hover:bg-[#FDF2F8] text-[#C2187A] transition-colors"
            title="Toggle Monitor TV Kiosk Full-Screen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* UI State Switcher */}
          <select
            value={viewState}
            onChange={(e) => setViewState(e.target.value as any)}
            className="h-9 px-2.5 rounded-xl border border-[#EBE4EA] bg-white text-[11px] font-semibold text-[#6B6275]"
          >
            <option value="NORMAL">State: Live Stream Normal</option>
            <option value="EMPTY">State: Dermaga Kosong (Empty)</option>
            <option value="SKELETON_LOADING">State: Skeleton Shimmer</option>
            <option value="NETWORK_ERROR">State: Gagal Jaringan (Error)</option>
          </select>

          <button
            onClick={() => setIsOffline((prev) => !prev)}
            className={`p-2 rounded-xl border text-xs font-semibold transition-colors ${
              isOffline
                ? "bg-amber-100 text-amber-800 border-amber-300"
                : "border-[#EBE4EA] text-[#6B6275] hover:bg-gray-50"
            }`}
            title="Toggle Offline Banner"
          >
            {isOffline ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 4 Primary KPI Summary Cards (AC A.1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Inbound SLA Compliance */}
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#6B6275] uppercase">
            <span>SLA Inbound Dock-to-Stock</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
              Target &gt;= 95%
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-emerald-700">
            96.4%{" "}
            <span className="text-xs font-normal text-[#6B6275]">&lt;= 90 Menit</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            27 dari 28 truk FTL selesai tepat waktu
          </div>
        </div>

        {/* Card 2: Outbound Fulfillment SLA */}
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#6B6275] uppercase">
            <span>SLA Outbound Fulfillment</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
              Target &gt;= 99%
            </span>
          </div>
          <div className="text-2xl font-bold font-mono text-[#C2187A]">
            99.2%{" "}
            <span className="text-xs font-normal text-[#6B6275]">On-Time</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Terkemas sebelum batas cut-off kurir
          </div>
        </div>

        {/* Card 3: Hourly Throughput */}
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-[#A3115F] uppercase">
            <span>Throughput Pick &amp; Pack</span>
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono text-[#1F1A24]">
            420{" "}
            <span className="text-xs font-normal text-[#6B6275]">Koli / Jam</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Akumulasi 8 meja stasiun packing aktif
          </div>
        </div>

        {/* Card 4: Dock Utilization */}
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-blue-700 uppercase">
            <span>Utilisasi Pintu Dermaga</span>
            <span className="font-mono font-bold text-blue-900">70%</span>
          </div>
          <div className="text-2xl font-bold font-mono text-blue-900">
            7 / 10{" "}
            <span className="text-xs font-normal text-[#6B6275]">Pintu Terpakai</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            4 Inbound + 3 Outbound terisi
          </div>
        </div>
      </div>

      {/* Main Live Telemetry Grid: Docks (Left 2 cols) & Alerts (Right 1 col) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Live Dock Bays Matrix (2 Cols) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Inbound Docks Matrix (AC B.1) */}
          <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#1F1A24]">
                  Dermaga Inbound Bongkar Truk (Batas SLA: 90 Menit)
                </h3>
                <p className="text-xs text-[#6B6275]">
                  Pewarnaan otomatis durasi berjalan: Hijau &lt; 60m, Kuning 60-89m, Merah Berkedip &gt;= 90m
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FDF2F8] text-[#C2187A]">
                4 Armada Bongkar Aktif
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {SAMPLE_INBOUND_DOCKS.map((dock) => {
                const isCritical = dock.status === "CRITICAL_DEMURRAGE";
                const isWarning = dock.status === "WARNING";
                const progress = Math.round((dock.unloadedPallets / dock.totalPallets) * 100);

                return (
                  <div
                    key={dock.id}
                    className={`p-4 rounded-2xl border transition-all ${
                      isCritical
                        ? "bg-rose-50/50 border-rose-300 ring-2 ring-rose-200"
                        : isWarning
                        ? "bg-amber-50/50 border-amber-300 ring-2 ring-amber-100"
                        : "bg-[#FBF5F9] border-[#EBE4EA]"
                    }`}
                  >
                    <div className="flex items-start justify-between border-b border-gray-200/60 pb-2">
                      <div>
                        <span className="text-[11px] font-bold text-[#1F1A24]">{dock.dockName}</span>
                        <div className="font-mono font-bold text-xs text-[#C2187A]">
                          {dock.plateNumber}{" "}
                          <span className="text-[10px] text-[#6B6275] font-normal">
                            ({dock.vehicleType})
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`font-mono font-black text-xs px-2 py-0.5 rounded ${
                            isCritical
                              ? "bg-rose-600 text-white animate-pulse"
                              : isWarning
                              ? "bg-amber-200 text-amber-900"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          {dock.startMinutesAgo} Menit
                        </div>
                      </div>
                    </div>

                    <div className="py-2.5 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#6B6275]">Bongkar Pallet:</span>
                        <span className="font-mono font-bold text-[#1F1A24]">
                          {dock.unloadedPallets} / {dock.totalPallets} Pallet ({progress}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                        <div
                          className={`h-full ${
                            isCritical ? "bg-rose-600" : isWarning ? "bg-amber-500" : "bg-emerald-600"
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-[#6B6275] flex items-center justify-between">
                        <span>Supir: <strong>{dock.driverName}</strong></span>
                        {isCritical && (
                          <span className="text-rose-600 font-bold uppercase">
                            ! RISIKO DEMURRAGE
                          </span>
                        )}
                      </div>
                    </div>

                    {isCritical || isWarning ? (
                      <button
                        type="button"
                        onClick={() => handleAllocateAssistant(dock.dockName)}
                        className="w-full mt-1 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold transition-colors"
                      >
                        Alokasikan Forklift Cadangan
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Outbound Docks Matrix (AC B.2) */}
          <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-3">
              <div>
                <h3 className="text-sm font-bold text-[#1F1A24]">
                  Dermaga Outbound Pemuatan Armada (Countdown Cut-Off Kurir)
                </h3>
                <p className="text-xs text-[#6B6275]">
                  Monitoring kuantitas koli termuat dan hitung mundur batas cut-off armada penjemput
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {SAMPLE_OUTBOUND_DOCKS.map((dock) => {
                const isCutoffRisk = dock.remainingMinutes < 45;
                const progress = Math.round((dock.loadedKoli / dock.targetKoli) * 100);

                return (
                  <div
                    key={dock.id}
                    className={`p-4 rounded-2xl border ${
                      isCutoffRisk
                        ? "bg-amber-50/50 border-amber-300"
                        : "bg-[#FBF5F9] border-[#EBE4EA]"
                    }`}
                  >
                    <div className="flex items-start justify-between border-b border-gray-200/60 pb-2">
                      <div>
                        <div className="text-xs font-bold text-[#1F1A24]">{dock.dockName}</div>
                        <div className="font-semibold text-[11px] text-[#C2187A]">
                          {dock.carrierName}
                        </div>
                      </div>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          isCutoffRisk ? "bg-amber-200 text-amber-900" : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        Cut-Off {dock.cutoffTime}
                      </span>
                    </div>

                    <div className="py-2 space-y-1 text-xs">
                      <div className="text-[10px] text-[#6B6275] truncate">
                        {dock.destinationRoute}
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span>{dock.loadedKoli} / {dock.targetKoli} Koli</span>
                        <span className="font-bold">{progress}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
                        <div
                          className="h-full bg-[#C2187A]"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="text-[10px] text-[#6B6275] pt-0.5 flex items-center justify-between">
                        <span>Sisa Waktu:</span>
                        <strong className="text-[#1F1A24] font-mono">
                          {dock.remainingMinutes} Menit Lagi
                        </strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Bottleneck Alert Feed & Workstations (1 Col) */}
        <div className="space-y-6">
          {/* Bottleneck Alert Feed (AC D) */}
          <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card p-6 space-y-3.5">
            <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-2.5">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <h3 className="text-xs font-bold text-[#1F1A24] uppercase tracking-wider">
                  Panel Peringatan Deviasi Kritis
                </h3>
              </div>
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            </div>

            <div className="space-y-3 text-xs">
              {/* Alert 1: Demurrage */}
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-900 text-[11px]">
                    ALERT DEMURRAGE RISK
                  </span>
                  <span className="text-[9px] font-mono text-rose-700">94 Mnt</span>
                </div>
                <p className="text-[11px] text-rose-800 leading-tight">
                  Truk Tronton di <strong>Dock Inbound 03</strong> telah berjalan 94 menit (&gt; 90 min SLA). Segera percepat putaway.
                </p>
                <button
                  type="button"
                  onClick={() => handleAllocateAssistant("Dock Inbound 03")}
                  className="w-full py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-[11px]"
                >
                  Alokasikan Bantuan
                </button>
              </div>

              {/* Alert 2: e-BAP Pending */}
              <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-900 text-[11px]">
                    ALERT e-BAP PENDING
                  </span>
                  <span className="text-[9px] font-mono text-amber-700">&gt; 30 Mnt</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-tight">
                  Dokumen Berita Acara Kerusakan <strong>BAP-INB-SBY-0001</strong> belum disetujui Supervisor lebih dari 30 menit.
                </p>
                {onNavigateToEBAP && (
                  <button
                    type="button"
                    onClick={onNavigateToEBAP}
                    className="w-full py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-[11px]"
                  >
                    Buka Dokumen e-BAP
                  </button>
                )}
              </div>

              {/* Alert 3: Cutoff Risk */}
              <div className="p-3 rounded-2xl bg-purple-50 border border-purple-200 space-y-1">
                <div className="font-bold text-purple-900 text-[11px]">
                  ALERT CUT-OFF RISK
                </div>
                <p className="text-[11px] text-purple-800 leading-tight">
                  Armada J&T Cargo di Dock Outbound 02 sisa waktu 22 menit menuju cut-off 14:45 WIB.
                </p>
              </div>
            </div>
          </div>

          {/* Workstation Productivity Table (AC C.1) */}
          <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card p-6 space-y-3">
            <div className="border-b border-[#F4EEF3] pb-2">
              <h3 className="text-xs font-bold text-[#1F1A24] uppercase tracking-wider">
                Throughput Meja Packing QC (Koli/Jam)
              </h3>
            </div>

            <div className="space-y-2 text-xs">
              {PACKER_THROUGHPUT_DATA.map((packer) => (
                <div
                  key={packer.stationId}
                  className={`p-2.5 rounded-xl border flex items-center justify-between ${
                    packer.isTopPerformer
                      ? "bg-emerald-50/60 border-emerald-300"
                      : "bg-[#FBF5F9] border-[#EBE4EA]"
                  }`}
                >
                  <div>
                    <div className="font-bold text-[#1F1A24] flex items-center gap-1">
                      <span>{packer.stationId}</span>
                      {packer.isTopPerformer && (
                        <span className="text-[10px] text-emerald-700 font-bold flex items-center gap-0.5">
                          <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                          Top
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-[#6B6275] truncate max-w-[150px]">
                      {packer.packerName}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="font-mono font-bold text-[#C2187A]">
                      {packer.koliPerHour} Koli/Jam
                    </div>
                    <div className="text-[10px] text-[#6B6275]">
                      Total: {packer.completedKoli} Koli
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Assistant Allocation Success Modal */}
      {assistantModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-[#EBE4EA] text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center font-bold">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1F1A24]">
              Bantuan Berhasil Dialokasikan
            </h3>
            <p className="text-xs text-[#6B6275] leading-relaxed">
              {assistantMessage}
            </p>
            <button
              onClick={() => setAssistantModalOpen(false)}
              className="w-full py-2.5 rounded-xl bg-[#C2187A] text-white text-xs font-semibold hover:bg-[#A3115F]"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
