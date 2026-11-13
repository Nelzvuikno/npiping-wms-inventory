"use client";

import React, { useState, useMemo } from "react";
import {
  MapPin,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  Search,
  Truck,
  Ship,
  TrendingDown,
  TrendingUp,
  Filter,
  Layers,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import {
  StockHealthDOIAlertItem,
  WarehouseDetail,
  ProductCategory,
} from "@/types";
import {
  ALL_38_PROVINCIAL_HUBS,
  INITIAL_STOCK_HEALTH_ITEMS,
  getDOIStatus,
  HubCoord,
} from "@/lib/doiData";
import { IndonesiaMapCanvas } from "./IndonesiaMapCanvas";
import { WarehouseDetailModal } from "./WarehouseDetailModal";
import { CreateSTORebalancingModal } from "./CreateSTORebalancingModal";

interface NationalLogisticsMapViewProps {
  initialTab?: "map" | "table";
  onNavigateToLayout?: (warehouseId: string) => void;
  onNavigateToStock?: (warehouseId: string) => void;
  onNavigateToSTO?: (stoNumber?: string) => void;
}

export function NationalLogisticsMapView({
  initialTab = "map",
  onNavigateToLayout,
  onNavigateToStock,
  onNavigateToSTO,
}: NationalLogisticsMapViewProps) {
  // Tabs: 'map' = Frame 01 (Peta Spasial 38 Hub), 'table' = Frame 14 (Stock Health & DOI Alert)
  const [activeTab, setActiveTab] = useState<"map" | "table">(initialTab);

  React.useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Filters
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedHealthStatus, setSelectedHealthStatus] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals state
  const [selectedHubForModal, setSelectedHubForModal] = useState<WarehouseDetail | null>(null);
  const [selectedAlertForSTO, setSelectedAlertForSTO] = useState<StockHealthDOIAlertItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isRecalculating, setIsRecalculating] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState("Hari ini, 00:00 WIB");

  // Live stock health alert items
  const [stockHealthItems, setStockHealthItems] = useState<StockHealthDOIAlertItem[]>(
    INITIAL_STOCK_HEALTH_ITEMS
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // KPI Calculations
  const criticalHubCount = useMemo(() => {
    return ALL_38_PROVINCIAL_HUBS.filter(
      (h) => getDOIStatus(h.averageDOI, h.region) === "Kritis Understock"
    ).length;
  }, []);

  const optimalHubCount = useMemo(() => {
    return ALL_38_PROVINCIAL_HUBS.filter(
      (h) => getDOIStatus(h.averageDOI, h.region) === "Optimal"
    ).length;
  }, []);

  const overstockHubCount = useMemo(() => {
    return ALL_38_PROVINCIAL_HUBS.filter(
      (h) => getDOIStatus(h.averageDOI, h.region) === "Overstock"
    ).length;
  }, []);

  const totalLostSalesIdr = useMemo(() => {
    return stockHealthItems
      .filter((item) => item.bufferStatus === "Kritis Understock")
      .reduce((acc, item) => acc + item.estimatedLostSalesIdr, 0);
  }, [stockHealthItems]);

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Filtered Stock Health items for the Frame 14 table
  const filteredStockHealthItems = useMemo(() => {
    return stockHealthItems.filter((item) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        item.warehouseName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.skuCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.skuName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchRegion =
        selectedRegion === "all" ||
        selectedRegion === "Seluruh Indonesia" ||
        item.region === selectedRegion;

      const matchCategory =
        selectedCategory === "all" || item.category === selectedCategory;

      let matchStatus = true;
      if (selectedHealthStatus === "kritis") matchStatus = item.bufferStatus === "Kritis Understock";
      else if (selectedHealthStatus === "optimal") matchStatus = item.bufferStatus === "Optimal";
      else if (selectedHealthStatus === "overstock") matchStatus = item.bufferStatus === "Overstock";

      return matchSearch && matchRegion && matchCategory && matchStatus;
    });
  }, [stockHealthItems, searchQuery, selectedRegion, selectedCategory, selectedHealthStatus]);

  // Recalculate DOI On-Demand
  const handleRecalculateDOI = () => {
    setIsRecalculating(true);
    setTimeout(() => {
      setIsRecalculating(false);
      const now = new Date();
      const timeStr = `Hari ini, ${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes()
      ).padStart(2, "0")} WIB`;
      setLastRefreshedAt(timeStr);
      showToast("Angka DOI dan proyeksi stockout 38 gudang berhasil dihitung ulang.");
    }, 600);
  };

  // Convert HubCoord to WarehouseDetail for modal display
  const handleSelectHub = (hub: HubCoord) => {
    const detail: WarehouseDetail = {
      id: hub.id,
      code: hub.code,
      name: hub.name,
      province: hub.province,
      city: hub.city,
      region: hub.region,
      type: hub.type,
      address: `Kawasan Pergudangan Logistik Hub ${hub.city}, Provinsi ${hub.province}`,
      coordinates: { lat: hub.lat, lng: hub.lng },
      capacityM3: hub.capacityM3,
      usedCapacityM3: hub.usedCapacityM3,
      palletSlots: hub.palletSlots,
      usedPalletSlots: hub.usedPalletSlots,
      inboundSlaHours: 2.0,
      picName: hub.picName,
      picPhone: hub.picPhone,
      operationalStatus: hub.status,
      totalInventoryValue: hub.totalInventoryValue,
      totalActiveSkus: hub.totalActiveSkus,
      averageDOI: hub.averageDOI,
      inTransitTrucks: [
        {
          id: `trk-${hub.id}-01`,
          asnNumber: `ASN-PLNT-2026-${hub.code.slice(-3)}`,
          licensePlate: "B 9481 KXR",
          plantOrigin: "Pabrik Indofood CBP Sukses Makmur",
          palletLoad: 24,
          eta: "Besok, 10:00 WIB",
          driverName: "Pak Slamet Riyadi",
          driverPhone: "081298761234",
        },
      ],
    };
    setSelectedHubForModal(detail);
  };

  return (
    <div className="space-y-5">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#1F1A24] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-xs border border-[#C2187A] animate-in fade-in slide-in-from-top-2">
          <CheckCircle2 className="w-4 h-4 text-[#C2187A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 4 Summary KPI Cards (PeopleOS Magenta Layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Understock Kritis */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#EF4444] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Gudang Kritis Understock
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#B91C1C] tabular-nums">
              {criticalHubCount} Gudang
            </span>
            <span className="text-[11px] font-bold text-[#B91C1C] flex items-center gap-0.5">
              <TrendingDown className="w-3.5 h-3.5" />
              DOI &lt; Lead Time + 3d
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Risiko putus rantai pasok outlet ritel
          </p>
        </div>

        {/* Card 2: Optimal */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#10B981] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Gudang Kondisi Optimal
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#15803D] tabular-nums">
              {optimalHubCount} Gudang
            </span>
            <span className="text-[11px] font-bold text-[#15803D] flex items-center gap-0.5">
              <TrendingUp className="w-3.5 h-3.5" />
              Buffer 18-28 Hari
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Persediaan aman sesuai target PPIC
          </p>
        </div>

        {/* Card 3: Overstock */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#F59E0B] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Gudang Overstock
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#B45309] tabular-nums">
              {overstockHubCount} Gudang
            </span>
            <span className="text-[11px] font-semibold text-[#B45309]">
              Calon Donor STO
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Buffer berlebih &gt; Lead Time + 30d
          </p>
        </div>

        {/* Card 4: Estimasi Risiko Lost Sales */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#C2187A] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Estimasi Risiko Lost Sales
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <TrendingDown className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-[#A3115F] tabular-nums truncate">
              {formatRupiah(totalLostSalesIdr)}
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Potensi omzet hilang jika telat kirim
          </p>
        </div>
      </div>

      {/* Main Console Box */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
        {/* Navigation Tabs Header */}
        <div className="px-6 pt-5 pb-3 border-b border-[#EBE4EA] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 bg-[#FBF5F9] p-1 rounded-xl border border-[#EBE4EA]">
            <button
              onClick={() => setActiveTab("map")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "map"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>Peta Spasial 38 Hub Provinsi (Frame 01)</span>
            </button>
            <button
              onClick={() => setActiveTab("table")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "table"
                  ? "bg-[#C2187A] text-white shadow-sm"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Stock Health &amp; DOI Alert Matrix (Frame 14)</span>
            </button>
          </div>

          {/* Recalculate On-Demand Button */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-[#6B6275] hidden sm:inline">
              Sinkronisasi: <strong>{lastRefreshedAt}</strong>
            </span>
            <button
              onClick={handleRecalculateDOI}
              disabled={isRecalculating}
              className="px-3.5 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#1F1A24] transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${isRecalculating ? "animate-spin text-[#C2187A]" : ""}`} />
              <span>Hitung Ulang DOI Sekarang</span>
            </button>
          </div>
        </div>

        {/* Global Toolbar Filters (Acceptance Criteria B) */}
        <div className="p-6 border-b border-[#EBE4EA] bg-[#FDF2F8]/30 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#6B6275]" />
              <input
                type="text"
                placeholder="Cari Hub, Kota, atau SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#EBE4EA] bg-white text-xs placeholder:text-[#6B6275] focus:outline-none focus:border-[#C2187A]"
              />
            </div>

            {/* Wilayah Pulau Dropdown */}
            <div>
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white text-xs font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="all">Seluruh Indonesia (38 Hub Gudang)</option>
                <option value="Sumatera">Sumatera (10 Hub)</option>
                <option value="Jawa">Jawa (10 Hub)</option>
                <option value="Bali-Nusa Tenggara">Bali &amp; Nusa Tenggara (3 Hub)</option>
                <option value="Kalimantan">Kalimantan (5 Hub)</option>
                <option value="Sulawesi">Sulawesi (6 Hub)</option>
                <option value="Maluku-Papua">Maluku &amp; Papua (4 Hub)</option>
              </select>
            </div>

            {/* Kategori Produk Dropdown */}
            <div>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white text-xs font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="all">Semua Kategori Produk</option>
                <option value="Food & Beverage">Food &amp; Beverage</option>
                <option value="Personal Care">Personal Care</option>
                <option value="Home Care">Home Care</option>
                <option value="Dry Groceries">Dry Groceries</option>
              </select>
            </div>

            {/* Health Status Filter Pills */}
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-[#EBE4EA]">
              <button
                type="button"
                onClick={() => setSelectedHealthStatus("all")}
                className={`flex-1 py-1 rounded text-[10px] font-bold transition-colors ${
                  selectedHealthStatus === "all"
                    ? "bg-[#C2187A] text-white"
                    : "text-[#6B6275] hover:bg-gray-100"
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setSelectedHealthStatus("kritis")}
                className={`flex-1 py-1 rounded text-[10px] font-bold transition-colors ${
                  selectedHealthStatus === "kritis"
                    ? "bg-[#EF4444] text-white"
                    : "text-[#B91C1C] hover:bg-[#FEE2E2]"
                }`}
              >
                Kritis
              </button>
              <button
                type="button"
                onClick={() => setSelectedHealthStatus("optimal")}
                className={`flex-1 py-1 rounded text-[10px] font-bold transition-colors ${
                  selectedHealthStatus === "optimal"
                    ? "bg-[#10B981] text-white"
                    : "text-[#15803D] hover:bg-[#DCFCE7]"
                }`}
              >
                Optimal
              </button>
              <button
                type="button"
                onClick={() => setSelectedHealthStatus("overstock")}
                className={`flex-1 py-1 rounded text-[10px] font-bold transition-colors ${
                  selectedHealthStatus === "overstock"
                    ? "bg-[#F59E0B] text-white"
                    : "text-[#B45309] hover:bg-[#FEF3C7]"
                }`}
              >
                Overstock
              </button>
            </div>
          </div>
        </div>

        {/* View Tab Body */}
        <div className="p-6">
          {activeTab === "map" ? (
            /* Tab 1: Interactive Spatial Map Canvas (Frame 01 - ZUxmJ) */
            <div className="space-y-4">
              <IndonesiaMapCanvas
                selectedRegion={selectedRegion}
                selectedHealthStatus={selectedHealthStatus}
                selectedCategory={selectedCategory}
                onSelectHub={handleSelectHub}
              />

              {/* Quick Hub Cards Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                {ALL_38_PROVINCIAL_HUBS.slice(0, 4).map((hub) => {
                  const status = getDOIStatus(hub.averageDOI, hub.region);
                  return (
                    <div
                      key={hub.id}
                      onClick={() => handleSelectHub(hub)}
                      className="p-3.5 rounded-xl border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8]/20 transition-all cursor-pointer bg-white"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-[#1F1A24]">
                          {hub.code}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                            status === "Kritis Understock"
                              ? "bg-[#FEE2E2] text-[#B91C1C]"
                              : status === "Optimal"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : "bg-[#FEF3C7] text-[#B45309]"
                          }`}
                        >
                          {status}
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-[#1F1A24] mt-1.5 truncate">
                        {hub.name}
                      </h4>
                      <div className="flex items-center justify-between text-[11px] mt-2">
                        <span className="text-[#6B6275]">DOI:</span>
                        <span className="font-bold text-[#A3115F]">{hub.averageDOI} Hari</span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] mt-0.5">
                        <span className="text-[#6B6275]">Lead Time:</span>
                        <span className="font-semibold text-[#1F1A24]">{hub.leadTimeDays} Hari</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Tab 2: Stock Health & DOI Alert Table (Frame 14 - z8F5J) */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#1F1A24]">
                    Matriks Analisis Kesehatan Stok &amp; Peringatan Dini Stockout
                  </h3>
                  <p className="text-xs text-[#6B6275] mt-0.5">
                    Menampilkan {filteredStockHealthItems.length} produk FMCG yang diproyeksikan anomali buffer
                  </p>
                </div>
              </div>

              {filteredStockHealthItems.length === 0 ? (
                <div className="p-12 text-center border border-dashed border-[#EBE4EA] rounded-xl text-[#6B6275]">
                  Tidak ada anomali stok yang cocok dengan kriteria filter terpilih.
                </div>
              ) : (
                <div className="border border-[#EBE4EA] rounded-xl overflow-x-auto bg-white">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-bold text-[#6B6275] uppercase tracking-wider">
                      <tr>
                        <th className="px-4 py-3">Nama Gudang &amp; Wilayah</th>
                        <th className="px-4 py-3">Kode SKU &amp; Nama Produk</th>
                        <th className="px-3 py-3 text-right">Stok Fisik</th>
                        <th className="px-3 py-3 text-right">Run-Rate (Pcs/Hari)</th>
                        <th className="px-3 py-3 text-center">Ketahanan DOI</th>
                        <th className="px-3 py-3 text-center">Lead Time</th>
                        <th className="px-3 py-3 text-center">Status Buffer</th>
                        <th className="px-4 py-3">Proyeksi Stockout</th>
                        <th className="px-4 py-3 text-center">Aksi Rebalancing</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBE4EA] text-xs">
                      {filteredStockHealthItems.map((item) => (
                        <tr key={item.id} className="hover:bg-[#FDF2F8]/30 transition-colors">
                          {/* Gudang */}
                          <td className="px-4 py-3 font-medium">
                            <div className="font-bold text-[#1F1A24]">{item.warehouseName}</div>
                            <div className="text-[10px] text-[#6B6275] flex items-center gap-1.5 mt-0.5">
                              <span className="font-mono">{item.warehouseCode}</span>
                              <span>&bull;</span>
                              <span className="text-[#C2187A]">{item.region}</span>
                            </div>
                          </td>

                          {/* SKU */}
                          <td className="px-4 py-3">
                            <div className="font-mono font-bold text-xs text-[#A3115F]">{item.skuCode}</div>
                            <div className="font-semibold text-[#1F1A24] text-[11px] max-w-[200px] truncate">
                              {item.skuName}
                            </div>
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-gray-100 text-[#6B6275] inline-block mt-0.5">
                              {item.category}
                            </span>
                          </td>

                          {/* Stok Fisik */}
                          <td className="px-3 py-3 text-right tabular-nums">
                            <div className="font-bold text-[#1F1A24]">
                              {item.availableStockCartons} Krt
                            </div>
                            <div className="text-[10px] text-[#6B6275]">
                              {item.availableStockPcs.toLocaleString("id-ID")} Pcs
                            </div>
                          </td>

                          {/* Run-Rate */}
                          <td className="px-3 py-3 text-right font-mono font-bold tabular-nums text-[#1F1A24]">
                            {item.dailyRunRatePcs} /hr
                          </td>

                          {/* DOI Progress Bar */}
                          <td className="px-3 py-3 text-center">
                            <div className="inline-flex flex-col items-center">
                              <span
                                className={`text-sm font-bold tabular-nums ${
                                  item.bufferStatus === "Kritis Understock"
                                    ? "text-[#B91C1C]"
                                    : item.bufferStatus === "Optimal"
                                    ? "text-[#15803D]"
                                    : "text-[#B45309]"
                                }`}
                              >
                                {item.doiDays} Hari
                              </span>
                              <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden mt-1">
                                <div
                                  style={{
                                    width: `${Math.min(100, (item.doiDays / 45) * 100)}%`,
                                  }}
                                  className={`h-full rounded-full ${
                                    item.bufferStatus === "Kritis Understock"
                                      ? "bg-[#EF4444]"
                                      : item.bufferStatus === "Optimal"
                                      ? "bg-[#10B981]"
                                      : "bg-[#F59E0B]"
                                  }`}
                                />
                              </div>
                            </div>
                          </td>

                          {/* Lead Time */}
                          <td className="px-3 py-3 text-center font-semibold text-[#6B6275] tabular-nums">
                            {item.leadTimeDays} Hari
                          </td>

                          {/* Status Buffer */}
                          <td className="px-3 py-3 text-center">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                                item.bufferStatus === "Kritis Understock"
                                  ? "bg-[#FEE2E2] text-[#B91C1C]"
                                  : item.bufferStatus === "Optimal"
                                  ? "bg-[#DCFCE7] text-[#15803D]"
                                  : "bg-[#FEF3C7] text-[#B45309]"
                              }`}
                            >
                              {item.bufferStatus}
                            </span>
                          </td>

                          {/* Proyeksi Stockout */}
                          <td className="px-4 py-3">
                            <div className="font-semibold text-[#1F1A24] text-[11px]">
                              {item.projectedStockoutDate}
                            </div>
                            {item.highStockoutAlert && (
                              <span className="inline-flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#FEE2E2] text-[#B91C1C] animate-pulse mt-0.5">
                                <AlertTriangle className="w-3 h-3" />
                                PERINGATAN STOCKOUT TINGGI
                              </span>
                            )}
                          </td>

                          {/* Aksi STO */}
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => setSelectedAlertForSTO(item)}
                              className="px-3 h-8 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs transition-colors flex items-center gap-1.5 mx-auto shadow-xs"
                            >
                              <Truck className="w-3.5 h-3.5" />
                              <span>Buat Permintaan STO</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Frame 02 - Modal Detail Ringkasan Gudang */}
      <WarehouseDetailModal
        warehouse={selectedHubForModal}
        isOpen={!!selectedHubForModal}
        onClose={() => setSelectedHubForModal(null)}
        onOpenLayout={(whId) => {
          if (onNavigateToLayout) onNavigateToLayout(whId);
        }}
        onOpenStockDetail={(whId) => {
          if (onNavigateToStock) onNavigateToStock(whId);
        }}
        onTriggerRebalancing={(whId) => {
          const matchItem = stockHealthItems.find((i) => i.warehouseId === whId);
          if (matchItem) {
            setSelectedAlertForSTO(matchItem);
          } else {
            showToast(`Membuat draft STO Rebalancing untuk ${whId}`);
          }
        }}
      />

      {/* Modal Buat STO Rebalancing Antar-Gudang */}
      <CreateSTORebalancingModal
        alertItem={selectedAlertForSTO}
        isOpen={!!selectedAlertForSTO}
        onClose={() => setSelectedAlertForSTO(null)}
        onSuccess={(stoNumber) => {
          showToast(`Dokumen ${stoNumber} berhasil dibuat dan dialokasikan ke jadwal armada.`);
          if (onNavigateToSTO) {
            onNavigateToSTO(stoNumber);
          }
        }}
      />
    </div>
  );
}
