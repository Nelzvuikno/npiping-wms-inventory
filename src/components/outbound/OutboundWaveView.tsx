"use client";

import React, { useState, useMemo } from "react";
import {
  ClipboardCheck,
  Plus,
  Search,
  Filter,
  Smartphone,
  Clock,
  Layers,
  Truck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  MapPin,
  Package,
  Building2,
  Boxes,
  Sparkles,
} from "lucide-react";
import {
  DeliveryOrder,
  OutboundWave,
  CourierType,
  OutboundChannel,
} from "@/types";
import { useAuth } from "@/context/AuthContext";
import {
  INITIAL_DELIVERY_ORDERS,
  INITIAL_OUTBOUND_WAVES,
} from "@/lib/outboundData";
import { CreateWaveModal } from "./CreateWaveModal";
import { HandheldPickerModal } from "./HandheldPickerModal";

export function OutboundWaveView() {
  const { currentUser, activeWarehouse, users } = useAuth();

  const [deliveryOrders, setDeliveryOrders] = useState<DeliveryOrder[]>(
    INITIAL_DELIVERY_ORDERS
  );
  const [waves, setWaves] = useState<OutboundWave[]>(INITIAL_OUTBOUND_WAVES);

  const [activeTab, setActiveTab] = useState<
    "pending_do" | "picking_active" | "waiting_qc" | "completed"
  >("picking_active");

  const [searchTerm, setSearchTerm] = useState("");
  const [courierFilter, setCourierFilter] = useState<"ALL" | CourierType>("ALL");
  const [channelFilter, setChannelFilter] = useState<"ALL" | OutboundChannel>("ALL");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedWaveForHandheld, setSelectedWaveForHandheld] = useState<OutboundWave | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // Active pickers
  const activePickers = useMemo(() => {
    return users.filter(
      (u) =>
        u.role === "Picker / Packer Outbound" ||
        u.role === "SuperAdmin" ||
        u.role === "Supervisor Gudang Cabang"
    );
  }, [users]);

  // Aggregate Metrics
  const metrics = useMemo(() => {
    const pendingCount = deliveryOrders.filter((d) => d.status === "READY_TO_PICK").length;
    const pendingCartons = deliveryOrders
      .filter((d) => d.status === "READY_TO_PICK")
      .reduce((sum, d) => sum + d.totalCartons, 0);

    const activeWaveCount = waves.filter((w) => w.status === "PICKING_ACTIVE").length;
    const waitingQcCount = waves.filter((w) => w.status === "READY_FOR_QC_PACKING").length;
    const completedCount = waves.filter((w) => w.status === "COMPLETED").length;

    return {
      pendingCount,
      pendingCartons,
      activeWaveCount,
      waitingQcCount,
      completedCount,
    };
  }, [deliveryOrders, waves]);

  // Filtered DOs
  const filteredDOs = useMemo(() => {
    return deliveryOrders.filter((d) => {
      if (d.status !== "READY_TO_PICK") return false;
      const matchSearch =
        d.doNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        d.destinationCity.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCourier = courierFilter === "ALL" ? true : d.courier === courierFilter;
      const matchChannel = channelFilter === "ALL" ? true : d.channel === channelFilter;
      return matchSearch && matchCourier && matchChannel;
    });
  }, [deliveryOrders, searchTerm, courierFilter, channelFilter]);

  // Filtered Waves
  const filteredWaves = useMemo(() => {
    return waves.filter((w) => {
      if (activeTab === "picking_active" && w.status !== "PICKING_ACTIVE") return false;
      if (activeTab === "waiting_qc" && w.status !== "READY_FOR_QC_PACKING") return false;
      if (activeTab === "completed" && w.status !== "COMPLETED") return false;

      return (
        w.waveNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.assignedPickerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.doNumbers.some((num) => num.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    });
  }, [waves, activeTab, searchTerm]);

  // Handler: Create Wave
  const handleCreateWave = (newWave: OutboundWave, selectedDoIds: string[]) => {
    setWaves((prev) => [newWave, ...prev]);
    setDeliveryOrders((prev) =>
      prev.map((d) =>
        selectedDoIds.includes(d.id)
          ? { ...d, status: "IN_WAVE", assignedWaveId: newWave.id }
          : d
      )
    );
    setActiveTab("picking_active");
    setNotification(
      `Wave '${newWave.waveNumber}' berhasil dibuat dengan rute S-Shape dan ditugaskan ke ${newWave.assignedPickerName}.`
    );
    setTimeout(() => setNotification(null), 5000);
  };

  // Handler: Update Wave from Handheld
  const handleUpdateWave = (updatedWave: OutboundWave) => {
    setWaves((prev) =>
      prev.map((w) => (w.id === updatedWave.id ? updatedWave : w))
    );
    if (selectedWaveForHandheld?.id === updatedWave.id) {
      setSelectedWaveForHandheld(updatedWave);
    }
    setNotification(
      `Status wave '${updatedWave.waveNumber}' diperbarui menjadi '${updatedWave.status}'.`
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

      {/* Frame 02: Header Banner Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-[#1F1A24]">
                Stasiun Outbound: Wave Picking &amp; S-Shape Routing
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                {activeWarehouse.name}
              </span>
            </div>
            <p className="text-xs text-[#6B6275] mt-0.5">
              Konsolidasi DO, optimasi lorong pola S-Shape, dan serah terima ke Meja Packing QC
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Picking Wave Baru</span>
          </button>
        </div>
      </div>

      {/* KPI Outbound Performance Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[11px] font-bold text-[#6B6275] uppercase tracking-wider">
            Antrean DO Siap Petik
          </span>
          <div className="text-2xl font-bold font-mono text-[#1F1A24]">
            {metrics.pendingCount}{" "}
            <span className="text-xs font-normal text-[#6B6275]">DO</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Total: <strong>{metrics.pendingCartons} Karton</strong> siap dikelompokkan
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[11px] font-bold text-[#A3115F] uppercase tracking-wider flex items-center justify-between">
            <span>Wave Sedang Berjalan</span>
            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800">
              Live
            </span>
          </span>
          <div className="text-2xl font-bold font-mono text-[#C2187A]">
            {metrics.activeWaveCount}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Batch Wave</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Operator picker aktif di lorong rak
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
            Menunggu Packing QC
          </span>
          <div className="text-2xl font-bold font-mono text-amber-900">
            {metrics.waitingQcCount}{" "}
            <span className="text-xs font-normal text-[#6B6275]">Troli</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Siap diverifikasi di meja QC Station
          </div>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-1">
          <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider flex items-center justify-between">
            <span>Efisiensi Rute S-Shape</span>
            <Sparkles className="w-3.5 h-3.5 text-purple-600" />
          </span>
          <div className="text-2xl font-bold font-mono text-emerald-700">
            -40%{" "}
            <span className="text-xs font-normal text-[#6B6275]">Jarak Tempuh</span>
          </div>
          <div className="text-[11px] text-[#6B6275]">
            Waktu petik: <strong>14.2 mnt</strong> (SLA &lt; 18 mnt)
          </div>
        </div>
      </div>

      {/* Main Console Container */}
      <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card overflow-hidden space-y-4 p-6">
        {/* Four Tab Navigation (AC A.1) */}
        <div className="flex items-center gap-2 border-b border-[#EBE4EA] pb-3 overflow-x-auto">
          {[
            {
              id: "pending_do",
              label: "Menunggu Wave (Pending DO)",
              count: metrics.pendingCount,
            },
            {
              id: "picking_active",
              label: "Dalam Proses Petik (Active)",
              count: metrics.activeWaveCount,
            },
            {
              id: "waiting_qc",
              label: "Menunggu Packing QC",
              count: metrics.waitingQcCount,
            },
            {
              id: "completed",
              label: "Selesai Hari Ini",
              count: metrics.completedCount,
            },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-2 ${
                activeTab === tab.id
                  ? "bg-[#C2187A] text-white shadow-xs"
                  : "bg-gray-100 text-[#6B6275] hover:bg-gray-200"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono font-bold ${
                  activeTab === tab.id
                    ? "bg-white text-[#C2187A]"
                    : "bg-gray-200 text-[#1F1A24]"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Toolbar Filters */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <input
              type="text"
              placeholder="Cari nomor DO / Wave / Pelanggan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl border border-[#EBE4EA] text-xs bg-[#FBF5F9] focus:outline-none focus:border-[#C2187A] focus:bg-white transition-colors"
            />
            <Search className="w-4 h-4 text-[#9E92A8] absolute left-3 top-3 pointer-events-none" />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            {activeTab === "pending_do" && (
              <>
                <select
                  value={courierFilter}
                  onChange={(e) => setCourierFilter(e.target.value as any)}
                  className="h-10 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs text-[#1F1A24] font-medium"
                >
                  <option value="ALL">Semua Mitra Kurir</option>
                  <option value="Npiping Fleet">Npiping Fleet</option>
                  <option value="J&T Cargo">J&T Cargo</option>
                  <option value="SiCepat Cargo">SiCepat Cargo</option>
                </select>

                <select
                  value={channelFilter}
                  onChange={(e) => setChannelFilter(e.target.value as any)}
                  className="h-10 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs text-[#1F1A24] font-medium"
                >
                  <option value="ALL">Semua Saluran</option>
                  <option value="Modern Trade">Modern Trade (MT)</option>
                  <option value="General Trade">General Trade (GT)</option>
                </select>
              </>
            )}
          </div>
        </div>

        {/* TAB 1: PENDING DO TABLE */}
        {activeTab === "pending_do" && (
          <div className="border border-[#EBE4EA] rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[#6B6275] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">No Delivery Order</th>
                  <th className="py-3 px-4">Outlet Pelanggan &amp; Kota</th>
                  <th className="py-3 px-4">Saluran &amp; Ekspedisi</th>
                  <th className="py-3 px-4">Jadwal Pengiriman</th>
                  <th className="py-3 px-4 text-right">Koli (Karton)</th>
                  <th className="py-3 px-4 text-right">Berat (kg)</th>
                  <th className="py-3 px-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4EA]">
                {filteredDOs.length > 0 ? (
                  filteredDOs.map((d) => (
                    <tr key={d.id} className="hover:bg-[#FDF2F8]/30 transition-colors">
                      <td className="py-3 px-4 font-bold font-mono text-[#1F1A24]">
                        {d.doNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-[#1F1A24]">{d.customerName}</div>
                        <div className="text-[11px] text-[#6B6275] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3 text-[#C2187A]" />
                          <span>{d.destinationCity}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-800">
                          {d.channel}
                        </span>
                        <div className="text-[11px] text-[#6B6275] mt-1 flex items-center gap-1">
                          <Truck className="w-3 h-3" />
                          <span>{d.courier}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-[#6B6275]">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-600" />
                          <span>{d.scheduleTime}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-[#1F1A24]">
                        {d.totalCartons} Karton
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-[#6B6275]">
                        {d.totalWeightKg} kg
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          {d.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#6B6275]">
                      Tidak ada Delivery Order yang berstatus READY_TO_PICK saat ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* TABS 2, 3, 4: WAVES TABLE */}
        {activeTab !== "pending_do" && (
          <div className="border border-[#EBE4EA] rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[#6B6275] font-bold uppercase tracking-wider text-[11px]">
                  <th className="py-3 px-4">Nomor Wave &amp; Mulai</th>
                  <th className="py-3 px-4">Operator Picker</th>
                  <th className="py-3 px-4">DO Terkonsolidasi</th>
                  <th className="py-3 px-4">Progres &amp; Kuantitas</th>
                  <th className="py-3 px-4">Estimasi Rute S-Shape</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-center">Aksi Terminal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4EA]">
                {filteredWaves.length > 0 ? (
                  filteredWaves.map((wave) => {
                    const totalPicked = wave.items.reduce((acc, it) => acc + it.pickedCartons, 0);
                    const progress =
                      wave.totalCartons > 0 ? Math.round((totalPicked / wave.totalCartons) * 100) : 100;

                    return (
                      <tr key={wave.id} className="hover:bg-[#FDF2F8]/30 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold font-mono text-[#1F1A24]">
                            {wave.waveNumber}
                          </div>
                          <div className="text-[11px] text-[#6B6275] flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{wave.startedAt || "Baru saja"}</span>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-semibold text-[#1F1A24]">
                            {wave.assignedPickerName}
                          </div>
                          <div className="text-[11px] text-[#6B6275]">ID: {wave.assignedPickerId}</div>
                        </td>

                        <td className="py-3 px-4 max-w-xs">
                          <div className="space-y-0.5">
                            {wave.doNumbers.map((doNum, idx) => (
                              <div key={idx} className="font-mono text-[11px] text-[#6B6275]">
                                {doNum}
                              </div>
                            ))}
                          </div>
                        </td>

                        <td className="py-3 px-4 min-w-[180px]">
                          <div className="flex items-center justify-between text-[11px] mb-1">
                            <span className="font-semibold text-[#1F1A24]">
                              {totalPicked} / {wave.totalCartons} Karton
                            </span>
                            <span className="font-mono font-bold text-[#C2187A]">{progress}%</span>
                          </div>
                          <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
                            <div
                              className="h-full bg-[#C2187A] transition-all"
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </td>

                        <td className="py-3 px-4 text-[#6B6275]">
                          <div className="flex items-center gap-1 text-[11px]">
                            <MapPin className="w-3 h-3 text-[#C2187A]" />
                            <span>{wave.estDistanceMeters} mtr</span>
                            <span>({wave.estDurationMinutes} mnt)</span>
                          </div>
                          <div className="text-[10px] text-purple-700 font-semibold mt-0.5">
                            Pola S-Shape Awal: Lorong A
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                              wave.status === "PICKING_ACTIVE"
                                ? "bg-amber-100 text-amber-800 animate-pulse"
                                : wave.status === "READY_FOR_QC_PACKING"
                                ? "bg-purple-100 text-purple-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {wave.status === "PICKING_ACTIVE"
                              ? "PICKING_ACTIVE"
                              : wave.status === "READY_FOR_QC_PACKING"
                              ? "READY_FOR_QC_PACKING"
                              : "COMPLETED"}
                          </span>
                          {wave.handoverStationId && (
                            <div className="text-[10px] text-gray-500 font-mono mt-0.5">
                              Meja: {wave.handoverStationId}
                            </div>
                          )}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => setSelectedWaveForHandheld(wave)}
                            className="px-3 py-1.5 rounded-xl bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs mx-auto"
                          >
                            <Smartphone className="w-3.5 h-3.5" />
                            <span>Buka Scanner</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-[#6B6275]">
                      Tidak ada batch wave pada status ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Wave Modal */}
      <CreateWaveModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        pendingDOs={deliveryOrders.filter((d) => d.status === "READY_TO_PICK")}
        activeWarehouseId={activeWarehouse.id}
        activeWarehouseName={activeWarehouse.name}
        pickers={activePickers}
        onCreateWave={handleCreateWave}
      />

      {/* Handheld Scanner Modal */}
      {selectedWaveForHandheld && (
        <HandheldPickerModal
          isOpen={Boolean(selectedWaveForHandheld)}
          onClose={() => setSelectedWaveForHandheld(null)}
          wave={selectedWaveForHandheld}
          onUpdateWave={handleUpdateWave}
        />
      )}
    </div>
  );
}
