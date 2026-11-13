"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Warehouse,
  MapPin,
  Truck,
  Activity,
  Layers,
  Phone,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { WarehouseDetail } from "@/types";
import { WarehouseDetailModal } from "./WarehouseDetailModal";

interface WarehouseListViewProps {
  warehouses: WarehouseDetail[];
  onSelectWarehouseLayout: (warehouseId: string) => void;
}

export function WarehouseListView({
  warehouses,
  onSelectWarehouseLayout,
}: WarehouseListViewProps) {
  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedCapacityStatus, setSelectedCapacityStatus] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modal
  const [selectedWarehouseForModal, setSelectedWarehouseForModal] =
    useState<WarehouseDetail | null>(null);

  // Filtered warehouses
  const filteredWarehouses = useMemo(() => {
    return warehouses.filter((wh) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        wh.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        wh.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        wh.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
        wh.picName.toLowerCase().includes(searchQuery.toLowerCase());

      const matchRegion =
        selectedRegion === "all" || wh.region === selectedRegion;

      const util = (wh.usedCapacityM3 / wh.capacityM3) * 100;
      let matchCap = true;
      if (selectedCapacityStatus === "normal") matchCap = util < 80;
      else if (selectedCapacityStatus === "padat") matchCap = util >= 80 && util < 90;
      else if (selectedCapacityStatus === "kritis") matchCap = util >= 90;

      return matchSearch && matchRegion && matchCap;
    });
  }, [warehouses, searchQuery, selectedRegion, selectedCapacityStatus]);

  // Pagination slice
  const totalItems = filteredWarehouses.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedWarehouses = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredWarehouses.slice(start, start + pageSize);
  }, [filteredWarehouses, currentPage, pageSize]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedRegion("all");
    setSelectedCapacityStatus("all");
    setCurrentPage(1);
  };

  // KPI Computations
  const averageNationalUtil = useMemo(() => {
    const totalCap = warehouses.reduce((acc, w) => acc + w.capacityM3, 0);
    const totalUsed = warehouses.reduce((acc, w) => acc + w.usedCapacityM3, 0);
    return Math.round((totalUsed / totalCap) * 100);
  }, [warehouses]);

  const totalPalletsStored = useMemo(() => {
    return warehouses.reduce((acc, w) => acc + w.usedPalletSlots, 0);
  }, [warehouses]);

  const criticalHubCount = useMemo(() => {
    return warehouses.filter((w) => (w.usedCapacityM3 / w.capacityM3) * 100 >= 90).length;
  }, [warehouses]);

  return (
    <div className="space-y-5">
      {/* 4 Summary Cards (PeopleOS Magenta Layout) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Jaringan Gudang Provinsi</div>
            <div className="text-2xl font-bold text-[#1F1A24] tabular-nums mt-1">
              38 Hub
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
            <Warehouse className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Utilisasi Kapasitas Nasional</div>
            <div className="text-2xl font-bold text-[#15803D] tabular-nums mt-1">
              {averageNationalUtil}%
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Slot Pallet Terisi</div>
            <div className="text-2xl font-bold text-[#1D4ED8] tabular-nums mt-1">
              {totalPalletsStored.toLocaleString()} Plt
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Hub Kapasitas Kritis (≥ 90%)</div>
            <div className="text-2xl font-bold text-[#B91C1C] tabular-nums mt-1">
              {criticalHubCount} Hub
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center font-bold">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Table Card (Frame 09 - uAnTk) */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
        {/* Card Toolbar */}
        <div className="p-4 border-b border-[#EBE4EA] flex flex-wrap gap-3 items-center justify-between">
          {/* Left: Filters */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari Kode, Nama Hub, Kota, PIC..."
                className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-[#EBE4EA] bg-[#FBF5F9] text-[#1F1A24] focus:bg-white focus:outline-none focus:border-[#C2187A] transition-all"
              />
              <Search className="w-3.5 h-3.5 text-[#6B6275] absolute left-3 top-3 pointer-events-none" />
            </div>

            {/* Region Filter */}
            <select
              value={selectedRegion}
              onChange={(e) => {
                setSelectedRegion(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
            >
              <option value="all">Semua Wilayah Pulau</option>
              <option value="Sumatera">Sumatera</option>
              <option value="Jawa">Jawa</option>
              <option value="Bali-Nusa Tenggara">Bali & Nusa Tenggara</option>
              <option value="Kalimantan">Kalimantan</option>
              <option value="Sulawesi">Sulawesi</option>
              <option value="Maluku-Papua">Maluku & Papua</option>
            </select>

            {/* Capacity Status Filter */}
            <select
              value={selectedCapacityStatus}
              onChange={(e) => {
                setSelectedCapacityStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
            >
              <option value="all">Semua Status Kapasitas</option>
              <option value="normal">Normal (&lt; 80%)</option>
              <option value="padat">Hampir Penuh (80-89%)</option>
              <option value="kritis">Kritis Penuh (≥ 90%)</option>
            </select>

            {/* Reset Button */}
            {(searchQuery ||
              selectedRegion !== "all" ||
              selectedCapacityStatus !== "all") && (
              <button
                onClick={handleResetFilters}
                className="h-9 px-2.5 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#6B6275] flex items-center gap-1.5 transition-colors"
                title="Reset seluruh filter"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="h-11 bg-[#FBF5F9] border-b border-[#EBE4EA] text-[11px] font-semibold text-[#6B6275] uppercase tracking-wider select-none">
                <th className="px-4 py-2">Kode Gudang</th>
                <th className="px-4 py-2">Nama Gudang Distribusi</th>
                <th className="px-4 py-2">Wilayah Regional</th>
                <th className="px-4 py-2">Utilisasi Kapasitas (m3)</th>
                <th className="px-4 py-2">Slot Pallet</th>
                <th className="px-4 py-2">SLA Bongkar Inbound</th>
                <th className="px-4 py-2">PIC Regional & Kontak</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4EA] text-xs">
              {paginatedWarehouses.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center">
                    <div className="max-w-xs mx-auto space-y-2">
                      <div className="w-10 h-10 rounded-full bg-[#FCE7F3] text-[#A3115F] mx-auto flex items-center justify-center font-bold">
                        <Warehouse className="w-5 h-5" />
                      </div>
                      <div className="text-sm font-semibold text-[#1F1A24]">
                        Tidak ada gudang yang cocok
                      </div>
                      <p className="text-xs text-[#6B6275]">
                        Coba periksa kata kunci pencarian atau sesuaikan opsi filter wilayah.
                      </p>
                      <button
                        onClick={handleResetFilters}
                        className="mt-2 px-3 py-1.5 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#A3115F]"
                      >
                        Reset Filter
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedWarehouses.map((wh) => {
                  const utilPercent = Math.round(
                    (wh.usedCapacityM3 / wh.capacityM3) * 100
                  );
                  return (
                    <tr
                      key={wh.id}
                      className="h-14 hover:bg-[#FDF2F8]/60 transition-colors cursor-pointer group"
                      onClick={() => setSelectedWarehouseForModal(wh)}
                    >
                      {/* Kode Gudang */}
                      <td className="px-4 py-2.5 font-bold font-mono text-[#A3115F] tabular-nums">
                        {wh.code}
                      </td>

                      {/* Nama Gudang */}
                      <td className="px-4 py-2.5">
                        <div className="font-semibold text-[#1F1A24] group-hover:text-[#A3115F] transition-colors">
                          {wh.name}
                        </div>
                        <div className="text-[10px] text-[#6B6275]">
                          {wh.city}, {wh.province}
                        </div>
                      </td>

                      {/* Wilayah */}
                      <td className="px-4 py-2.5 text-[#1F1A24]">
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                          {wh.region}
                        </span>
                      </td>

                      {/* Utilisasi Kubikasi with visual bar */}
                      <td className="px-4 py-2.5">
                        <div className="flex justify-between items-center text-[11px] mb-1 tabular-nums font-mono">
                          <span>
                            {wh.usedCapacityM3.toLocaleString()} / {wh.capacityM3.toLocaleString()} m3
                          </span>
                          <strong
                            className={
                              utilPercent >= 90
                                ? "text-[#B91C1C]"
                                : utilPercent >= 80
                                ? "text-[#B45309]"
                                : "text-[#15803D]"
                            }
                          >
                            {utilPercent}%
                          </strong>
                        </div>
                        <div className="w-36 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all ${
                              utilPercent >= 90
                                ? "bg-[#B91C1C]"
                                : utilPercent >= 80
                                ? "bg-[#B45309]"
                                : "bg-[#15803D]"
                            }`}
                            style={{ width: `${Math.min(100, utilPercent)}%` }}
                          />
                        </div>
                      </td>

                      {/* Slot Pallet */}
                      <td className="px-4 py-2.5 font-mono text-[#1F1A24] tabular-nums">
                        {wh.usedPalletSlots.toLocaleString()} / {wh.palletSlots.toLocaleString()} Plt
                      </td>

                      {/* SLA Bongkar Inbound */}
                      <td className="px-4 py-2.5">
                        <span className="flex items-center gap-1 font-semibold text-[#1F1A24]">
                          <Clock className="w-3.5 h-3.5 text-[#6B6275]" />
                          <span>{wh.inboundSlaHours} Jam / FTL</span>
                        </span>
                      </td>

                      {/* PIC & Kontak */}
                      <td className="px-4 py-2.5 text-[#1F1A24]">
                        <div className="font-semibold">{wh.picName}</div>
                        <div className="text-[10px] text-[#6B6275] font-mono">{wh.picPhone}</div>
                      </td>

                      {/* Status Operasional */}
                      <td className="px-4 py-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            wh.operationalStatus === "Aktif Normal"
                              ? "bg-[#DCFCE7] text-[#15803D]"
                              : wh.operationalStatus === "Kapasitas Padat"
                              ? "bg-[#FEF3C7] text-[#B45309]"
                              : "bg-[#FEE2E2] text-[#B91C1C]"
                          }`}
                        >
                          {wh.operationalStatus}
                        </span>
                      </td>

                      {/* Actions */}
                      <td
                        className="px-4 py-2.5 text-right space-x-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => setSelectedWarehouseForModal(wh)}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded-md border border-[#EBE4EA] hover:bg-[#FDF2F8] text-[#1F1A24]"
                        >
                          Detail
                        </button>
                        <button
                          onClick={() => onSelectWarehouseLayout(wh.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold rounded-md bg-[#C2187A] text-white hover:bg-[#A3115F] shadow-xs"
                        >
                          Denah Rak
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <div className="p-4 border-t border-[#EBE4EA] bg-white flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6275]">
          <div className="flex items-center gap-2">
            <span>Menampilkan</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-8 px-2 rounded-md border border-[#EBE4EA] bg-white text-[#1F1A24] font-medium"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>
              dari <strong className="text-[#1F1A24] tabular-nums">{totalItems}</strong> cabang hub provinsi
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`p-1.5 rounded-lg border flex items-center gap-1 transition-colors ${
                currentPage === 1
                  ? "border-gray-200 text-gray-300 cursor-not-allowed"
                  : "border-[#EBE4EA] text-[#1F1A24] hover:bg-[#FDF2F8]"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>

            <span className="px-3 py-1 font-semibold text-[#1F1A24] tabular-nums">
              Halaman {currentPage} dari {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`p-1.5 rounded-lg border flex items-center gap-1 transition-colors ${
                currentPage === totalPages
                  ? "border-gray-200 text-gray-300 cursor-not-allowed"
                  : "border-[#EBE4EA] text-[#1F1A24] hover:bg-[#FDF2F8]"
              }`}
            >
              <span className="hidden sm:inline">Selanjutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Warehouse Detail Modal */}
      <WarehouseDetailModal
        warehouse={selectedWarehouseForModal}
        isOpen={Boolean(selectedWarehouseForModal)}
        onClose={() => setSelectedWarehouseForModal(null)}
        onOpenLayout={(whId) => onSelectWarehouseLayout(whId)}
      />
    </div>
  );
}
