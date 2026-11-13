"use client";

import React, { useState, useMemo } from "react";
import {
  Layers,
  Search,
  Filter,
  FileSpreadsheet,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ArrowRight,
  TrendingDown,
  Building2,
  Lock,
  Box,
  Eye,
  History,
} from "lucide-react";
import { MultiBinStockItem, ProductCategory } from "@/types";
import { INITIAL_MULTI_BIN_STOCKS } from "@/lib/multiBinData";
import { ALL_38_PROVINCIAL_HUBS } from "@/lib/doiData";
import { SKUMultiBinDetailModal } from "./SKUMultiBinDetailModal";

export function MultiBinStockView() {
  const [stocks, setStocks] = useState<MultiBinStockItem[]>(INITIAL_MULTI_BIN_STOCKS);

  // UoM Display Mode: 'karton' | 'pcs' | 'pallet'
  const [uomDisplay, setUomDisplay] = useState<"karton" | "pcs" | "pallet">("karton");

  // Filters
  const [selectedWarehouseId, setSelectedWarehouseId] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStockFilter, setSelectedStockFilter] = useState("all");

  // Modal
  const [selectedSKUForDetail, setSelectedSKUForDetail] = useState<MultiBinStockItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Convert raw pcs to selected UoM
  const renderQty = (pcs: number) => {
    if (uomDisplay === "pcs") {
      return `${pcs.toLocaleString("id-ID")} Pcs`;
    }
    if (uomDisplay === "pallet") {
      const pallets = (pcs / (40 * 80)).toFixed(1);
      return `${pallets} Plt`;
    }
    // Default: Karton
    const cartons = Math.round(pcs / 40);
    return `${cartons.toLocaleString("id-ID")} Krt`;
  };

  // KPI Calculations
  const totalStockPcs = useMemo(() => {
    return stocks.reduce((acc, s) => acc + s.totalStockPcs, 0);
  }, [stocks]);

  const totalStockCartons = Math.round(totalStockPcs / 40);
  const totalStockPallets = Math.round(totalStockCartons / 80);

  const totalQuarantinePcs = useMemo(() => {
    return stocks.reduce((acc, s) => acc + s.totalQuarantinePcs, 0);
  }, [stocks]);

  const totalInventoryValue = totalStockCartons * 125000;

  // Filtered Stock Items
  const filteredStocks = useMemo(() => {
    return stocks.filter((s) => {
      const matchSearch =
        searchQuery.trim() === "" ||
        s.skuCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.skuName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.barcodeEAN13.includes(searchQuery);

      const matchCat =
        selectedCategory === "all" || s.category === selectedCategory;

      let matchFilter = true;
      const available = s.totalStockPcs - s.totalAllocatedPcs - s.totalQuarantinePcs;
      if (selectedStockFilter === "menipis") matchFilter = available > 0 && available < 10000;
      else if (selectedStockFilter === "habis") matchFilter = available <= 0;
      else if (selectedStockFilter === "overstock") matchFilter = available > 40000;

      return matchSearch && matchCat && matchFilter;
    });
  }, [stocks, searchQuery, selectedCategory, selectedStockFilter]);

  const activeWarehouse = ALL_38_PROVINCIAL_HUBS.find((h) => h.id === selectedWarehouseId);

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
        {/* Card 1: Nilai Persediaan Aktif */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#C2187A] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Total Nilai Persediaan Siap Jual
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Box className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-xl font-bold text-[#1F1A24] tabular-nums truncate">
              {formatRupiah(totalInventoryValue)}
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Status Available for Sale
          </p>
        </div>

        {/* Card 2: Total Fisik */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#C2187A] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Total Kuantitas Fisik Tersimpan
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#15803D] tabular-nums">
              {totalStockCartons.toLocaleString("id-ID")} Karton
            </span>
            <span className="text-[11px] font-semibold text-[#15803D]">
              (~{totalStockPallets} Pallet)
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            {totalStockPcs.toLocaleString("id-ID")} Pcs terpetakan di multi-bin
          </p>
        </div>

        {/* Card 3: SKU Aktif */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#0284C7] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Total SKU Aktif Berstok
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center font-bold">
              <Box className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#0284C7] tabular-nums">
              {stocks.length} SKU FMCG
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            Produk terdaftar aktif multi-UoM
          </p>
        </div>

        {/* Card 4: Karantina & Ditahan */}
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs relative overflow-hidden group hover:border-[#EF4444] transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#6B6275]">
              Total Karantina &amp; On-Hold
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#FEE2E2] text-[#B91C1C] flex items-center justify-center font-bold">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-[#B91C1C] tabular-nums">
              {Math.round(totalQuarantinePcs / 40)} Karton
            </span>
            <span className="text-[11px] font-semibold text-[#B91C1C]">
              Terkunci
            </span>
          </div>
          <p className="text-[11px] text-[#6B6275] mt-1">
            BIN-QUARANTINE-01 &amp; investigasi mutu
          </p>
        </div>
      </div>

      {/* Main Console Box */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
        {/* Header & UoM Switcher */}
        <div className="px-6 pt-5 pb-3 border-b border-[#EBE4EA] flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-[#1F1A24]">
              Buku Besar Saldo Persediaan Multi-Bin Terpadu
            </h3>
            <p className="text-xs text-[#6B6275] mt-0.5">
              Posisi fisik barang di 38 hub provinsi tanpa selisih persediaan siluman
            </p>
          </div>

          {/* 1-Click UoM Switcher (Acceptance Criteria A.2) */}
          <div className="flex items-center gap-1 bg-[#FBF5F9] p-1 rounded-xl border border-[#EBE4EA] text-xs">
            <span className="text-[11px] font-semibold text-[#6B6275] px-2">
              Satuan Tampilan:
            </span>
            <button
              type="button"
              onClick={() => setUomDisplay("karton")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                uomDisplay === "karton"
                  ? "bg-[#C2187A] text-white shadow-xs"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Karton (Kemasan Luar)
            </button>
            <button
              type="button"
              onClick={() => setUomDisplay("pcs")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                uomDisplay === "pcs"
                  ? "bg-[#C2187A] text-white shadow-xs"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Pcs (Dasar)
            </button>
            <button
              type="button"
              onClick={() => setUomDisplay("pallet")}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                uomDisplay === "pallet"
                  ? "bg-[#C2187A] text-white shadow-xs"
                  : "text-[#6B6275] hover:text-[#1F1A24]"
              }`}
            >
              Pallet (Beban)
            </button>
          </div>
        </div>

        {/* Global Toolbar Filters & Warehouse Switcher (Acceptance Criteria B) */}
        <div className="p-6 border-b border-[#EBE4EA] bg-[#FDF2F8]/30 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Warehouse Switcher */}
            <div>
              <label className="block text-[10px] font-bold text-[#6B6275] uppercase mb-1">
                Pilih Gudang Terpusat:
              </label>
              <select
                value={selectedWarehouseId}
                onChange={(e) => setSelectedWarehouseId(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white text-xs font-semibold focus:outline-none focus:border-[#C2187A]"
              >
                <option value="all">Konsolidasi Nasional (Seluruh 38 Gudang)</option>
                {ALL_38_PROVINCIAL_HUBS.map((wh) => (
                  <option key={wh.id} value={wh.id}>
                    {wh.code} - {wh.name} ({wh.region})
                  </option>
                ))}
              </select>
            </div>

            {/* Instant SKU / Barcode Search */}
            <div>
              <label className="block text-[10px] font-bold text-[#6B6275] uppercase mb-1">
                Pencarian SKU:
              </label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#6B6275]" />
                <input
                  type="text"
                  placeholder="Kode SKU, Nama, atau Barcode..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-9 pl-9 pr-3 rounded-lg border border-[#EBE4EA] bg-white text-xs placeholder:text-[#6B6275] focus:outline-none focus:border-[#C2187A]"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-[10px] font-bold text-[#6B6275] uppercase mb-1">
                Kategori Produk:
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white text-xs font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="all">Semua Kategori</option>
                <option value="Food & Beverage">Food &amp; Beverage</option>
                <option value="Personal Care">Personal Care</option>
                <option value="Home Care">Home Care</option>
                <option value="Dry Groceries">Dry Groceries</option>
              </select>
            </div>

            {/* Availability Filter */}
            <div>
              <label className="block text-[10px] font-bold text-[#6B6275] uppercase mb-1">
                Status Ketersediaan:
              </label>
              <select
                value={selectedStockFilter}
                onChange={(e) => setSelectedStockFilter(e.target.value)}
                className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white text-xs font-medium focus:outline-none focus:border-[#C2187A]"
              >
                <option value="all">Semua Stok</option>
                <option value="menipis">Stok Menipis (&lt; Safety Stock)</option>
                <option value="habis">Stok Kritis / Habis (0)</option>
                <option value="overstock">Stok Overstock (&gt; 40k Pcs)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <span className="text-[#6B6275]">
              Menampilkan {filteredStocks.length} SKU di{" "}
              <strong>{activeWarehouse ? activeWarehouse.name : "Agregasi 38 Hub Nasional"}</strong>
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => showToast("Buku besar saldo stok berhasil disinkronisasi.")}
                className="px-3 h-8 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#1F1A24] flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#C2187A]" />
                <span>Refresh Saldo</span>
              </button>
              <button
                type="button"
                onClick={() => showToast("Laporan Kartu Stok berhasil diekspor dalam format Excel (.xlsx).")}
                className="px-3 h-8 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-xs"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Export Kartu Stok</span>
              </button>
            </div>
          </div>
        </div>

        {/* Aggregated Multi-Bin Table (Acceptance Criteria C) */}
        <div className="p-6">
          {filteredStocks.length === 0 ? (
            <div className="p-12 text-center border border-dashed border-[#EBE4EA] rounded-xl text-[#6B6275]">
              Tidak ada produk yang cocok dengan parameter filter.
            </div>
          ) : (
            <div className="border border-[#EBE4EA] rounded-xl overflow-x-auto bg-white">
              <table className="w-full text-left border-collapse">
                <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-bold text-[#6B6275] uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Kode SKU &amp; Nama Produk</th>
                    <th className="px-3 py-3">Kategori</th>
                    <th className="px-3 py-3 text-right">Siap Jual (Available)</th>
                    <th className="px-3 py-3 text-right">Teralokasi (Allocated)</th>
                    <th className="px-3 py-3 text-right">In-Transit STO</th>
                    <th className="px-3 py-3 text-right">Ditahan QC</th>
                    <th className="px-3 py-3 text-right">Karantina Rusak</th>
                    <th className="px-3 py-3 text-right">Total On-Hand</th>
                    <th className="px-4 py-3 text-center">Aksi Rincian</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE4EA] text-xs">
                  {filteredStocks.map((item) => {
                    const availablePcs =
                      item.totalStockPcs - item.totalAllocatedPcs - item.totalQuarantinePcs;

                    return (
                      <tr key={item.id} className="hover:bg-[#FDF2F8]/30 transition-colors">
                        {/* SKU */}
                        <td className="px-4 py-3 font-medium">
                          <div className="font-mono font-bold text-[#A3115F]">{item.skuCode}</div>
                          <div className="font-bold text-[#1F1A24] text-[11px] mt-0.5">{item.skuName}</div>
                          <div className="text-[10px] text-[#6B6275] font-mono mt-0.5">
                            EAN: {item.barcodeEAN13}
                          </div>
                        </td>

                        {/* Category */}
                        <td className="px-3 py-3">
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-gray-100 text-[#1F1A24]">
                            {item.category}
                          </span>
                        </td>

                        {/* Available */}
                        <td className="px-3 py-3 text-right font-mono font-bold text-[#15803D]">
                          <span className="px-2 py-0.5 rounded-full bg-[#DCFCE7] inline-block">
                            {renderQty(availablePcs)}
                          </span>
                        </td>

                        {/* Allocated */}
                        <td className="px-3 py-3 text-right font-mono font-bold text-[#0284C7]">
                          <span className="px-2 py-0.5 rounded-full bg-[#E0F2FE] inline-block">
                            {renderQty(item.totalAllocatedPcs)}
                          </span>
                        </td>

                        {/* In-Transit */}
                        <td className="px-3 py-3 text-right font-mono font-semibold text-[#6B6275]">
                          {renderQty(0)}
                        </td>

                        {/* On-Hold */}
                        <td className="px-3 py-3 text-right font-mono font-semibold text-[#B45309]">
                          {renderQty(0)}
                        </td>

                        {/* Quarantine */}
                        <td className="px-3 py-3 text-right font-mono font-bold text-[#B91C1C]">
                          {item.totalQuarantinePcs > 0 ? (
                            <span className="px-2 py-0.5 rounded-full bg-[#FEE2E2] inline-block">
                              {renderQty(item.totalQuarantinePcs)}
                            </span>
                          ) : (
                            <span className="text-[#6B6275] font-normal">0</span>
                          )}
                        </td>

                        {/* Total On-Hand */}
                        <td className="px-3 py-3 text-right font-mono font-bold text-[#1F1A24]">
                          {renderQty(item.totalStockPcs)}
                        </td>

                        {/* Action buttons */}
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setSelectedSKUForDetail(item)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-[11px] transition-colors flex items-center gap-1 shadow-xs"
                            >
                              <Layers className="w-3.5 h-3.5" />
                              <span>Alokasi Bin ({item.binLocations.length})</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Modal Detail Multi-Bin SKU */}
      <SKUMultiBinDetailModal
        stockItem={selectedSKUForDetail}
        isOpen={!!selectedSKUForDetail}
        onClose={() => setSelectedSKUForDetail(null)}
        warehouseName={activeWarehouse ? activeWarehouse.name : "DC Hub Surabaya Rungkut"}
        onUpdateHoldStatus={(skuId, binCode, isHold, reason) => {
          showToast(`Stok bin ${binCode} berhasil diubah status: ${reason}`);
        }}
      />
    </div>
  );
}
