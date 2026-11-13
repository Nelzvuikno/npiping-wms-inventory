"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Box,
  Barcode,
  Scale,
  Printer,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ShieldAlert,
  ArrowRight,
  Layers,
  Truck,
  Building2,
  FileText,
  User,
} from "lucide-react";
import {
  DeliveryOrder,
  PackingItemVerification,
  ShippingLabelData,
} from "@/types";
import { useAuth } from "@/context/AuthContext";
import { INITIAL_DELIVERY_ORDERS } from "@/lib/outboundData";
import { ThermalShippingLabelModal } from "./ThermalShippingLabelModal";
import { DeliveryNoteModal } from "./DeliveryNoteModal";
import { SupervisorWeightOverrideModal } from "./SupervisorWeightOverrideModal";

const QC_STATIONS = [
  { id: "STATION-QC-01", name: "Meja Stasiun Packing QC 01 (Dermaga Barat)" },
  { id: "STATION-QC-02", name: "Meja Stasiun Packing QC 02 (Dermaga Timur)" },
];

export function PackingStationView() {
  const { currentUser, activeWarehouse } = useAuth();

  const [activeStationId, setActiveStationId] = useState("STATION-QC-02");
  const [selectedDoId, setSelectedDoId] = useState<string>(
    INITIAL_DELIVERY_ORDERS[0].id
  );

  const activeDO = useMemo(() => {
    return (
      INITIAL_DELIVERY_ORDERS.find((d) => d.id === selectedDoId) ||
      INITIAL_DELIVERY_ORDERS[0]
    );
  }, [selectedDoId]);

  // Verified items state for active DO
  const [items, setItems] = useState<PackingItemVerification[]>([
    {
      skuCode: "SKU-FMCG-001",
      skuName: "Indomie Mie Instan Goreng Spesial 85g",
      batchNumber: "BN20261101A",
      expDate: "2027-07-01",
      targetCartons: 12,
      verifiedCartons: 12,
      unitWeightKg: 3.4,
      status: "VERIFIED_100%",
    },
    {
      skuCode: "SKU-FMCG-002",
      skuName: "Teh Botol Sosro Kotak 250ml",
      batchNumber: "BN20261015B",
      expDate: "2027-05-15",
      targetCartons: 8,
      verifiedCartons: 7, // 7 of 8
      unitWeightKg: 6.5,
      status: "IN_PROGRESS",
    },
  ]);

  // Multi-Koli management
  const [koliIndex, setKoliIndex] = useState(1);
  const [totalKoli, setTotalKoli] = useState(2);

  // Digital Scale live weight state
  // Theoretical weight: sum(verifiedCartons * unitWeightKg) + empty box tare (0.35 kg)
  const tareBoxKg = 0.35;
  const theoreticalWeightKg = useMemo(() => {
    const raw = items.reduce(
      (sum, it) => sum + it.verifiedCartons * it.unitWeightKg,
      0
    );
    return Number((raw + tareBoxKg).toFixed(2));
  }, [items]);

  const [liveScaleWeight, setLiveScaleWeight] = useState<number>(theoreticalWeightKg);
  const [isOverridden, setIsOverridden] = useState(false);
  const [overrideSupervisor, setOverrideSupervisor] = useState("");
  const [overrideReason, setOverrideReason] = useState("");

  // Barcode scanner inputs & feedbacks
  const [barcodeInput, setBarcodeInput] = useState("");
  const [scanAlert, setScanAlert] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Modals state
  const [isLabelModalOpen, setIsLabelModalOpen] = useState(false);
  const [isDeliveryNoteOpen, setIsDeliveryNoteOpen] = useState(false);
  const [isOverrideModalOpen, setIsOverrideModalOpen] = useState(false);
  const [lastPrintedLabel, setLastPrintedLabel] = useState<ShippingLabelData | null>(null);

  // Weight tolerance calculation: +/- 3.0%
  const minAllowedWeightKg = Number((theoreticalWeightKg * 0.97).toFixed(2));
  const maxAllowedWeightKg = Number((theoreticalWeightKg * 1.03).toFixed(2));
  const isWeightValid =
    isOverridden ||
    (liveScaleWeight >= minAllowedWeightKg && liveScaleWeight <= maxAllowedWeightKg);

  // Progress metrics
  const totalTargetCartons = items.reduce((sum, it) => sum + it.targetCartons, 0);
  const totalVerifiedCartons = items.reduce((sum, it) => sum + it.verifiedCartons, 0);
  const isAllItemsVerified = totalVerifiedCartons >= totalTargetCartons;
  const progressPercent = Math.min(
    100,
    Math.round((totalVerifiedCartons / totalTargetCartons) * 100)
  );

  // Handler: Scan item barcode
  const handleScanItemBarcode = (skuCodeToScan?: string) => {
    const code = (skuCodeToScan || barcodeInput).trim().toUpperCase();
    if (!code) return;

    const matchedItem = items.find(
      (it) => it.skuCode.toUpperCase() === code || it.skuName.toUpperCase().includes(code)
    );

    if (!matchedItem) {
      setScanAlert({
        type: "error",
        message: `Barcode Salah! Produk '${code}' tidak termasuk dalam dokumen Delivery Order ${activeDO.doNumber}.`,
      });
      return;
    }

    // Over-scanning prevention (AC B.2)
    if (matchedItem.verifiedCartons >= matchedItem.targetCartons) {
      setScanAlert({
        type: "error",
        message: `Kuantitas Berlebih: Item '${matchedItem.skuName}' sudah lengkap (${matchedItem.targetCartons}/${matchedItem.targetCartons}). Jangan masukkan barang lagi!`,
      });
      return;
    }

    // Success increment
    setItems((prev) =>
      prev.map((it) => {
        if (it.skuCode === matchedItem.skuCode) {
          const nextVerified = it.verifiedCartons + 1;
          return {
            ...it,
            verifiedCartons: nextVerified,
            status:
              nextVerified >= it.targetCartons ? "VERIFIED_100%" : "IN_PROGRESS",
          };
        }
        return it;
      })
    );

    setScanAlert({
      type: "success",
      message: `Scan Sukses: 1 Karton '${matchedItem.skuName}' terverifikasi ke dalam koli.`,
    });
    setBarcodeInput("");
  };

  // Handler: Open Shipping Label Print
  const handleOpenPrintShippingLabel = () => {
    const labelData: ShippingLabelData = {
      id: `lbl-${Date.now()}`,
      waybillNumber: `NP-EXP-${activeDO.doNumber.replace("DO-SBY-", "")}`,
      doNumber: activeDO.doNumber,
      deliveryNoteNumber: `SJ-${activeDO.doNumber.replace("DO-", "")}`,
      courier: activeDO.courier,
      senderHubName: activeWarehouse.name,
      senderAddress: "Jl. Rungkut Industri Raya No. 45, Surabaya",
      senderPhone: "031-8439900",
      recipientName: activeDO.customerName,
      recipientAddress: "Kompleks Pergudangan Distribusi Utama",
      recipientCity: activeDO.destinationCity,
      recipientPhone: "0812-9840-1120",
      koliNumber: koliIndex,
      totalKoli,
      actualWeightKg: liveScaleWeight,
      estimatedWeightKg: theoreticalWeightKg,
      isOverridden,
      overrideSupervisor,
      overrideReason,
      printedAt: `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`,
    };

    setLastPrintedLabel(labelData);
    setIsLabelModalOpen(true);
  };

  // Handler: Multi-koli next box
  const handleCloseBoxAndNext = () => {
    if (koliIndex < totalKoli) {
      setKoliIndex((prev) => prev + 1);
      setIsOverridden(false);
      setScanAlert({
        type: "success",
        message: `Koli ${koliIndex} selesai disegel. Membuka kontainer virtual Box ${koliIndex + 1}.`,
      });
    }
  };

  // Handler: Supervisor override
  const handleConfirmOverride = (supervisorName: string, reason: string) => {
    setIsOverridden(true);
    setOverrideSupervisor(supervisorName);
    setOverrideReason(reason);
    setScanAlert({
      type: "success",
      message: `Deviasi berat disetujui oleh Supervisor (${supervisorName}). Tombol cetak resi terbuka.`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Workstation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
            <Box className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-[#1F1A24]">
                Stasiun Meja Packing QC &amp; Cetak Resi
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                {activeStationId}
              </span>
            </div>
            <p className="text-xs text-[#6B6275] mt-0.5">
              Verifikasi barcode 100%, validasi timbangan digital (+/- 3.0%), dan cetak resi thermal ZPL
            </p>
          </div>
        </div>

        {/* Workstation & DO Switchers */}
        <div className="flex items-center gap-2.5">
          <select
            value={activeStationId}
            onChange={(e) => setActiveStationId(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#EBE4EA] bg-white text-xs font-semibold text-[#1F1A24]"
          >
            {QC_STATIONS.map((st) => (
              <option key={st.id} value={st.id}>
                {st.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDoId}
            onChange={(e) => setSelectedDoId(e.target.value)}
            className="h-10 px-3 rounded-xl border border-[#EBE4EA] bg-[#FDF2F8] text-xs font-bold text-[#C2187A]"
          >
            {INITIAL_DELIVERY_ORDERS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.doNumber} - {d.customerName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Active Order Summary & Verified Progress */}
      <div className="p-5 rounded-3xl bg-white border border-[#EBE4EA] shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F4EEF3] pb-3">
          <div>
            <div className="text-xs text-[#6B6275]">Nomor Delivery Order (DO) Aktif:</div>
            <div className="text-base font-bold font-mono text-[#1F1A24]">
              {activeDO.doNumber}
            </div>
            <div className="text-xs font-medium text-[#1F1A24] mt-0.5">
              {activeDO.customerName} ({activeDO.destinationCity})
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <div>
              <span className="text-[#6B6275] block">Mitra Ekspedisi:</span>
              <span className="font-bold text-[#1F1A24] flex items-center gap-1 mt-0.5">
                <Truck className="w-3.5 h-3.5 text-[#C2187A]" />
                <span>{activeDO.courier}</span>
              </span>
            </div>
            <div>
              <span className="text-[#6B6275] block">Saluran Penjualan:</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 inline-block mt-0.5">
                {activeDO.channel}
              </span>
            </div>
            <div>
              <span className="text-[#6B6275] block">Packer Bertugas:</span>
              <span className="font-bold text-[#1F1A24] mt-0.5 block">
                {currentUser?.fullName || "Ahmad Junaidi (Packer)"}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar (AC A.3) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1F1A24]">
              Verifikasi Fisik Item: <strong>{totalVerifiedCartons}</strong> dari{" "}
              <strong>{totalTargetCartons} Karton</strong> ({progressPercent}%)
            </span>
            <span
              className={`font-mono font-bold ${
                isAllItemsVerified ? "text-emerald-700" : "text-[#C2187A]"
              }`}
            >
              {isAllItemsVerified ? "100% LENGKAP" : "MENUNGGU SCAN"}
            </span>
          </div>
          <div className="h-3 rounded-full bg-gray-200 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                isAllItemsVerified ? "bg-emerald-600" : "bg-[#C2187A]"
              }`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Verification & Digital Scale Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: 100% Item-Level Barcode Verification (2 Cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#1F1A24]">
                  Verifikasi Barcode Fisik Item 100% (AC B)
                </h3>
                <p className="text-xs text-[#6B6275]">
                  Pemindaian satuan kemasan karton/pack dengan pencegahan over-scan otomatis
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#DCFCE7] text-[#15803D]">
                Hands-Free Scanner Aktif
              </span>
            </div>

            {/* Scan Feedback Banner */}
            {scanAlert && (
              <div
                className={`p-3 rounded-2xl border text-xs font-semibold flex items-center gap-2 animate-fadeIn ${
                  scanAlert.type === "success"
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-rose-50 border-rose-200 text-rose-800"
                }`}
              >
                {scanAlert.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                )}
                <span>{scanAlert.message}</span>
              </div>
            )}

            {/* Barcode Scanner Input */}
            <div className="p-3.5 rounded-2xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-2">
              <label className="text-xs font-semibold text-[#1F1A24] flex items-center gap-1.5">
                <Barcode className="w-4 h-4 text-[#C2187A]" />
                <span>Pindai Barcode Produk (EAN-13 / ITF-14)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Scan barcode karton di depan scanner..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleScanItemBarcode()}
                  className="flex-1 h-10 px-3 rounded-xl border border-[#EBE4EA] font-mono text-xs bg-white focus:border-[#C2187A] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleScanItemBarcode()}
                  className="px-4 h-10 rounded-xl bg-[#C2187A] text-white text-xs font-semibold hover:bg-[#A3115F]"
                >
                  Pindai
                </button>
              </div>

              {/* Quick Scan Simulator Buttons */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                {items.map((it) => (
                  <button
                    key={it.skuCode}
                    type="button"
                    onClick={() => handleScanItemBarcode(it.skuCode)}
                    className="p-2 rounded-xl bg-white hover:bg-[#FDF2F8] border border-gray-200 hover:border-[#C2187A] text-[10px] font-semibold text-left truncate transition-colors"
                  >
                    + Scan 1 Ktn ({it.skuName})
                  </button>
                ))}
              </div>
            </div>

            {/* Line Items Table (AC A.2) */}
            <div className="border border-[#EBE4EA] rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase">
                    <th className="py-2.5 px-3">Produk FMCG</th>
                    <th className="py-2.5 px-3">Batch FEFO</th>
                    <th className="py-2.5 px-3 text-right">Target</th>
                    <th className="py-2.5 px-3 text-right">Terverifikasi</th>
                    <th className="py-2.5 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE4EA]">
                  {items.map((item) => (
                    <tr
                      key={item.skuCode}
                      className={
                        item.status === "VERIFIED_100%"
                          ? "bg-emerald-50/40"
                          : "hover:bg-gray-50"
                      }
                    >
                      <td className="py-3 px-3">
                        <div className="font-bold text-[#1F1A24]">{item.skuName}</div>
                        <div className="font-mono text-[10px] text-[#6B6275]">
                          {item.skuCode}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px]">
                        <div>{item.batchNumber}</div>
                        <div className="text-[10px] text-gray-500">{item.expDate}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-medium">
                        {item.targetCartons} Ktn
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-black text-sm text-[#C2187A]">
                        {item.verifiedCartons} / {item.targetCartons} Ktn
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.status === "VERIFIED_100%"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800 animate-pulse"
                          }`}
                        >
                          {item.status === "VERIFIED_100%" ? "Selesai 100%" : "Menunggu Scan"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Digital Scale & Print Automation (1 Col) */}
        <div className="space-y-4">
          {/* Digital Scale Card (AC C) */}
          <div className="bg-white rounded-3xl border border-[#EBE4EA] shadow-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-3">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-[#C2187A]" />
                <h3 className="text-xs font-bold text-[#1F1A24] uppercase tracking-wider">
                  Timbangan Digital Meja
                </h3>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                USB COM STREAM
              </span>
            </div>

            {/* Scale Big Readout Display */}
            <div className="p-4 rounded-2xl bg-[#1F1A24] text-white text-center space-y-1">
              <div className="text-[10px] text-gray-400 uppercase tracking-widest font-mono">
                Berat Terbaca Timbangan
              </div>
              <div className="text-4xl font-black font-mono text-emerald-400 tracking-tight">
                {liveScaleWeight.toFixed(2)}{" "}
                <span className="text-lg font-normal text-gray-400">kg</span>
              </div>
              <div className="text-[10px] text-gray-400 font-mono">
                Tara Kardus Kosong: +{tareBoxKg} kg
              </div>
            </div>

            {/* Tolerance Assessment (AC C.2) */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#6B6275]">Estimasi Standar Master:</span>
                <span className="font-mono font-bold text-[#1F1A24]">
                  {theoreticalWeightKg.toFixed(2)} kg
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#6B6275]">Rentang Aman (+/- 3.0%):</span>
                <span className="font-mono font-bold text-[#C2187A]">
                  {minAllowedWeightKg.toFixed(2)} kg - {maxAllowedWeightKg.toFixed(2)} kg
                </span>
              </div>

              {/* Status Badge */}
              <div
                className={`p-3 rounded-2xl text-center font-bold text-xs flex items-center justify-center gap-2 ${
                  isWeightValid
                    ? "bg-emerald-100 text-emerald-900 border border-emerald-300"
                    : "bg-rose-100 text-rose-900 border border-rose-300 animate-pulse"
                }`}
              >
                {isWeightValid ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>BOBOT VALID (SIAP CETAK RESI)</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="w-4 h-4 text-rose-700" />
                    <span>DEVIASI BERAT TERDETEKSI (TERKUNCI)</span>
                  </>
                )}
              </div>
            </div>

            {/* Test Simulation Controls for Digital Scale */}
            <div className="p-3 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-2 text-[10px]">
              <span className="font-semibold text-[#1F1A24]">
                Simulasi Stream Sensor Timbangan:
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => setLiveScaleWeight(theoreticalWeightKg)}
                  className="p-1.5 rounded-lg bg-white border border-gray-300 font-medium hover:bg-gray-50"
                >
                  Set Pas
                </button>
                <button
                  type="button"
                  onClick={() => setLiveScaleWeight((prev) => Number((prev + 1.2).toFixed(2)))}
                  className="p-1.5 rounded-lg bg-white border border-gray-300 font-medium hover:bg-gray-50 text-rose-700"
                >
                  +1.2 kg (Gagal)
                </button>
                <button
                  type="button"
                  onClick={() => setLiveScaleWeight((prev) => Number((prev - 1.5).toFixed(2)))}
                  className="p-1.5 rounded-lg bg-white border border-gray-300 font-medium hover:bg-gray-50 text-rose-700"
                >
                  -1.5 kg (Gagal)
                </button>
              </div>
            </div>

            {/* Supervisor Override Button (AC D) */}
            {!isWeightValid && (
              <button
                type="button"
                onClick={() => setIsOverrideModalOpen(true)}
                className="w-full py-2.5 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <ShieldAlert className="w-4 h-4 text-amber-700" />
                <span>Override Selisih Berat (Supervisor)</span>
              </button>
            )}

            {/* Multi-Koli Indicator (AC F) */}
            <div className="pt-2 border-t border-[#F4EEF3] flex items-center justify-between text-xs">
              <span className="text-[#6B6275]">Boks Kemasan Aktif:</span>
              <span className="font-mono font-bold text-[#1F1A24]">
                Koli {koliIndex} dari {totalKoli} Box
              </span>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-1">
              {/* Primary Label Print Button (AC E) */}
              <button
                type="button"
                disabled={!isWeightValid}
                onClick={handleOpenPrintShippingLabel}
                className="w-full h-11 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Resi Koli {koliIndex} (Thermal 100x150)</span>
              </button>

              {/* Multi-Koli Next Box */}
              {koliIndex < totalKoli && (
                <button
                  type="button"
                  onClick={handleCloseBoxAndNext}
                  className="w-full h-10 rounded-xl border border-gray-300 hover:bg-gray-50 text-xs font-semibold text-[#1F1A24] flex items-center justify-center gap-1.5"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>Tutup Box {koliIndex} &amp; Lanjut Box {koliIndex + 1}</span>
                </button>
              )}

              {/* Complete Delivery Order & Print Delivery Note (AC G) */}
              <button
                type="button"
                disabled={!isAllItemsVerified}
                onClick={() => setIsDeliveryNoteOpen(true)}
                className="w-full h-10 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Selesaikan DO &amp; Cetak Surat Jalan 3-Ply</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {lastPrintedLabel && (
        <ThermalShippingLabelModal
          isOpen={isLabelModalOpen}
          onClose={() => setIsLabelModalOpen(false)}
          labelData={lastPrintedLabel}
          onReprint={(reason) => {
            setLastPrintedLabel((prev) =>
              prev ? { ...prev, isReprint: true, reprintReason: reason } : null
            );
          }}
        />
      )}

      {isDeliveryNoteOpen && (
        <DeliveryNoteModal
          isOpen={isDeliveryNoteOpen}
          onClose={() => setIsDeliveryNoteOpen(false)}
          deliveryOrder={activeDO}
          items={items}
          senderHubName={activeWarehouse.name}
          senderAddress="Jl. Rungkut Industri Raya No. 45, Surabaya"
          packerName={currentUser?.fullName || "Ahmad Junaidi (Packer)"}
          totalKoli={totalKoli}
          totalWeightKg={liveScaleWeight}
        />
      )}

      <SupervisorWeightOverrideModal
        isOpen={isOverrideModalOpen}
        onClose={() => setIsOverrideModalOpen(false)}
        actualWeightKg={liveScaleWeight}
        estWeightKg={theoreticalWeightKg}
        minAllowedKg={minAllowedWeightKg}
        maxAllowedKg={maxAllowedWeightKg}
        onConfirmOverride={handleConfirmOverride}
      />
    </div>
  );
}
