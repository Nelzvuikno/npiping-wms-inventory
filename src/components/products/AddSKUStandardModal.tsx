"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  Box,
  Layers,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  Barcode,
  Scale,
  Calendar,
  Thermometer,
  ShieldCheck,
} from "lucide-react";
import { MasterSKU, ProductCategory, StorageCondition } from "@/types";
import { useAuth } from "@/context/AuthContext";
import {
  validateGS1EAN13,
  calculateCubicVolumeM3,
  calculatePalletGrossWeightKg,
  calculateEAN13Checksum,
} from "@/lib/barcodeUtils";

interface AddSKUStandardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddSKUStandardModal({ isOpen, onClose }: AddSKUStandardModalProps) {
  const { addSKU, skus } = useAuth();

  // Basic Details
  const [skuCode, setSkuCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState<ProductCategory>("Food & Beverage");
  const [brand, setBrand] = useState("");
  const [description, setDescription] = useState("");

  // Barcode
  const [barcodeEAN13, setBarcodeEAN13] = useState("");
  const [barcodeITF14, setBarcodeITF14] = useState("");

  // Shelf Life & RSL Parameters
  const [shelfLifeDays, setShelfLifeDays] = useState(365);
  const [minRSLModernTradePercent, setMinRSLModernTradePercent] = useState(75);
  const [minRSLGeneralTradePercent, setMinRSLGeneralTradePercent] = useState(50);
  const [earlyWarningDays, setEarlyWarningDays] = useState(90);

  // Storage & Physical
  const [storageTemperature, setStorageTemperature] =
    useState<StorageCondition>("Ambient (Suhu Ruang 25-30 C)");
  const [maxStackLayers, setMaxStackLayers] = useState(6);
  const [requiresDryArea, setRequiresDryArea] = useState(true);

  // Multi-UoM
  const [secondaryUoM, setSecondaryUoM] = useState<"Pack" | "Renceng" | "Botol" | "Pouch">("Pack");
  const [pcsPerPack, setPcsPerPack] = useState(6);
  const [tertiaryUoM, setTertiaryUoM] = useState<"Karton" | "Dus" | "Box">("Karton");
  const [packsPerCarton, setPacksPerCarton] = useState(4);
  const [cartonsPerPallet, setCartonsPerPallet] = useState(60);

  // Dimensions & Weight
  const [lengthCm, setLengthCm] = useState(32.0);
  const [widthCm, setWidthCm] = useState(22.0);
  const [heightCm, setHeightCm] = useState(18.0);
  const [grossWeightKg, setGrossWeightKg] = useState(6.5);
  const [netWeightKg, setNetWeightKg] = useState(5.8);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [barcodeValidationState, setBarcodeValidationState] = useState<{
    isValid?: boolean;
    message?: string;
  }>({});

  // Auto-calculated values
  const pcsPerCarton = useMemo(() => pcsPerPack * packsPerCarton, [pcsPerPack, packsPerCarton]);
  const pcsPerPallet = useMemo(() => pcsPerCarton * cartonsPerPallet, [pcsPerCarton, cartonsPerPallet]);
  const volumeM3 = useMemo(() => calculateCubicVolumeM3(lengthCm, widthCm, heightCm), [lengthCm, widthCm, heightCm]);
  const palletGrossWeightKg = useMemo(
    () => calculatePalletGrossWeightKg(cartonsPerPallet, grossWeightKg, 20),
    [cartonsPerPallet, grossWeightKg]
  );

  if (!isOpen) return null;

  const handleGenerateSKU = () => {
    const prefix = category === "Food & Beverage" ? "FMB" : category === "Personal Care" ? "PSC" : category === "Home Care" ? "HMC" : "DRY";
    const rand = Math.floor(100 + Math.random() * 900);
    setSkuCode(`SKU-${prefix}-${rand}`);
    setFormErrors((prev) => {
      const copy = { ...prev };
      delete copy.skuCode;
      return copy;
    });
  };

  const handleBarcodeChange = (val: string) => {
    const clean = val.replace(/\D/g, "").slice(0, 13);
    setBarcodeEAN13(clean);

    if (clean.length === 13) {
      const result = validateGS1EAN13(clean);
      const duplicate = skus.find((s) => s.barcodeEAN13 === clean);
      if (duplicate) {
        setBarcodeValidationState({
          isValid: false,
          message: `Barcode duplikat: sudah terdaftar pada '${duplicate.name}'.`,
        });
      } else if (!result.isValid) {
        setBarcodeValidationState({
          isValid: false,
          message: result.message,
        });
      } else {
        setBarcodeValidationState({
          isValid: true,
          message: "Barcode GS1 EAN-13 valid sesuai standar Modulo-10.",
        });
      }
    } else {
      setBarcodeValidationState({});
    }
  };

  const handleGenerateSampleBarcode = () => {
    const first12 = `899${Math.floor(100000000 + Math.random() * 900000000)}`;
    const checksum = calculateEAN13Checksum(first12);
    const fullBarcode = `${first12}${checksum}`;
    handleBarcodeChange(fullBarcode);
  };

  const validate = () => {
    const errors: Record<string, string> = {};

    if (!skuCode.trim() || skuCode.length < 4) {
      errors.skuCode = "Kode SKU wajib diisi minimal 4 karakter.";
    } else if (skus.some((s) => s.skuCode.toUpperCase() === skuCode.trim().toUpperCase())) {
      errors.skuCode = "Kode SKU sudah digunakan produk lain.";
    }

    if (!name.trim() || name.length < 5) {
      errors.name = "Nama resmi produk minimal 5 karakter.";
    }

    if (!brand.trim()) {
      errors.brand = "Merek dagang produk wajib diisi.";
    }

    if (!barcodeEAN13 || barcodeEAN13.length !== 13) {
      errors.barcodeEAN13 = "Barcode EAN-13 wajib tepat 13 digit angka numerik.";
    } else {
      const bRes = validateGS1EAN13(barcodeEAN13);
      if (!bRes.isValid) {
        errors.barcodeEAN13 = bRes.message || "Barcode tidak valid.";
      } else if (skus.some((s) => s.barcodeEAN13 === barcodeEAN13)) {
        errors.barcodeEAN13 = "Barcode sudah terdaftar pada produk lain.";
      }
    }

    if (shelfLifeDays <= 0) {
      errors.shelfLifeDays = "Total masa simpan wajib lebih dari 0 hari.";
    }

    if (minRSLModernTradePercent < 60 || minRSLModernTradePercent > 90) {
      errors.minRSLModernTradePercent = "Batas RSL Modern Trade berada di antara 60% hingga 90%.";
    }

    if (minRSLGeneralTradePercent < 30 || minRSLGeneralTradePercent > 70) {
      errors.minRSLGeneralTradePercent = "Batas RSL General Trade berada di antara 30% hingga 70%.";
    }

    if (lengthCm <= 0 || widthCm <= 0 || heightCm <= 0) {
      errors.dimensions = "Dimensi panjang, lebar, dan tinggi karton wajib lebih dari 0.";
    }

    if (grossWeightKg <= 0 || netWeightKg <= 0) {
      errors.weight = "Berat kotor dan berat bersih karton wajib lebih dari 0 kg.";
    }

    if (pcsPerPack <= 0 || packsPerCarton <= 0 || cartonsPerPallet <= 0) {
      errors.uom = "Rasio konversi Multi-UoM wajib bilangan bulat positif.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const res = addSKU({
      skuCode: skuCode.trim().toUpperCase(),
      name: name.trim(),
      category,
      brand: brand.trim(),
      description: description.trim(),
      barcodeEAN13: barcodeEAN13.trim(),
      barcodeITF14: barcodeITF14.trim() || undefined,
      shelfLifeDays,
      minRSLModernTradePercent,
      minRSLGeneralTradePercent,
      earlyWarningDays,
      storageTemperature,
      uom: {
        baseUoM: "Pcs",
        secondaryUoM,
        pcsPerPack,
        tertiaryUoM,
        packsPerCarton,
        pcsPerCarton,
        logisticsUoM: "Pallet",
        cartonsPerPallet,
        pcsPerPallet,
      },
      dimensions: {
        lengthCm,
        widthCm,
        heightCm,
        volumeM3,
        grossWeightKg,
        netWeightKg,
        palletGrossWeightKg,
        maxStackLayers,
        requiresDryAreaOrPlasticPallet: requiresDryArea,
      },
      status: "Aktif",
      hasStockOrTransaction: false,
      productType: "Standard",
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
      <div className="w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Box className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Tambah Master SKU Baru (Tanpa Variasi)
              </h2>
              <p className="text-xs text-[#6B6275]">
                Registrasi produk standar FMCG, barcode GS1, dan konfigurasi kemasan 4 level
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

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Section 1: Identitas Produk */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#1F1A24] flex items-center gap-2 text-sm border-b border-[#EBE4EA] pb-1.5">
              <span>1. Identitas & Barcode GS1 Produk</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* SKU Code */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-semibold text-[#1F1A24]">
                    Kode SKU <span className="text-[#B91C1C]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateSKU}
                    className="text-[11px] font-semibold text-[#C2187A] hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Generate Otomatis</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={skuCode}
                  onChange={(e) => setSkuCode(e.target.value.toUpperCase())}
                  placeholder="Contoh: SKU-FMB-042"
                  className={`w-full h-9 px-3 rounded-lg border bg-white uppercase font-mono ${
                    formErrors.skuCode ? "border-[#B91C1C]" : "border-[#EBE4EA] focus:border-[#C2187A]"
                  }`}
                />
                {formErrors.skuCode && (
                  <p className="text-[11px] text-[#B91C1C] mt-1">{formErrors.skuCode}</p>
                )}
              </div>

              {/* Product Name */}
              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Nama Resmi Produk <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Biskuit Kelapa Renyah 300g"
                  className={`w-full h-9 px-3 rounded-lg border bg-white ${
                    formErrors.name ? "border-[#B91C1C]" : "border-[#EBE4EA] focus:border-[#C2187A]"
                  }`}
                />
                {formErrors.name && (
                  <p className="text-[11px] text-[#B91C1C] mt-1">{formErrors.name}</p>
                )}
              </div>

              {/* Category */}
              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Kategori Industri <span className="text-[#B91C1C]">*</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProductCategory)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:border-[#C2187A]"
                >
                  <option value="Food & Beverage">Food & Beverage</option>
                  <option value="Personal Care">Personal Care</option>
                  <option value="Home Care">Home Care</option>
                  <option value="Dry Groceries">Dry Groceries</option>
                </select>
              </div>

              {/* Brand */}
              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Merek Dagang (Brand) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="Contoh: Roma / Mayora"
                  className={`w-full h-9 px-3 rounded-lg border bg-white ${
                    formErrors.brand ? "border-[#B91C1C]" : "border-[#EBE4EA] focus:border-[#C2187A]"
                  }`}
                />
                {formErrors.brand && (
                  <p className="text-[11px] text-[#B91C1C] mt-1">{formErrors.brand}</p>
                )}
              </div>

              {/* GS1 Barcode EAN-13 */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-semibold text-[#1F1A24]">
                    Barcode GS1 EAN-13 (Eaches/Pack) <span className="text-[#B91C1C]">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateSampleBarcode}
                    className="text-[11px] font-semibold text-[#C2187A] hover:underline"
                  >
                    Acak Barcode Valid
                  </button>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    value={barcodeEAN13}
                    onChange={(e) => handleBarcodeChange(e.target.value)}
                    placeholder="13 digit angka numerik..."
                    maxLength={13}
                    className={`w-full h-9 pl-8 pr-3 rounded-lg border bg-white font-mono tabular-nums ${
                      formErrors.barcodeEAN13 || barcodeValidationState.isValid === false
                        ? "border-[#B91C1C] bg-rose-50/30"
                        : barcodeValidationState.isValid
                        ? "border-[#15803D] bg-emerald-50/30"
                        : "border-[#EBE4EA]"
                    }`}
                  />
                  <Barcode className="w-4 h-4 text-[#6B6275] absolute left-2.5 top-2.5 pointer-events-none" />
                </div>
                {barcodeValidationState.message && (
                  <p
                    className={`text-[11px] mt-1 flex items-center gap-1 ${
                      barcodeValidationState.isValid ? "text-[#15803D]" : "text-[#B91C1C]"
                    }`}
                  >
                    {barcodeValidationState.isValid ? (
                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                    ) : (
                      <AlertCircle className="w-3 h-3 shrink-0" />
                    )}
                    <span>{barcodeValidationState.message}</span>
                  </p>
                )}
              </div>

              {/* Barcode ITF-14 */}
              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Barcode Karton ITF-14 (Opsional)
                </label>
                <input
                  type="text"
                  value={barcodeITF14}
                  onChange={(e) => setBarcodeITF14(e.target.value.replace(/\D/g, "").slice(0, 14))}
                  placeholder="14 digit barcode kardus luar..."
                  maxLength={14}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono tabular-nums"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Konfigurasi 4-Level Multi-UoM */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#1F1A24] flex items-center gap-2 text-sm border-b border-[#EBE4EA] pb-1.5">
              <Layers className="w-4 h-4 text-[#C2187A]" />
              <span>2. Konfigurasi Kemasan Bertingkat (Hierarki Multi-UoM)</span>
            </h3>

            <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                {/* Level 1: Base UoM */}
                <div>
                  <label className="block font-semibold text-[#6B6275] mb-1">
                    Level 1 (Base UoM)
                  </label>
                  <input
                    type="text"
                    value="1 Pcs (Eaches)"
                    disabled
                    className="w-full h-9 px-3 rounded-lg border border-gray-200 bg-gray-100 font-bold text-[#1F1A24]"
                  />
                </div>

                {/* Level 2: Secondary UoM */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-semibold text-[#1F1A24]">
                      Level 2 (Secondary)
                    </label>
                    <select
                      value={secondaryUoM}
                      onChange={(e) => setSecondaryUoM(e.target.value as any)}
                      className="text-[11px] border border-[#EBE4EA] rounded bg-white px-1 py-0.5"
                    >
                      <option value="Pack">Pack</option>
                      <option value="Renceng">Renceng</option>
                      <option value="Botol">Botol</option>
                      <option value="Pouch">Pouch</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#6B6275]">1 {secondaryUoM} =</span>
                    <input
                      type="number"
                      min={1}
                      value={pcsPerPack}
                      onChange={(e) => setPcsPerPack(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 h-9 px-2 rounded-lg border border-[#EBE4EA] bg-white text-center font-bold"
                    />
                    <span className="text-[#6B6275]">Pcs</span>
                  </div>
                </div>

                {/* Level 3: Tertiary UoM */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="font-semibold text-[#1F1A24]">
                      Level 3 (Tertiary)
                    </label>
                    <select
                      value={tertiaryUoM}
                      onChange={(e) => setTertiaryUoM(e.target.value as any)}
                      className="text-[11px] border border-[#EBE4EA] rounded bg-white px-1 py-0.5"
                    >
                      <option value="Karton">Karton</option>
                      <option value="Dus">Dus</option>
                      <option value="Box">Box</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#6B6275]">1 {tertiaryUoM} =</span>
                    <input
                      type="number"
                      min={1}
                      value={packsPerCarton}
                      onChange={(e) => setPacksPerCarton(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 h-9 px-2 rounded-lg border border-[#EBE4EA] bg-white text-center font-bold"
                    />
                    <span className="text-[#6B6275]">{secondaryUoM}</span>
                  </div>
                </div>

                {/* Level 4: Pallet */}
                <div>
                  <label className="block font-semibold text-[#1F1A24] mb-1">
                    Level 4 (Logistics Pallet)
                  </label>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#6B6275]">1 Pallet =</span>
                    <input
                      type="number"
                      min={1}
                      value={cartonsPerPallet}
                      onChange={(e) => setCartonsPerPallet(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-16 h-9 px-2 rounded-lg border border-[#EBE4EA] bg-white text-center font-bold"
                    />
                    <span className="text-[#6B6275]">{tertiaryUoM}</span>
                  </div>
                </div>
              </div>

              {/* Conversion Summary Alert */}
              <div className="p-3 rounded-lg bg-white border border-[#EBE4EA] flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#6B6275]">Ringkasan Rasio Konversi:</span>
                <span className="font-bold text-[#A3115F] tabular-nums">
                  1 Pallet = {cartonsPerPallet} {tertiaryUoM} = {cartonsPerPallet * packsPerCarton} {secondaryUoM} = {pcsPerPallet} Pcs
                </span>
              </div>
            </div>
          </div>

          {/* Section 3: Dimensi Fisik & Bobot Karton */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#1F1A24] flex items-center gap-2 text-sm border-b border-[#EBE4EA] pb-1.5">
              <Scale className="w-4 h-4 text-[#C2187A]" />
              <span>3. Dimensi Fisik, Bobot, dan Batas Tumpukan Karton</span>
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Panjang (cm) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={lengthCm}
                  onChange={(e) => setLengthCm(parseFloat(e.target.value) || 0)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Lebar (cm) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={widthCm}
                  onChange={(e) => setWidthCm(parseFloat(e.target.value) || 0)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Tinggi (cm) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={heightCm}
                  onChange={(e) => setHeightCm(parseFloat(e.target.value) || 0)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#6B6275] mb-1">
                  Volume Kubikasi (m3)
                </label>
                <input
                  type="text"
                  value={`${volumeM3} m3`}
                  disabled
                  className="w-full h-9 px-3 rounded-lg border border-gray-200 bg-gray-100 font-mono font-bold text-[#1F1A24]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Berat Kotor Karton (kg) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={grossWeightKg}
                  onChange={(e) => setGrossWeightKg(parseFloat(e.target.value) || 0)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Berat Bersih Karton (kg) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  step="0.05"
                  value={netWeightKg}
                  onChange={(e) => setNetWeightKg(parseFloat(e.target.value) || 0)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Maksimal Tumpuk Karton <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={maxStackLayers}
                  onChange={(e) => setMaxStackLayers(parseInt(e.target.value) || 1)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#6B6275] mb-1">
                  Total Berat Pallet (kg)
                </label>
                <input
                  type="text"
                  value={`${palletGrossWeightKg} kg`}
                  disabled
                  className="w-full h-9 px-3 rounded-lg border border-gray-200 bg-gray-100 font-mono font-bold text-[#15803D]"
                  title="Termasuk tara pallet standar 20 kg"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Masa Simpan & Parameter RSL */}
          <div className="space-y-3">
            <h3 className="font-bold text-[#1F1A24] flex items-center gap-2 text-sm border-b border-[#EBE4EA] pb-1.5">
              <Calendar className="w-4 h-4 text-[#C2187A]" />
              <span>4. Parameter Masa Simpan (Shelf Life) dan Ambang Batas RSL (%)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Total Masa Simpan (Hari) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={shelfLifeDays}
                  onChange={(e) => setShelfLifeDays(parseInt(e.target.value) || 1)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Min. RSL Modern Trade (%) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  min={60}
                  max={90}
                  value={minRSLModernTradePercent}
                  onChange={(e) => setMinRSLModernTradePercent(parseInt(e.target.value) || 75)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
                <span className="text-[10px] text-[#6B6275]">Batas standar 75%</span>
              </div>

              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Min. RSL General Trade (%) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  min={30}
                  max={70}
                  value={minRSLGeneralTradePercent}
                  onChange={(e) => setMinRSLGeneralTradePercent(parseInt(e.target.value) || 50)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
                <span className="text-[10px] text-[#6B6275]">Batas standar 50%</span>
              </div>

              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Peringatan Dini (Hari) <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  value={earlyWarningDays}
                  onChange={(e) => setEarlyWarningDays(parseInt(e.target.value) || 90)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
                <span className="text-[10px] text-[#6B6275]">Alert sebelum expired</span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block font-semibold text-[#1F1A24] mb-1">
                  Kondisi Suhu Simpan <span className="text-[#B91C1C]">*</span>
                </label>
                <select
                  value={storageTemperature}
                  onChange={(e) => setStorageTemperature(e.target.value as StorageCondition)}
                  className="w-full h-9 px-3 rounded-lg border border-[#EBE4EA] bg-white"
                >
                  <option value="Ambient (Suhu Ruang 25-30 C)">Ambient (Suhu Ruang 25-30 C)</option>
                  <option value="Chilled (Suhu Sejuk 18-22 C)">Chilled (Suhu Sejuk 18-22 C)</option>
                  <option value="Cold Storage (2-8 C)">Cold Storage (2-8 C)</option>
                </select>
              </div>

              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={requiresDryArea}
                    onChange={(e) => setRequiresDryArea(e.target.checked)}
                    className="w-4 h-4 rounded border-[#EBE4EA] text-[#C2187A] focus:ring-[#C2187A] accent-[#C2187A]"
                  />
                  <span className="text-xs font-medium text-[#1F1A24]">
                    Wajib Area Kering / Pallet Plastik (Higienis)
                  </span>
                </label>
              </div>
            </div>
          </div>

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
              Simpan Master SKU
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
