"use client";

import React, { useState } from "react";
import {
  X,
  Plus,
  Trash2,
  Layers,
  Box,
  Tag,
  Gift,
  AlertCircle,
  CheckCircle2,
  Barcode,
} from "lucide-react";
import { MasterSKU, ProductCategory, ProductVariantItem, BundlingComponentItem } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { validateGS1EAN13, calculateEAN13Checksum } from "@/lib/barcodeUtils";

interface AddSKUVariantBundlingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddSKUVariantBundlingModal({
  isOpen,
  onClose,
}: AddSKUVariantBundlingModalProps) {
  const { addSKU, skus } = useAuth();

  const [activeTab, setActiveTab] = useState<"variant" | "bundling">("variant");

  // Parent Info
  const [parentSkuCode, setParentSkuCode] = useState("");
  const [parentName, setParentName] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Food & Beverage");
  const [brand, setBrand] = useState("");

  // Tab 1: Variant Product States
  const [variantType, setVariantType] = useState<string>("Varian Rasa / Aroma");
  const [newVariantValue, setNewVariantValue] = useState("");
  const [variantList, setVariantList] = useState<ProductVariantItem[]>([
    {
      id: "var-temp-1",
      variantName: "Rasa Cokelat 250ml",
      skuCode: "SKU-VAR-001-CKL",
      barcodeEAN13: "8992753210107",
      grossWeightKg: 0.28,
      isActive: true,
    },
    {
      id: "var-temp-2",
      variantName: "Rasa Strawberry 250ml",
      skuCode: "SKU-VAR-001-STW",
      barcodeEAN13: "8992753210114",
      grossWeightKg: 0.28,
      isActive: true,
    },
  ]);

  // Tab 2: Bundling Promo States
  const [bundlingBarcodeEAN13, setBundlingBarcodeEAN13] = useState("");
  const [bundlingType, setBundlingType] = useState<
    "Fisik Pabrik (Pre-packed from Plant)" | "Kitting Gudang (Virtual Bundling)"
  >("Kitting Gudang (Virtual Bundling)");
  const [bundlingComponents, setBundlingComponents] = useState<BundlingComponentItem[]>([
    {
      componentSkuId: skus[0]?.id || "sku-001",
      componentSkuCode: skus[0]?.skuCode || "SKU-FMCG-001",
      componentSkuName: skus[0]?.name || "Indomie Goreng Spesial 85g",
      quantityPcs: 2,
    },
  ]);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleAddVariant = () => {
    if (!newVariantValue.trim()) return;

    const codeSuffix = newVariantValue.trim().slice(0, 3).toUpperCase();
    const cleanParentCode = parentSkuCode.trim() || "SKU-VAR-001";
    const subSku = `${cleanParentCode}-${codeSuffix}`;

    // Auto-generate a valid sample EAN-13
    const first12 = `899${Math.floor(100000000 + Math.random() * 900000000)}`;
    const checksum = calculateEAN13Checksum(first12);
    const barcode = `${first12}${checksum}`;

    const newVar: ProductVariantItem = {
      id: `var-${Date.now()}`,
      variantName: `${parentName || "Produk"} - ${newVariantValue.trim()}`,
      skuCode: subSku,
      barcodeEAN13: barcode,
      grossWeightKg: 0.35,
      isActive: true,
    };

    setVariantList((prev) => [...prev, newVar]);
    setNewVariantValue("");
  };

  const handleRemoveVariant = (id: string) => {
    setVariantList((prev) => prev.filter((v) => v.id !== id));
  };

  const handleUpdateVariantItem = (id: string, field: keyof ProductVariantItem, val: any) => {
    setVariantList((prev) =>
      prev.map((v) => (v.id === id ? { ...v, [field]: val } : v))
    );
  };

  const handleAddComponent = () => {
    const availableSKU = skus.find(
      (s) => !bundlingComponents.some((bc) => bc.componentSkuId === s.id)
    ) || skus[0];

    if (!availableSKU) return;

    setBundlingComponents((prev) => [
      ...prev,
      {
        componentSkuId: availableSKU.id,
        componentSkuCode: availableSKU.skuCode,
        componentSkuName: availableSKU.name,
        quantityPcs: 1,
      },
    ]);
  };

  const handleRemoveComponent = (skuId: string) => {
    setBundlingComponents((prev) => prev.filter((c) => c.componentSkuId !== skuId));
  };

  const handleComponentChange = (index: number, skuId: string) => {
    const selected = skus.find((s) => s.id === skuId);
    if (!selected) return;

    setBundlingComponents((prev) =>
      prev.map((c, i) =>
        i === index
          ? {
              ...c,
              componentSkuId: selected.id,
              componentSkuCode: selected.skuCode,
              componentSkuName: selected.name,
            }
          : c
      )
    );
  };

  const handleComponentQtyChange = (index: number, qty: number) => {
    setBundlingComponents((prev) =>
      prev.map((c, i) => (i === index ? { ...c, quantityPcs: Math.max(1, qty) } : c))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!parentSkuCode.trim()) errors.parentSkuCode = "Kode SKU induk wajib diisi.";
    if (!parentName.trim()) errors.parentName = "Nama produk induk wajib diisi.";
    if (!brand.trim()) errors.brand = "Merek dagang produk wajib diisi.";

    if (activeTab === "variant") {
      if (variantList.length === 0) {
        errors.variantList = "Minimal tambahkan 1 varian produk.";
      }
    } else {
      if (bundlingComponents.length === 0) {
        errors.bundlingComponents = "Minimal pilih 1 komponen SKU untuk paket bundling.";
      }
      if (!bundlingBarcodeEAN13 || bundlingBarcodeEAN13.length !== 13) {
        errors.bundlingBarcode = "Barcode EAN-13 paket promo wajib 13 digit angka valid.";
      }
    }

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const baseEan =
      activeTab === "variant"
        ? variantList[0]?.barcodeEAN13 || "8999999999991"
        : bundlingBarcodeEAN13;

    const res = addSKU({
      skuCode: parentSkuCode.trim().toUpperCase(),
      name: parentName.trim(),
      category,
      brand: brand.trim(),
      description:
        activeTab === "variant"
          ? `Produk multi-varian (${variantList.length} varian aktif)`
          : `Paket bundling promo (${bundlingComponents.map((c) => `${c.componentSkuName} x${c.quantityPcs}`).join(", ")})`,
      barcodeEAN13: baseEan,
      shelfLifeDays: 365,
      minRSLModernTradePercent: 75,
      minRSLGeneralTradePercent: 50,
      earlyWarningDays: 90,
      storageTemperature: "Ambient (Suhu Ruang 25-30 C)",
      uom: {
        baseUoM: "Pcs",
        secondaryUoM: "Pack",
        pcsPerPack: 1,
        tertiaryUoM: "Karton",
        packsPerCarton: 24,
        pcsPerCarton: 24,
        logisticsUoM: "Pallet",
        cartonsPerPallet: 40,
        pcsPerPallet: 960,
      },
      dimensions: {
        lengthCm: 35.0,
        widthCm: 25.0,
        heightCm: 20.0,
        volumeM3: 0.0175,
        grossWeightKg: 8.5,
        netWeightKg: 7.8,
        palletGrossWeightKg: 360.0,
        maxStackLayers: 5,
        requiresDryAreaOrPlasticPallet: true,
      },
      status: "Aktif",
      hasStockOrTransaction: false,
      productType: activeTab === "variant" ? "Variant" : "Bundling",
      variants: activeTab === "variant" ? variantList : undefined,
      bundlingComponents: activeTab === "bundling" ? bundlingComponents : undefined,
      bundlingType: activeTab === "bundling" ? bundlingType : undefined,
    });

    if (res.success) {
      alert(res.message);
      onClose();
    } else {
      alert(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Tambah SKU Varian & Paket Promo Bundling
              </h2>
              <p className="text-xs text-[#6B6275]">
                Daftarkan produk dengan varian rasa/gramasi atau paket kombinasi promo
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-6 pt-3 border-b border-[#EBE4EA] flex gap-4 bg-[#FBF5F9] shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("variant")}
            className={`pb-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === "variant"
                ? "border-[#C2187A] text-[#A3115F]"
                : "border-transparent text-[#6B6275] hover:text-[#1F1A24]"
            }`}
          >
            <Tag className="w-4 h-4" />
            <span>Varian Produk (Rasa / Ukuran)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bundling")}
            className={`pb-2.5 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === "bundling"
                ? "border-[#C2187A] text-[#A3115F]"
                : "border-transparent text-[#6B6275] hover:text-[#1F1A24]"
            }`}
          >
            <Gift className="w-4 h-4" />
            <span>Paket Promo Bundling (Banded Pack)</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Header Identitas Induk */}
          <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Kode SKU Induk <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                value={parentSkuCode}
                onChange={(e) => setParentSkuCode(e.target.value.toUpperCase())}
                placeholder="SKU-VAR-001"
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono uppercase"
              />
              {formErrors.parentSkuCode && (
                <p className="text-[10px] text-[#B91C1C] mt-0.5">{formErrors.parentSkuCode}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Nama Produk Induk <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                value={parentName}
                onChange={(e) => setParentName(e.target.value)}
                placeholder="Susu UHT Segar 250ml"
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white"
              />
              {formErrors.parentName && (
                <p className="text-[10px] text-[#B91C1C] mt-0.5">{formErrors.parentName}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">Kategori</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white"
              >
                <option value="Food & Beverage">Food & Beverage</option>
                <option value="Personal Care">Personal Care</option>
                <option value="Home Care">Home Care</option>
                <option value="Dry Groceries">Dry Groceries</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Merek Dagang <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Ultra Milk"
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white"
              />
              {formErrors.brand && (
                <p className="text-[10px] text-[#B91C1C] mt-0.5">{formErrors.brand}</p>
              )}
            </div>
          </div>

          {/* TAB 1: Variant Configuration */}
          {activeTab === "variant" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-[#EBE4EA]">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#1F1A24]">Tipe Atribut:</span>
                  <select
                    value={variantType}
                    onChange={(e) => setVariantType(e.target.value)}
                    className="h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white"
                  >
                    <option value="Varian Rasa / Aroma">Varian Rasa / Aroma</option>
                    <option value="Varian Gramasi Kemasan">Varian Gramasi Kemasan</option>
                    <option value="Tipe Kemasan Fisik">Tipe Kemasan Fisik</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newVariantValue}
                    onChange={(e) => setNewVariantValue(e.target.value)}
                    placeholder="Ketik nilai varian (contoh: Melon)..."
                    className="h-8 px-3 rounded-lg border border-[#EBE4EA] bg-white w-56"
                  />
                  <button
                    type="button"
                    onClick={handleAddVariant}
                    className="h-8 px-3 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Varian</span>
                  </button>
                </div>
              </div>

              {/* Matriks Varian Anak Table */}
              <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
                <table className="w-full text-left">
                  <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[11px] font-semibold text-[#6B6275] uppercase">
                    <tr>
                      <th className="px-3 py-2">Nama Varian</th>
                      <th className="px-3 py-2">Kode SKU Varian *</th>
                      <th className="px-3 py-2">Barcode EAN-13 *</th>
                      <th className="px-3 py-2">Berat Kotor (kg)</th>
                      <th className="px-3 py-2 text-center">Status</th>
                      <th className="px-3 py-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE4EA]">
                    {variantList.map((v) => (
                      <tr key={v.id} className="hover:bg-[#FDF2F8]/40">
                        <td className="px-3 py-2">
                          <input
                            type="text"
                            value={v.variantName}
                            onChange={(e) =>
                              handleUpdateVariantItem(v.id, "variantName", e.target.value)
                            }
                            className="w-full h-7 px-2 border border-transparent hover:border-[#EBE4EA] rounded focus:bg-white font-medium"
                          />
                        </td>
                        <td className="px-3 py-2 font-mono">
                          <input
                            type="text"
                            value={v.skuCode}
                            onChange={(e) =>
                              handleUpdateVariantItem(v.id, "skuCode", e.target.value.toUpperCase())
                            }
                            className="w-full h-7 px-2 border border-transparent hover:border-[#EBE4EA] rounded focus:bg-white font-bold text-[#A3115F]"
                          />
                        </td>
                        <td className="px-3 py-2 font-mono tabular-nums">
                          <input
                            type="text"
                            value={v.barcodeEAN13}
                            maxLength={13}
                            onChange={(e) =>
                              handleUpdateVariantItem(
                                v.id,
                                "barcodeEAN13",
                                e.target.value.replace(/\D/g, "")
                              )
                            }
                            className="w-full h-7 px-2 border border-transparent hover:border-[#EBE4EA] rounded focus:bg-white"
                          />
                        </td>
                        <td className="px-3 py-2 font-mono">
                          <input
                            type="number"
                            step="0.01"
                            value={v.grossWeightKg}
                            onChange={(e) =>
                              handleUpdateVariantItem(
                                v.id,
                                "grossWeightKg",
                                parseFloat(e.target.value) || 0
                              )
                            }
                            className="w-20 h-7 px-2 border border-transparent hover:border-[#EBE4EA] rounded focus:bg-white"
                          />
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span
                            onClick={() =>
                              handleUpdateVariantItem(v.id, "isActive", !v.isActive)
                            }
                            className={`cursor-pointer px-2 py-0.5 rounded text-[10px] font-bold ${
                              v.isActive
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-gray-100 text-gray-500"
                            }`}
                          >
                            {v.isActive ? "Aktif" : "Nonaktif"}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(v.id)}
                            className="p-1 text-gray-400 hover:text-rose-600 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: Bundling Promo Configuration */}
          {activeTab === "bundling" && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-white border border-[#EBE4EA] grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#1F1A24] mb-1">
                    Barcode Paket Promo Bundling (EAN-13) <span className="text-[#B91C1C]">*</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={bundlingBarcodeEAN13}
                      onChange={(e) =>
                        setBundlingBarcodeEAN13(e.target.value.replace(/\D/g, "").slice(0, 13))
                      }
                      placeholder="13 digit barcode promo..."
                      maxLength={13}
                      className="flex-1 h-8 px-2.5 rounded-lg border border-[#EBE4EA] font-mono tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const first12 = `899${Math.floor(100000000 + Math.random() * 900000000)}`;
                        const c = calculateEAN13Checksum(first12);
                        setBundlingBarcodeEAN13(`${first12}${c}`);
                      }}
                      className="px-2.5 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 text-[11px] font-semibold text-[#6B6275]"
                    >
                      Acak Barcode
                    </button>
                  </div>
                  {formErrors.bundlingBarcode && (
                    <p className="text-[10px] text-[#B91C1C] mt-1">{formErrors.bundlingBarcode}</p>
                  )}
                  <p className="text-[10px] text-[#6B6275] mt-1">
                    Barcode stiker khusus paket promo (tidak boleh sama dengan produk individual di dalamnya).
                  </p>
                </div>

                <div>
                  <label className="block font-semibold text-[#1F1A24] mb-1">
                    Tipe Bundling Promo
                  </label>
                  <div className="space-y-1.5 pt-1">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={bundlingType === "Kitting Gudang (Virtual Bundling)"}
                        onChange={() => setBundlingType("Kitting Gudang (Virtual Bundling)")}
                        className="text-[#C2187A] focus:ring-[#C2187A]"
                      />
                      <span>Kitting Gudang (Virtual Bundling - dikemas saat pesanan)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        checked={bundlingType === "Fisik Pabrik (Pre-packed from Plant)"}
                        onChange={() => setBundlingType("Fisik Pabrik (Pre-packed from Plant)")}
                        className="text-[#C2187A] focus:ring-[#C2187A]"
                      />
                      <span>Fisik Pabrik (Pre-packed from Plant - kemasan jadi)</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Bill of Materials Table */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-[#1F1A24]">
                    Komposisi Komponen SKU (Bill of Materials)
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddComponent}
                    className="h-7 px-2.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-[11px] flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>+ Tambah Komponen SKU</span>
                  </button>
                </div>

                <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
                  <table className="w-full text-left">
                    <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[11px] font-semibold text-[#6B6275] uppercase">
                      <tr>
                        <th className="px-3 py-2">Pilih SKU Komponen</th>
                        <th className="px-3 py-2 w-36">Kuantitas Pcs</th>
                        <th className="px-3 py-2 text-right w-16">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBE4EA]">
                      {bundlingComponents.map((comp, idx) => (
                        <tr key={comp.componentSkuId} className="hover:bg-[#FDF2F8]/40">
                          <td className="px-3 py-2">
                            <select
                              value={comp.componentSkuId}
                              onChange={(e) => handleComponentChange(idx, e.target.value)}
                              className="w-full h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white font-medium"
                            >
                              {skus.map((s) => (
                                <option key={s.id} value={s.id}>
                                  [{s.skuCode}] {s.name} ({s.brand})
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <input
                                type="number"
                                min={1}
                                value={comp.quantityPcs}
                                onChange={(e) =>
                                  handleComponentQtyChange(idx, parseInt(e.target.value) || 1)
                                }
                                className="w-20 h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white text-center font-bold"
                              />
                              <span className="text-[#6B6275]">Pcs</span>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => handleRemoveComponent(comp.componentSkuId)}
                              disabled={bundlingComponents.length <= 1}
                              className={`p-1 rounded ${
                                bundlingComponents.length <= 1
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "text-gray-400 hover:text-rose-600"
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-[#EBE4EA] flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold transition-colors shadow-sm"
            >
              Simpan {activeTab === "variant" ? "Varian Produk" : "Paket Bundling"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
