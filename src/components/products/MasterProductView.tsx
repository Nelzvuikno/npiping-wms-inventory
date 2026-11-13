"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Filter,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Box,
  Layers,
  Sparkles,
  Barcode,
  Calendar,
  Scale,
  RotateCcw,
  Upload,
  Download,
  ChevronDown,
  Gift,
  Tag,
  CheckCircle2,
  Lock,
} from "lucide-react";
import { MasterSKU, ProductCategory } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { AddSKUStandardModal } from "./AddSKUStandardModal";
import { AddSKUVariantBundlingModal } from "./AddSKUVariantBundlingModal";
import { ImportExportModal } from "./ImportExportModal";
import { ProductDetailDrawer } from "./ProductDetailDrawer";

export function MasterProductView() {
  const { skus, toggleSKUStatus } = useAuth();

  // Toolbar Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals
  const [isAddStandardOpen, setIsAddStandardOpen] = useState(false);
  const [isAddVariantBundlingOpen, setIsAddVariantBundlingOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [selectedProductForDetail, setSelectedProductForDetail] = useState<MasterSKU | null>(null);
  const [isAddDropdownOpen, setIsAddDropdownOpen] = useState(false);
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);

  // Distinct Brands
  const distinctBrands = useMemo(() => {
    const set = new Set<string>();
    skus.forEach((s) => {
      if (s.brand) set.add(s.brand);
    });
    return Array.from(set).sort();
  }, [skus]);

  // Filtered SKUs
  const filteredSKUs = useMemo(() => {
    return skus.filter((item) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        item.skuCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.barcodeEAN13.includes(searchQuery) ||
        (item.barcodeITF14 && item.barcodeITF14.includes(searchQuery));

      const matchCategory =
        selectedCategory === "all" || item.category === selectedCategory;

      const matchBrand =
        selectedBrand === "all" || item.brand === selectedBrand;

      const matchStatus =
        selectedStatus === "all" || item.status === selectedStatus;

      return matchSearch && matchCategory && matchBrand && matchStatus;
    });
  }, [skus, searchQuery, selectedCategory, selectedBrand, selectedStatus]);

  // Pagination Slice
  const totalItems = filteredSKUs.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedSKUs = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredSKUs.slice(start, start + pageSize);
  }, [filteredSKUs, currentPage, pageSize]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedBrand("all");
    setSelectedStatus("all");
    setCurrentPage(1);
  };

  const handleExportCSV = () => {
    const headers = [
      "Kode SKU",
      "Nama Produk",
      "Kategori",
      "Merek",
      "Barcode EAN-13",
      "Barcode ITF-14",
      "Masa Simpan (Hari)",
      "Min RSL MT (%)",
      "Min RSL GT (%)",
      "Rasio Kemasan",
      "Volume Karton (m3)",
      "Berat Kotor Karton (kg)",
      "Suhu Simpan",
      "Status",
    ];

    const rows = filteredSKUs.map((s) => [
      s.skuCode,
      `"${s.name}"`,
      s.category,
      s.brand,
      s.barcodeEAN13,
      s.barcodeITF14 || "-",
      s.shelfLifeDays,
      `${s.minRSLModernTradePercent}%`,
      `${s.minRSLGeneralTradePercent}%`,
      `"1 Plt=${s.uom.cartonsPerPallet} Ktn=${s.uom.pcsPerPallet} Pcs"`,
      s.dimensions.volumeM3,
      s.dimensions.grossWeightKg,
      `"${s.storageTemperature}"`,
      s.status,
    ]);

    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `Export_Master_SKU_Npiping_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5">
      {/* Overview Stat Cards (PeopleOS Magenta Theme) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Total Master SKU FMCG</div>
            <div className="text-2xl font-bold text-[#1F1A24] tabular-nums mt-1">
              {skus.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
            <Box className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">SKU Aktif Siap Edar</div>
            <div className="text-2xl font-bold text-[#15803D] tabular-nums mt-1">
              {skus.filter((s) => s.status === "Aktif").length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">SKU Bervarian (Rasa/Ukuran)</div>
            <div className="text-2xl font-bold text-[#1D4ED8] tabular-nums mt-1">
              {skus.filter((s) => s.productType === "Variant").length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center font-bold">
            <Tag className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Paket Bundling Promo</div>
            <div className="text-2xl font-bold text-[#C2187A] tabular-nums mt-1">
              {skus.filter((s) => s.productType === "Bundling").length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
            <Gift className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Table Card (Frame 06 - g5FyoP) */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
        {/* Card Toolbar */}
        <div className="p-4 border-b border-[#EBE4EA] flex flex-wrap gap-3 items-center justify-between">
          {/* Left: Search & Filter Inputs */}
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
                placeholder="Cari SKU, Nama, Barcode EAN-13..."
                className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-[#EBE4EA] bg-[#FBF5F9] text-[#1F1A24] focus:bg-white focus:outline-none focus:border-[#C2187A] transition-all"
              />
              <Search className="w-3.5 h-3.5 text-[#6B6275] absolute left-3 top-3 pointer-events-none" />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
            >
              <option value="all">Semua Kategori</option>
              <option value="Food & Beverage">Food & Beverage</option>
              <option value="Personal Care">Personal Care</option>
              <option value="Home Care">Home Care</option>
              <option value="Dry Groceries">Dry Groceries</option>
            </select>

            {/* Brand Filter */}
            <select
              value={selectedBrand}
              onChange={(e) => {
                setSelectedBrand(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
            >
              <option value="all">Semua Merek</option>
              {distinctBrands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
            >
              <option value="all">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>

            {/* Reset Filters button */}
            {(searchQuery ||
              selectedCategory !== "all" ||
              selectedBrand !== "all" ||
              selectedStatus !== "all") && (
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

          {/* Right: Import, Export, and Add SKU Dropdown Button */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Import Button */}
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white hover:bg-[#FDF2F8] text-xs font-semibold text-[#1F1A24] flex items-center gap-1.5 transition-colors"
              title="Import Data Produk dari Spreadsheet Excel (.xlsx / .csv)"
            >
              <Upload className="w-3.5 h-3.5 text-[#6B6275]" />
              <span>Import Excel</span>
            </button>

            {/* Export Button */}
            <button
              onClick={handleExportCSV}
              className="h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white hover:bg-[#FDF2F8] text-xs font-semibold text-[#1F1A24] flex items-center gap-1.5 transition-colors"
              title="Export Katalog Master SKU ke Berkas Spreadsheet CSV"
            >
              <Download className="w-3.5 h-3.5 text-[#6B6275]" />
              <span>Export Data</span>
            </button>

            {/* Primary Dropdown Add Button */}
            <div className="relative">
              <button
                onClick={() => setIsAddDropdownOpen(!isAddDropdownOpen)}
                className="h-9 px-3.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Plus className="w-4 h-4" />
                <span>+ Tambah Produk</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>

              {isAddDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setIsAddDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-1.5 w-64 bg-white rounded-xl shadow-lg border border-[#EBE4EA] z-40 py-1.5 text-xs text-left">
                    <button
                      onClick={() => {
                        setIsAddStandardOpen(true);
                        setIsAddDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2 hover:bg-[#FDF2F8] text-[#1F1A24] flex items-center gap-2"
                    >
                      <Box className="w-4 h-4 text-[#C2187A]" />
                      <div>
                        <div className="font-bold">SKU Standar (Tanpa Variasi)</div>
                        <div className="text-[10px] text-[#6B6275]">
                          Kemasan tunggal dengan rasio 4 level UoM
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        setIsAddVariantBundlingOpen(true);
                        setIsAddDropdownOpen(false);
                      }}
                      className="w-full px-3.5 py-2 hover:bg-[#FDF2F8] text-[#1F1A24] flex items-center gap-2 border-t border-[#EBE4EA]"
                    >
                      <Tag className="w-4 h-4 text-[#1D4ED8]" />
                      <div>
                        <div className="font-bold">SKU dengan Variasi / Promo</div>
                        <div className="text-[10px] text-[#6B6275]">
                          Varian rasa/gramasi atau paket bundling banded pack
                        </div>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="h-11 bg-[#FBF5F9] border-b border-[#EBE4EA] text-[11px] font-semibold text-[#6B6275] uppercase tracking-wider select-none">
                <th className="px-4 py-2">Kode SKU</th>
                <th className="px-4 py-2">Nama Produk</th>
                <th className="px-4 py-2">Kategori & Merek</th>
                <th className="px-4 py-2">Barcode EAN-13</th>
                <th className="px-4 py-2">Konversi Multi-UoM</th>
                <th className="px-4 py-2">Masa Simpan & RSL</th>
                <th className="px-4 py-2">Bobot & Kubikasi</th>
                <th className="px-4 py-2">Kondisi Simpan</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4EA] text-xs">
              {paginatedSKUs.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center">
                    <div className="max-w-xs mx-auto space-y-2">
                      <div className="w-10 h-10 rounded-full bg-[#FCE7F3] text-[#A3115F] mx-auto flex items-center justify-center font-bold">
                        <Box className="w-5 h-5" />
                      </div>
                      <div className="text-sm font-semibold text-[#1F1A24]">
                        Tidak ada master SKU yang cocok
                      </div>
                      <p className="text-xs text-[#6B6275]">
                        Coba periksa kata kunci pencarian atau sesuaikan opsi filter kategori dan status.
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
                paginatedSKUs.map((p) => (
                  <tr
                    key={p.id}
                    className="h-14 hover:bg-[#FDF2F8]/60 transition-colors cursor-pointer group"
                    onClick={() => setSelectedProductForDetail(p)}
                  >
                    {/* Kode SKU */}
                    <td className="px-4 py-2.5 font-bold font-mono text-[#1F1A24] tabular-nums">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#A3115F]">{p.skuCode}</span>
                        {p.hasStockOrTransaction && (
                          <span title="Rasio UoM Terkunci (Ada stok)">
                            <Lock className="w-3 h-3 text-[#B45309]" />
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Nama Produk */}
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-[#1F1A24] group-hover:text-[#A3115F] transition-colors truncate max-w-[200px]" title={p.name}>
                        {p.name}
                      </div>
                      <div className="text-[10px] text-[#6B6275]">
                        {p.productType === "Variant"
                          ? `${p.variants?.length || 0} varian rasa`
                          : p.productType === "Bundling"
                          ? `Bundling ${p.bundlingComponents?.length || 0} SKU`
                          : "Standar eaches"}
                      </div>
                    </td>

                    {/* Kategori & Merek */}
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-[#1F1A24]">{p.category}</div>
                      <div className="text-[11px] text-[#6B6275]">{p.brand}</div>
                    </td>

                    {/* Barcode EAN-13 */}
                    <td className="px-4 py-2.5 font-mono text-[#1F1A24] tabular-nums">
                      <div className="flex items-center gap-1.5">
                        <Barcode className="w-3.5 h-3.5 text-[#6B6275]" />
                        <span>{p.barcodeEAN13}</span>
                      </div>
                    </td>

                    {/* Konversi Multi-UoM */}
                    <td className="px-4 py-2.5 font-mono text-[11px] text-[#1F1A24] tabular-nums">
                      <span className="bg-gray-50 border border-gray-200 px-1.5 py-0.5 rounded">
                        1 Plt = {p.uom.cartonsPerPallet} Ktn = {p.uom.pcsPerPallet} Pcs
                      </span>
                    </td>

                    {/* Masa Simpan & RSL */}
                    <td className="px-4 py-2.5 tabular-nums">
                      <div className="font-bold text-[#1F1A24]">{p.shelfLifeDays} Hari</div>
                      <div className="text-[10px] text-[#15803D] font-semibold">
                        RSL Min. {p.minRSLModernTradePercent}%
                      </div>
                    </td>

                    {/* Bobot & Kubikasi */}
                    <td className="px-4 py-2.5 font-mono text-[11px] text-[#1F1A24] tabular-nums">
                      <div>{p.dimensions.grossWeightKg} kg/ktn</div>
                      <div className="text-[10px] text-[#6B6275]">{p.dimensions.volumeM3} m3</div>
                    </td>

                    {/* Kondisi Simpan */}
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          p.storageTemperature.includes("Ambient")
                            ? "bg-amber-50 text-amber-800 border border-amber-200"
                            : "bg-sky-50 text-sky-800 border border-sky-200"
                        }`}
                      >
                        {p.storageTemperature.split(" ")[0]}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          p.status === "Aktif"
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>

                    {/* Aksi Menu */}
                    <td
                      className="px-4 py-2.5 text-right relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() =>
                          setActiveActionMenuId(activeActionMenuId === p.id ? null : p.id)
                        }
                        className="p-1 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-gray-100 transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {activeActionMenuId === p.id && (
                        <>
                          <div
                            className="fixed inset-0 z-30"
                            onClick={() => setActiveActionMenuId(null)}
                          />
                          <div className="absolute right-4 mt-1 w-44 bg-white rounded-xl shadow-lg border border-[#EBE4EA] z-40 py-1.5 text-left text-xs">
                            <button
                              onClick={() => {
                                setSelectedProductForDetail(p);
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 hover:bg-[#FDF2F8] text-[#1F1A24] font-medium"
                            >
                              Lihat Detail SKU
                            </button>
                            <button
                              onClick={() => {
                                setSelectedProductForDetail(p);
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 hover:bg-[#FDF2F8] text-[#1F1A24] font-medium"
                            >
                              Edit Atribut Produk
                            </button>
                            <button
                              onClick={() => {
                                toggleSKUStatus(p.id);
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 hover:bg-rose-50 text-rose-700 font-medium"
                            >
                              {p.status === "Aktif" ? "Nonaktifkan SKU" : "Aktifkan SKU"}
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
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
            <span>dari <strong className="text-[#1F1A24] tabular-nums">{totalItems}</strong> master produk FMCG</span>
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

      {/* Modals & Drawers */}
      <AddSKUStandardModal
        isOpen={isAddStandardOpen}
        onClose={() => setIsAddStandardOpen(false)}
      />

      <AddSKUVariantBundlingModal
        isOpen={isAddVariantBundlingOpen}
        onClose={() => setIsAddVariantBundlingOpen(false)}
      />

      <ImportExportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
      />

      <ProductDetailDrawer
        product={selectedProductForDetail}
        onClose={() => setSelectedProductForDetail(null)}
      />
    </div>
  );
}
