"use client";

import React, { useState, useMemo } from "react";
import {
  Send,
  Truck,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Smartphone,
  Printer,
  ShieldCheck,
  Building2,
  Sparkles,
  MapPin,
  TrendingUp,
  FileText,
  Boxes,
} from "lucide-react";
import {
  DispatchDockBay,
  DispatchManifest,
  CourierType,
} from "@/types";
import { useAuth } from "@/context/AuthContext";
import {
  INITIAL_DOCK_BAYS,
  INITIAL_DISPATCH_MANIFESTS,
  calculateFTLVolumeStatus,
  generateManifestNumber,
  generateGatePassNumber,
} from "@/lib/dispatchData";
import { StartLoadingSessionModal } from "./StartLoadingSessionModal";
import { TruckLoadingScanModal } from "./TruckLoadingScanModal";
import { CrossDockingModal } from "./CrossDockingModal";
import { OfficialManifestModal } from "./OfficialManifestModal";
import { GatePassModal } from "./GatePassModal";

export function DispatchStationView() {
  const { currentUser, activeWarehouse } = useAuth();

  const [bays, setBays] = useState<DispatchDockBay[]>(INITIAL_DOCK_BAYS);
  const [manifests, setManifests] = useState<DispatchManifest[]>(
    INITIAL_DISPATCH_MANIFESTS
  );

  // Modals state
  const [isStartSessionOpen, setIsStartSessionOpen] = useState(false);
  const [selectedBayForScan, setSelectedBayForScan] = useState<DispatchDockBay | null>(null);
  const [isCrossDockOpen, setIsCrossDockOpen] = useState(false);
  const [selectedManifestForView, setSelectedManifestForView] = useState<DispatchManifest | null>(null);
  const [selectedManifestForGatePass, setSelectedManifestForGatePass] = useState<DispatchManifest | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Operational KPI Metrics (AC A.1)
  const metrics = useMemo(() => {
    let totalLoadedToday = 1480;
    let activeTrucksCount = 0;

    bays.forEach((b) => {
      if (b.status === "MEMUAT" || b.status === "SELESAI") {
        activeTrucksCount++;
      }
    });

    return {
      readyToLoadKoli: 240,
      totalLoadedToday,
      loadingAccuracyPercent: 99.9,
      activeTrucksCount,
    };
  }, [bays]);

  // Handler: Start loading session
  const handleStartSession = (sessionData: {
    bayId: string;
    truckPlate: string;
    carrierName: CourierType;
    driverName: string;
    driverPhone: string;
    destinationRoute: string;
    targetKoli: number;
    volumeM3Capacity: number;
  }) => {
    setBays((prev) =>
      prev.map((b) =>
        b.bayId === sessionData.bayId
          ? {
              ...b,
              status: "MEMUAT",
              truckPlate: sessionData.truckPlate,
              carrierName: sessionData.carrierName,
              driverName: sessionData.driverName,
              driverPhone: sessionData.driverPhone,
              destinationRoute: sessionData.destinationRoute,
              targetKoli: sessionData.targetKoli,
              loadedKoli: 0,
              volumeM3Capacity: sessionData.volumeM3Capacity,
              usedVolumeM3: 0,
              activeSessionId: `sess-${Date.now()}`,
            }
          : b
      )
    );

    setNotification(
      `Sesi muat di ${sessionData.bayId} berhasil dibuka untuk truk ${sessionData.truckPlate} (${sessionData.carrierName}).`
    );
    setTimeout(() => setNotification(null), 5000);
  };

  // Handler: Update bay from scan
  const handleUpdateBay = (updatedBay: DispatchDockBay) => {
    setBays((prev) =>
      prev.map((b) => (b.bayId === updatedBay.bayId ? updatedBay : b))
    );
    if (selectedBayForScan?.bayId === updatedBay.bayId) {
      setSelectedBayForScan(updatedBay);
    }
  };

  // Handler: Proceed to Manifest
  const handleProceedToManifest = (completedBay: DispatchDockBay) => {
    const manifestNum = generateManifestNumber("SBY");
    const gatePassNum = generateGatePassNumber("SBY");
    const nowStr = `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`;

    const newManifest: DispatchManifest = {
      id: `mnf-${Date.now()}`,
      manifestNumber: manifestNum,
      warehouseId: activeWarehouse.id,
      warehouseName: activeWarehouse.name,
      dockBayId: completedBay.bayId,
      dockBayName: completedBay.bayName,
      licensePlate: completedBay.truckPlate || "L 9840 UQ",
      carrierName: completedBay.carrierName || "Npiping Fleet",
      driverName: completedBay.driverName || "Supir Ekspedisi",
      driverPhone: completedBay.driverPhone || "081234567891",
      driverIdCard: "3578011209840003",
      destinationRoute: completedBay.destinationRoute || "Rute Distribusi",
      coordinatorName: currentUser?.fullName || "Koordinator Dispatch",
      items: [
        {
          doNumber: "DO-SBY-20261110-0881",
          customerName: "PT Indomarco Prismatama (DC Indomaret)",
          destinationCity: "Kab. Gresik",
          koliCount: completedBay.loadedKoli,
          weightKg: Number((completedBay.loadedKoli * 7.5).toFixed(1)),
          waybillNumbers: [`NP-EXP-${completedBay.loadedKoli}-K01`],
        },
      ],
      totalKoli: completedBay.loadedKoli,
      totalWeightKg: Number((completedBay.loadedKoli * 7.5).toFixed(1)),
      totalVolumeM3: completedBay.usedVolumeM3,
      volumeCapacityM3: completedBay.volumeM3Capacity,
      status: "MANIFEST_ISSUED",
      coordinatorSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M10 25 Q 30 5, 50 20 T 90 20' fill='none' stroke='%23C2187A' stroke-width='2'/></svg>",
      driverSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M15 30 Q 40 10, 60 25 T 85 15' fill='none' stroke='%231F1A24' stroke-width='2'/></svg>",
      issuedAt: nowStr,
      gatePassNumber: gatePassNum,
      gatePassScanned: false,
    };

    setManifests((prev) => [newManifest, ...prev]);

    // Set bay to SELESAI
    setBays((prev) =>
      prev.map((b) => (b.bayId === completedBay.bayId ? { ...b, status: "SELESAI" } : b))
    );

    setSelectedManifestForView(newManifest);
    setNotification(
      `Pemuatan selesai! Manifes resmi ${manifestNum} dan Gate Pass ${gatePassNum} berhasil diterbitkan.`
    );
    setTimeout(() => setNotification(null), 5000);
  };

  // Handler: Confirm departure from Gate Pass
  const handleConfirmDeparture = (manifestId: string) => {
    setManifests((prev) =>
      prev.map((m) =>
        m.id === manifestId
          ? {
              ...m,
              status: "DISPATCHED",
              gatePassScanned: true,
              dispatchedAt: `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`,
            }
          : m
      )
    );

    // Free the dock bay
    const match = manifests.find((m) => m.id === manifestId);
    if (match) {
      setBays((prev) =>
        prev.map((b) =>
          b.bayId === match.dockBayId
            ? {
                ...b,
                status: "KOSONG",
                truckPlate: undefined,
                carrierName: undefined,
                driverName: undefined,
                driverPhone: undefined,
                destinationRoute: undefined,
                loadedKoli: 0,
                targetKoli: 0,
                usedVolumeM3: 0,
                activeSessionId: undefined,
              }
            : b
        )
      );
    }

    setNotification(
      "Truk telah berangkat! Saldo persediaan gudang resmi dikurangi (Stock Relieved) dan pintu dermaga kembali KOSONG."
    );
    setTimeout(() => setNotification(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-sm animate-fadeIn">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{notification}</span>
          </div>
          <button
            onClick={() => setNotification(null)}
            className="text-emerald-700 hover:text-emerald-900"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Frame 15: Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
            <Send className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-[#1F1A24]">
                Stasiun Dispatch: Staging Muat &amp; Fast-Track Cross-Docking
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                {activeWarehouse.name}
              </span>
            </div>
            <p className="text-xs text-[#6B6275] mt-0.5">
              Penugasan dermaga muat 01-06, pemindaian anti-salah muat, manifes 2 rangkap, dan tiket gate pass satpam
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsCrossDockOpen(true)}
            className="px-4 py-2.5 rounded-xl border border-purple-300 bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-semibold flex items-center gap-2 transition-colors shadow-xs"
          >
            <Sparkles className="w-4 h-4 text-purple-600" />
            <span>Jalur Pintas Cross-Docking</span>
          </button>
          <button
            onClick={() => setIsStartSessionOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Buka Sesi Muat Truk</span>
          </button>
        </div>
      </div>

      {/* 4 Operational KPI Cards (AC A.1) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[11px] font-bold text-[#6B6275] uppercase tracking-wider">
            Total Koli Siap Muat
          </span>
          <div className="text-2xl font-bold font-mono text-[#1F1A24]">
            {metrics.readyToLoadKoli}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Koli</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Di lantai transit Staging Bay
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[11px] font-bold text-[#A3115F] uppercase tracking-wider">
            Total Koli Dimuat Hari Ini
          </span>
          <div className="text-2xl font-bold font-mono text-[#C2187A]">
            {metrics.totalLoadedToday.toLocaleString("id-ID")}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Koli</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Masuk ke bak armada ekspedisi
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center justify-between">
            <span>Loading Accuracy</span>
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          </span>
          <div className="text-2xl font-bold font-mono text-emerald-700">
            {metrics.loadingAccuracyPercent}%
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Target: <strong>&gt;= 99.8%</strong> (Zero Misload)
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">
            Armada Aktif di Dermaga
          </span>
          <div className="text-2xl font-bold font-mono text-blue-900">
            {metrics.activeTrucksCount}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Truk</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Dari 6 pintu dermaga outbound
          </div>
        </div>
      </div>

      {/* Dock Bays Grid 01 s/d 06 (AC B & E) */}
      <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#1F1A24]">
              Status Dermaga Muat Outbound (Dock Bays 01 - 06)
            </h3>
            <p className="text-xs text-[#6B6275]">
              Monitoring pemuatan bak truk, meter keterisian kubikasi FTL, dan status pintu dermaga
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="flex items-center gap-1 font-semibold text-emerald-700">
              <span className="w-2 h-2 rounded-full bg-emerald-500" /> KOSONG
            </span>
            <span className="flex items-center gap-1 font-semibold text-amber-700">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> MEMUAT
            </span>
            <span className="flex items-center gap-1 font-semibold text-blue-700">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> SELESAI
            </span>
          </div>
        </div>

        {/* 6 Dock Bays Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bays.map((bay) => {
            const volStatus = calculateFTLVolumeStatus(
              bay.usedVolumeM3,
              bay.volumeM3Capacity
            );
            return (
              <div
                key={bay.bayId}
                className={`p-4 rounded-2xl border transition-all ${
                  bay.status === "MEMUAT"
                    ? "bg-amber-50/30 border-amber-300 ring-2 ring-amber-100"
                    : bay.status === "SELESAI"
                    ? "bg-blue-50/30 border-blue-300"
                    : "bg-[#FBF5F9] border-[#EBE4EA]"
                }`}
              >
                <div className="flex items-start justify-between border-b border-gray-200/80 pb-2.5">
                  <div>
                    <span className="text-xs font-bold text-[#1F1A24]">{bay.bayName}</span>
                    {bay.truckPlate ? (
                      <div className="text-sm font-black font-mono text-[#C2187A] mt-0.5">
                        {bay.truckPlate}{" "}
                        <span className="text-[10px] font-normal text-[#6B6275]">
                          ({bay.carrierName})
                        </span>
                      </div>
                    ) : (
                      <div className="text-xs text-[#6B6275] italic mt-0.5">
                        Tersedia untuk armada baru
                      </div>
                    )}
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      bay.status === "MEMUAT"
                        ? "bg-amber-100 text-amber-800 animate-pulse"
                        : bay.status === "SELESAI"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {bay.status}
                  </span>
                </div>

                {/* Details if occupied */}
                {bay.status !== "KOSONG" ? (
                  <div className="py-2.5 space-y-2 text-xs">
                    <div className="text-[11px] text-[#6B6275] truncate">
                      Rute: <strong className="text-[#1F1A24]">{bay.destinationRoute}</strong>
                    </div>

                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-[#6B6275]">Muatan Koli:</span>
                      <span className="font-mono font-bold text-[#1F1A24]">
                        {bay.loadedKoli} / {bay.targetKoli} Koli
                      </span>
                    </div>

                    {/* FTL Volume Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] text-[#6B6275]">
                        <span>Volume: {bay.usedVolumeM3} / {bay.volumeM3Capacity} m3</span>
                        <span className="font-mono font-bold text-[#1F1A24]">{volStatus.percent}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-gray-200 overflow-hidden">
                        <div
                          className={`h-full ${
                            volStatus.status === "GREEN_OPTIMAL"
                              ? "bg-emerald-600"
                              : volStatus.status === "YELLOW_FULL"
                              ? "bg-amber-500"
                              : "bg-rose-600"
                          }`}
                          style={{ width: `${volStatus.percent}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-[10px] text-[#6B6275]">
                      Supir: <strong>{bay.driverName}</strong> ({bay.driverPhone})
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-xs text-[#9E92A8]">
                    Dermaga siap menerima armada penjemput berikutnya
                  </div>
                )}

                {/* Card Actions */}
                <div className="pt-2 border-t border-gray-200/80">
                  {bay.status === "KOSONG" ? (
                    <button
                      type="button"
                      onClick={() => setIsStartSessionOpen(true)}
                      className="w-full py-1.5 rounded-xl bg-white hover:bg-[#FDF2F8] border border-gray-300 hover:border-[#C2187A] text-xs font-semibold text-[#1F1A24] hover:text-[#C2187A] transition-colors"
                    >
                      + Buka Sesi Muat Truk
                    </button>
                  ) : bay.status === "MEMUAT" ? (
                    <button
                      type="button"
                      onClick={() => setSelectedBayForScan(bay)}
                      className="w-full py-1.5 rounded-xl bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Smartphone className="w-3.5 h-3.5" />
                      <span>Buka Scanner Muat Truk</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const m = manifests.find((item) => item.dockBayId === bay.bayId);
                        if (m) setSelectedManifestForView(m);
                      }}
                      className="w-full py-1.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Lihat Manifes &amp; Gate Pass</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Manifest History Table (AC F & G) */}
      <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-3">
          <div>
            <h3 className="text-sm font-bold text-[#1F1A24]">
              Riwayat Manifes Serah Terima &amp; Tiket Gate Pass (AC F.1)
            </h3>
            <p className="text-xs text-[#6B6275]">
              Dokumen hukum serah terima pengiriman massal dan izin keluar gerbang satpam
            </p>
          </div>
        </div>

        <div className="border border-[#EBE4EA] rounded-2xl overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[#6B6275] font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">No Manifes &amp; Terbit</th>
                <th className="py-3 px-4">Armada &amp; Ekspedisi</th>
                <th className="py-3 px-4">Supir &amp; Kontak</th>
                <th className="py-3 px-4">Rute Distribusi</th>
                <th className="py-3 px-4 text-right">Muatan Koli</th>
                <th className="py-3 px-4">Status &amp; Gate Pass</th>
                <th className="py-3 px-4 text-center">Aksi Dokumen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4EA]">
              {manifests.length > 0 ? (
                manifests.map((m) => (
                  <tr key={m.id} className="hover:bg-[#FDF2F8]/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold font-mono text-[#1F1A24]">{m.manifestNumber}</div>
                      <div className="text-[11px] text-[#6B6275] flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>{m.issuedAt || "Hari ini"}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-[#C2187A]">{m.licensePlate}</div>
                      <div className="text-[11px] text-[#6B6275]">{m.carrierName}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1F1A24]">{m.driverName}</div>
                      <div className="text-[10px] font-mono text-[#6B6275]">{m.driverPhone}</div>
                    </td>

                    <td className="py-3 px-4 max-w-xs truncate text-[#6B6275]">
                      {m.destinationRoute}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="font-mono font-bold text-[#1F1A24]">
                        {m.totalKoli} Koli
                      </div>
                      <div className="text-[10px] text-[#6B6275]">
                        {m.totalWeightKg.toFixed(1)} kg ({m.totalVolumeM3} m3)
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          m.status === "DISPATCHED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {m.status === "DISPATCHED" ? "DISPATCHED_IN_TRANSIT" : "MANIFEST_ISSUED"}
                      </span>
                      <div className="text-[10px] font-mono font-bold text-purple-700 mt-0.5">
                        {m.gatePassNumber}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => setSelectedManifestForView(m)}
                          className="px-2.5 py-1 rounded-lg border border-[#EBE4EA] hover:bg-[#FDF2F8] text-[#C2187A] font-semibold text-[11px] flex items-center gap-1"
                        >
                          <Printer className="w-3 h-3" />
                          <span>Manifes</span>
                        </button>
                        <button
                          onClick={() => setSelectedManifestForGatePass(m)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] flex items-center gap-1"
                        >
                          <ShieldCheck className="w-3 h-3" />
                          <span>Gate Pass</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#6B6275]">
                    Belum ada dokumen manifes yang diterbitkan hari ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modals */}
      <StartLoadingSessionModal
        isOpen={isStartSessionOpen}
        onClose={() => setIsStartSessionOpen(false)}
        bays={bays}
        onStartSession={handleStartSession}
      />

      {selectedBayForScan && (
        <TruckLoadingScanModal
          isOpen={Boolean(selectedBayForScan)}
          onClose={() => setSelectedBayForScan(null)}
          bay={selectedBayForScan}
          onUpdateBay={handleUpdateBay}
          onProceedToManifest={handleProceedToManifest}
        />
      )}

      <CrossDockingModal
        isOpen={isCrossDockOpen}
        onClose={() => setIsCrossDockOpen(false)}
      />

      {selectedManifestForView && (
        <OfficialManifestModal
          isOpen={Boolean(selectedManifestForView)}
          onClose={() => setSelectedManifestForView(null)}
          manifest={selectedManifestForView}
          onProceedToGatePass={(m) => {
            setSelectedManifestForView(null);
            setSelectedManifestForGatePass(m);
          }}
        />
      )}

      {selectedManifestForGatePass && (
        <GatePassModal
          isOpen={Boolean(selectedManifestForGatePass)}
          onClose={() => setSelectedManifestForGatePass(null)}
          manifest={selectedManifestForGatePass}
          onConfirmDeparture={handleConfirmDeparture}
        />
      )}
    </div>
  );
}
