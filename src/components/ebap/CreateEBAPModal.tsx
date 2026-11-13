"use client";

import React, { useState, useMemo } from "react";
import {
  X,
  ShieldAlert,
  Camera,
  Plus,
  Trash2,
  AlertTriangle,
  Building2,
  Truck,
  User,
  CheckCircle2,
  FileText,
  DollarSign,
  Package,
  Layers,
  Sparkles,
} from "lucide-react";
import {
  DiscrepancyEBAP,
  EBAPLineItem,
  EBAPIssueCategory,
  MasterSKU,
  InboundShipment,
} from "@/types";
import { generateBAPNumber, calculateEBAPMetrics } from "@/lib/ebapData";
import { SignaturePad } from "./SignaturePad";
import { CameraCaptureModal } from "./CameraCaptureModal";

interface CreateEBAPModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (ebap: DiscrepancyEBAP) => void;
  skus: MasterSKU[];
  selectedShipment?: InboundShipment | null;
  checkerName: string;
  checkerNik: string;
  warehouseId: string;
  warehouseName: string;
  warehouseCoordinates?: { lat: number; lng: number };
}

export function CreateEBAPModal({
  isOpen,
  onClose,
  onSave,
  skus,
  selectedShipment,
  checkerName,
  checkerNik,
  warehouseId,
  warehouseName,
  warehouseCoordinates = { lat: -7.3195, lng: 112.7668 },
}: CreateEBAPModalProps) {
  // 1. Initial Header Data
  const bapNumber = useMemo(() => generateBAPNumber("SBY"), [isOpen]);
  const [asnNumber, setAsnNumber] = useState(selectedShipment?.asnNumber || "ASN-2026-11-0021");
  const [deliveryOrderNumber, setDeliveryOrderNumber] = useState("DO/ICBP/2026/XI/8841");
  const [plantOrigin, setPlantOrigin] = useState(
    selectedShipment?.plantOrigin || "PT Indofood CBP Sukses Makmur Tbk - Pabrik Pasuruan"
  );
  const [licensePlate, setLicensePlate] = useState(selectedShipment?.licensePlate || "L 9821 UQ");
  const [carrierName, setCarrierName] = useState("PT Iron Bird Logistics");
  const [driverName, setDriverName] = useState(selectedShipment?.driverName || "Bambang Sudarmono");
  const [driverPhone, setDriverPhone] = useState(selectedShipment?.driverPhone || "081234567891");
  const [driverIdCard, setDriverIdCard] = useState("3578011209840003");
  const [sealNumber, setSealNumber] = useState("SEAL-IND-992144");

  // 2. Line Items
  const [items, setItems] = useState<EBAPLineItem[]>([
    {
      id: "line-1",
      skuCode: skus[0]?.skuCode || "SKU-FMCG-001",
      skuName: skus[0]?.name || "Indomie Mie Instan Goreng Spesial 85g",
      category: skus[0]?.category || "Makanan Instan",
      batchNumber: "BN20261101A",
      expDate: "2027-07-01",
      issueCategory: "DAMAGED_CARTON",
      damagedCarton: 5,
      damagedPcsExtra: 0,
      totalPcs: 200,
      hppPerPcs: 3100,
      subtotalLossIdr: 620000,
      photos: [
        "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
      ],
      notes: "Karton basah rembesan air terpal di barisan atas truk.",
    },
  ]);

  // 3. Signatures & Refusal
  const [checkerSig, setCheckerSig] = useState("");
  const [driverSig, setDriverSig] = useState("");
  const [driverRefused, setDriverRefused] = useState(false);
  const [driverRefuseReason, setDriverRefuseReason] = useState("");
  const [driverWitnessPhoto, setDriverWitnessPhoto] = useState("");

  // 4. Camera Modal state
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [activePhotoLineIndex, setActivePhotoLineIndex] = useState<number | null>(null);
  const [isWitnessCamera, setIsWitnessCamera] = useState(false);

  // 5. Error & Validation
  const [errorMessage, setErrorMessage] = useState("");

  // 6. Metrics Calculation
  const metrics = useMemo(() => {
    return calculateEBAPMetrics(items, 48000, 47400);
  }, [items]);

  if (!isOpen) return null;

  // Line item handlers
  const handleAddItem = () => {
    const defaultSku = skus[0];
    const pcsPerCarton = defaultSku?.uom?.pcsPerCarton || 40;
    const hpp = 3100;

    const newItem: EBAPLineItem = {
      id: `line-${Date.now()}`,
      skuCode: defaultSku?.skuCode || "SKU-FMCG-001",
      skuName: defaultSku?.name || "Produk FMCG",
      category: defaultSku?.category || "Makanan Instan",
      batchNumber: "BN20261105B",
      expDate: "2027-08-01",
      issueCategory: "DAMAGED_CARTON",
      damagedCarton: 1,
      damagedPcsExtra: 0,
      totalPcs: pcsPerCarton,
      hppPerPcs: hpp,
      subtotalLossIdr: pcsPerCarton * hpp,
      photos: [],
      notes: "",
    };

    setItems((prev) => [...prev, newItem]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemSkuChange = (index: number, skuCode: string) => {
    const selected = skus.find((s) => s.skuCode === skuCode);
    if (!selected) return;
    const pcsPerCarton = selected?.uom?.pcsPerCarton || 40;
    const hpp = selected.skuCode.includes("004") ? 34000 : selected.skuCode.includes("003") ? 4600 : 3100;

    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const totalPcs = item.damagedCarton * pcsPerCarton + item.damagedPcsExtra;
        return {
          ...item,
          skuCode: selected.skuCode,
          skuName: selected.name,
          category: selected.category,
          hppPerPcs: hpp,
          totalPcs,
          subtotalLossIdr: totalPcs * hpp,
        };
      })
    );
  };

  const handleItemQtyChange = (
    index: number,
    carton: number,
    extraPcs: number,
    issueCategory?: EBAPIssueCategory
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== index) return item;
        const sku = skus.find((s) => s.skuCode === item.skuCode);
        const pcsPerCarton = sku?.uom?.pcsPerCarton || 40;
        const totalPcs = Math.max(0, carton) * pcsPerCarton + Math.max(0, extraPcs);
        return {
          ...item,
          damagedCarton: Math.max(0, carton),
          damagedPcsExtra: Math.max(0, extraPcs),
          totalPcs,
          issueCategory: issueCategory || item.issueCategory,
          subtotalLossIdr: totalPcs * item.hppPerPcs,
        };
      })
    );
  };

  const handleOpenPhotoCamera = (itemIndex: number) => {
    setActivePhotoLineIndex(itemIndex);
    setIsWitnessCamera(false);
    setIsCameraOpen(true);
  };

  const handleOpenWitnessCamera = () => {
    setIsWitnessCamera(true);
    setIsCameraOpen(true);
  };

  const handlePhotoCaptured = (photoUrl: string) => {
    if (isWitnessCamera) {
      setDriverWitnessPhoto(photoUrl);
    } else if (activePhotoLineIndex !== null) {
      setItems((prev) =>
        prev.map((item, i) => {
          if (i !== activePhotoLineIndex) return item;
          if (item.photos.length >= 5) return item;
          return {
            ...item,
            photos: [...item.photos, photoUrl],
          };
        })
      );
    }
  };

  const handleRemovePhoto = (itemIndex: number, photoIndex: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== itemIndex) return item;
        return {
          ...item,
          photos: item.photos.filter((_, pIdx) => pIdx !== photoIndex),
        };
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    // Validate Items
    if (items.length === 0) {
      setErrorMessage("Wajib mengisi minimal satu baris rincian ketidaksesuaian barang.");
      return;
    }

    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.totalPcs <= 0) {
        setErrorMessage(`Baris ${i + 1}: Kuantitas bermasalah harus lebih dari 0.`);
        return;
      }
      if (it.photos.length === 0) {
        setErrorMessage(
          `Baris ${i + 1} (${it.skuName}): Wajib mengambil minimal 1 foto bukti fisik berkamera (AC C.2).`
        );
        return;
      }
    }

    // Validate Signatures
    if (!checkerSig) {
      setErrorMessage("Tanda tangan Checker Inbound wajib dibubuhkan.");
      return;
    }

    if (!driverRefused) {
      if (!driverSig) {
        setErrorMessage("Tanda tangan Supir Armada Ekspedisi wajib dibubuhkan.");
        return;
      }
      if (driverName.trim().length < 3) {
        setErrorMessage("Nama terang supir minimal 3 karakter alfabet.");
        return;
      }
      if (driverIdCard.trim().length < 10) {
        setErrorMessage("Nomor KTP / SIM supir minimal 10 digit.");
        return;
      }
    } else {
      if (!driverRefuseReason.trim()) {
        setErrorMessage("Wajib mencatat alasan penolakan supir jika supir menolak menandatangani.");
        return;
      }
      if (!driverWitnessPhoto) {
        setErrorMessage("Wajib mengambil 1 foto saksi supir bersama petugas keamanan (Satpam).");
        return;
      }
    }

    const nowStr = `${new Date().toISOString().split("T")[0]} ${new Date().toLocaleTimeString("id-ID")} WIB`;

    const newEBAP: DiscrepancyEBAP = {
      id: `bap-${Date.now()}`,
      bapNumber,
      asnNumber,
      deliveryOrderNumber,
      warehouseId,
      warehouseName,
      plantOrigin,
      licensePlate,
      carrierName,
      driverName,
      driverPhone,
      driverIdCard,
      sealNumber,
      checkerName,
      checkerNik,
      issueDate: nowStr,
      status: "NEED_APPROVAL",
      approvalTier: metrics.approvalTier,
      items,
      totalVariancePcs: metrics.totalVariancePcs,
      varianceRatePercent: metrics.varianceRatePercent,
      totalDamagedPcs: metrics.totalDamagedPcs,
      damageRatePercent: metrics.damageRatePercent,
      totalEstimatedClaimIdr: metrics.totalEstimatedClaimIdr,
      checkerSignature: checkerSig,
      checkerSignedAt: nowStr,
      driverSignature: driverRefused ? "" : driverSig,
      driverSignedAt: driverRefused ? "" : nowStr,
      driverRefused,
      driverRefuseReason,
      driverWitnessPhoto,
      destinationBin: "BIN-QUARANTINE-01",
    };

    onSave(newEBAP);
    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fadeIn">
        <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[92vh]">
          {/* Header */}
          <div className="px-6 py-4 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                <ShieldAlert className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#1F1A24]">
                    Terbitkan e-BAP Digital Selisih & Kerusakan Bongkar
                  </h2>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#FDF2F8] text-[#C2187A] border border-[#FCE7F3]">
                    {bapNumber}
                  </span>
                </div>
                <p className="text-xs text-[#6B6275]">
                  Pencatatan insiden seketika saat pembongkaran dermaga untuk isolasi karantina otomatis
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#6B6275] hover:bg-white hover:text-[#1F1A24] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Scrollable Body */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
            {errorMessage && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span className="font-medium">{errorMessage}</span>
              </div>
            )}

            {/* Upper Section: 3 KPI Discrepancy Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs space-y-1">
                <div className="text-[11px] font-bold text-[#6B6275] uppercase tracking-wider">
                  Kartu 1: Kuantitas Selisih (Variance)
                </div>
                <div className="flex items-baseline justify-between">
                  <div className="text-xl font-bold font-mono text-[#1F1A24]">
                    {metrics.totalVariancePcs.toLocaleString("id-ID")}{" "}
                    <span className="text-xs font-normal text-[#6B6275]">Pcs</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${
                      metrics.varianceRatePercent > 0
                        ? "bg-amber-100 text-amber-800"
                        : "bg-emerald-100 text-emerald-800"
                    }`}
                  >
                    {metrics.varianceRatePercent}% Rate
                  </span>
                </div>
                <div className="text-[10px] text-[#9E92A8]">
                  Formula: (|Qty Fisik - Qty ASN| / Qty ASN) x 100%
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs space-y-1">
                <div className="text-[11px] font-bold text-[#6B6275] uppercase tracking-wider">
                  Kartu 2: Cacat Fisik (Damage)
                </div>
                <div className="flex items-baseline justify-between">
                  <div className="text-xl font-bold font-mono text-rose-600">
                    {metrics.totalDamagedPcs.toLocaleString("id-ID")}{" "}
                    <span className="text-xs font-normal text-[#6B6275]">Pcs</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${
                      metrics.damageRatePercent > 1
                        ? "bg-rose-100 text-rose-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {metrics.damageRatePercent}% Rate
                  </span>
                </div>
                <div className="text-[10px] text-[#9E92A8]">
                  Formula: (Qty Rusak / Qty Fisik Diterima) x 100%
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-xs space-y-1">
                <div className="text-[11px] font-bold text-[#6B6275] uppercase tracking-wider flex items-center justify-between">
                  <span>Kartu 3: Estimasi Nilai Klaim</span>
                  <span
                    className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                      metrics.approvalTier === "TIER_1"
                        ? "bg-blue-100 text-blue-800"
                        : metrics.approvalTier === "TIER_2"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-purple-100 text-purple-800"
                    }`}
                  >
                    {metrics.approvalTier}
                  </span>
                </div>
                <div className="text-xl font-bold font-mono text-[#C2187A]">
                  Rp {metrics.totalEstimatedClaimIdr.toLocaleString("id-ID")}
                </div>
                <div className="text-[10px] text-[#9E92A8]">
                  Otorisasi:{" "}
                  {metrics.approvalTier === "TIER_1"
                    ? "Supervisor Gudang (< Rp 2 Jt)"
                    : metrics.approvalTier === "TIER_2"
                    ? "Branch Logistics Manager (Rp 2 - 10 Jt)"
                    : "National Supply Chain Director (> Rp 10 Jt)"}
                </div>
              </div>
            </div>

            {/* Shipment Context (Pre-filled Read-Only / Editable) */}
            <div className="p-4 rounded-2xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-3">
              <div className="text-xs font-bold text-[#1F1A24] flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#C2187A]" />
                <span>Informasi Pengiriman & Dokumen Terkait</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="text-[11px] text-[#6B6275]">No ASN Terkait</label>
                  <input
                    type="text"
                    value={asnNumber}
                    onChange={(e) => setAsnNumber(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono font-medium text-xs mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6B6275]">Surat Jalan Pabrik</label>
                  <input
                    type="text"
                    value={deliveryOrderNumber}
                    onChange={(e) => setDeliveryOrderNumber(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono text-xs mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6B6275]">No Polisi Truk</label>
                  <input
                    type="text"
                    value={licensePlate}
                    onChange={(e) => setLicensePlate(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono font-bold text-xs mt-0.5"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#6B6275]">No Segel Boks Truk</label>
                  <input
                    type="text"
                    value={sealNumber}
                    onChange={(e) => setSealNumber(e.target.value)}
                    className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono text-xs mt-0.5"
                  />
                </div>
              </div>
            </div>

            {/* Line Items Section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#1F1A24]">
                    Rincian Barang Bermasalah (Line-Item Form)
                  </h3>
                  <p className="text-xs text-[#6B6275]">
                    Pilih SKU, nomor batch, kategori cacat, dan ambil minimal 1 foto bukti fisik
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddItem}
                  className="px-3 py-1.5 rounded-lg border border-[#C2187A] text-[#C2187A] hover:bg-[#FDF2F8] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Baris Masalah</span>
                </button>
              </div>

              <div className="space-y-3">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-white border border-[#EBE4EA] space-y-3 hover:border-gray-300 transition-colors"
                  >
                    <div className="flex items-center justify-between border-b border-[#F4EEF3] pb-2">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#FDF2F8] text-[#C2187A] text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-[#1F1A24]">{item.skuName}</span>
                      </div>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(idx)}
                          className="text-xs text-rose-500 hover:text-rose-700 flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                      <div>
                        <label className="text-[11px] font-semibold text-[#1F1A24]">
                          Pilih SKU FMCG *
                        </label>
                        <select
                          value={item.skuCode}
                          onChange={(e) => handleItemSkuChange(idx, e.target.value)}
                          className="w-full h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white text-xs mt-1"
                        >
                          {skus.map((s) => (
                            <option key={s.id} value={s.skuCode}>
                              {s.skuCode} ({s.name})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#1F1A24]">
                          Nomor Batch Pabrik *
                        </label>
                        <input
                          type="text"
                          value={item.batchNumber}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, batchNumber: e.target.value } : it
                              )
                            )
                          }
                          className="w-full h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white font-mono text-xs mt-1"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-semibold text-[#1F1A24]">
                          Kategori Masalah *
                        </label>
                        <select
                          value={item.issueCategory}
                          onChange={(e) =>
                            handleItemQtyChange(
                              idx,
                              item.damagedCarton,
                              item.damagedPcsExtra,
                              e.target.value as EBAPIssueCategory
                            )
                          }
                          className="w-full h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white text-xs mt-1 font-medium"
                        >
                          <option value="SHORT_DELIVERY">SHORT_DELIVERY (Kurang Kirim)</option>
                          <option value="OVER_DELIVERY">OVER_DELIVERY (Lebih Kirim)</option>
                          <option value="DAMAGED_CARTON">DAMAGED_CARTON (Karton Penyok/Robek)</option>
                          <option value="LEAKED_BROKEN">LEAKED_BROKEN (Pecah/Bocor/Remuk)</option>
                          <option value="BROKEN_SEAL">BROKEN_SEAL (Segel Boks Rusak)</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[11px] font-semibold text-[#1F1A24]">
                            Jml Karton *
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={item.damagedCarton}
                            onChange={(e) =>
                              handleItemQtyChange(
                                idx,
                                parseInt(e.target.value) || 0,
                                item.damagedPcsExtra
                              )
                            }
                            className="w-full h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white font-mono text-xs mt-1"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold text-[#1F1A24]">
                            Pcs Ekstra
                          </label>
                          <input
                            type="number"
                            min="0"
                            value={item.damagedPcsExtra}
                            onChange={(e) =>
                              handleItemQtyChange(
                                idx,
                                item.damagedCarton,
                                parseInt(e.target.value) || 0
                              )
                            }
                            className="w-full h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white font-mono text-xs mt-1"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Subtotal Loss Row */}
                    <div className="flex items-center justify-between text-xs bg-[#FBF5F9] p-2.5 rounded-xl border border-[#F4EEF3]">
                      <div className="text-[11px] text-[#6B6275]">
                        Total: <strong>{item.totalPcs} Pcs</strong> x HPP Rp{" "}
                        {item.hppPerPcs.toLocaleString("id-ID")}
                      </div>
                      <div className="font-mono font-bold text-[#C2187A]">
                        Subtotal Nilai Kerugian: Rp {item.subtotalLossIdr.toLocaleString("id-ID")}
                      </div>
                    </div>

                    {/* Photo Attachments & Notes */}
                    <div className="space-y-2 pt-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-[#1F1A24] flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5 text-[#C2187A]" />
                          <span>Foto Bukti Fisik Kamera ({item.photos.length}/5)</span>
                          <span className="text-rose-500">* Wajib min 1 foto</span>
                        </label>
                        {item.photos.length < 5 && (
                          <button
                            type="button"
                            onClick={() => handleOpenPhotoCamera(idx)}
                            className="px-2.5 py-1 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-[11px] font-semibold flex items-center gap-1 transition-colors"
                          >
                            <Camera className="w-3 h-3" />
                            <span>Ambil Foto Bukti (Kamera)</span>
                          </button>
                        )}
                      </div>

                      {item.photos.length > 0 ? (
                        <div className="flex flex-wrap gap-2.5">
                          {item.photos.map((photo, pIdx) => (
                            <div
                              key={pIdx}
                              className="relative group w-28 h-20 rounded-xl overflow-hidden border border-gray-300 shadow-xs"
                            >
                              <img
                                src={photo}
                                alt={`Bukti ${pIdx + 1}`}
                                className="w-full h-full object-cover"
                              />
                              <button
                                type="button"
                                onClick={() => handleRemovePhoto(idx, pIdx)}
                                className="absolute top-1 right-1 p-1 rounded-md bg-black/70 text-white hover:bg-rose-600 transition-colors opacity-90"
                              >
                                <X className="w-3 h-3" />
                              </button>
                              <div className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[8px] px-1 py-0.5 truncate font-mono">
                                Watermarked
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl border border-dashed border-rose-300 bg-rose-50/50 text-center text-xs text-rose-700">
                          Belum ada foto bukti fisik. Tekan tombol <strong>Ambil Foto Bukti</strong> di atas untuk membuka modul kamera.
                        </div>
                      )}

                      <div>
                        <input
                          type="text"
                          placeholder="Catatan kronologis lapangan (contoh: rembesan air hujan dari terpal sobek)..."
                          value={item.notes}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((it, i) =>
                                i === idx ? { ...it, notes: e.target.value } : it
                              )
                            )
                          }
                          className="w-full h-8 px-3 rounded-lg border border-[#EBE4EA] text-xs bg-white placeholder-[#9E92A8] focus:border-[#C2187A] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Three-Party Signatures Section */}
            <div className="p-5 rounded-2xl bg-white border border-[#EBE4EA] space-y-4">
              <div>
                <h3 className="text-sm font-bold text-[#1F1A24]">
                  Kanvas Tanda Tangan Digital 3 Pihak (AC D)
                </h3>
                <p className="text-xs text-[#6B6275]">
                  Tanda tangan digital Checker dan Supir Ekspedisi mengikat pembuktian hukum laporan e-BAP
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Checker Signature */}
                <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA]">
                  <SignaturePad
                    label="Tanda Tangan Checker Inbound"
                    signeeName={checkerName}
                    signeeRole={`Checker NIK: ${checkerNik}`}
                    value={checkerSig}
                    onChange={(sig) => setCheckerSig(sig)}
                    required
                  />
                </div>

                {/* Driver Signature / Refusal */}
                <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#1F1A24]">
                      Pihak Supir Ekspedisi 3PL
                    </span>
                    <label className="flex items-center gap-1.5 text-xs text-rose-600 font-medium cursor-pointer">
                      <input
                        type="checkbox"
                        checked={driverRefused}
                        onChange={(e) => setDriverRefused(e.target.checked)}
                        className="rounded border-gray-300 text-rose-600 focus:ring-rose-500"
                      />
                      <span>Supir Menolak Menandatangani</span>
                    </label>
                  </div>

                  {!driverRefused ? (
                    <>
                      <SignaturePad
                        label="Tanda Tangan Supir Armada Ekspedisi"
                        signeeName={driverName}
                        signeeRole={`Supir ${carrierName}`}
                        value={driverSig}
                        onChange={(sig) => setDriverSig(sig)}
                        required
                      />
                      <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                        <div>
                          <label className="text-[10px] text-[#6B6275]">Nama Terang *</label>
                          <input
                            type="text"
                            value={driverName}
                            onChange={(e) => setDriverName(e.target.value)}
                            className="w-full h-7 px-2 rounded-lg border border-[#EBE4EA] bg-white text-xs mt-0.5"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-[#6B6275]">No KTP / SIM *</label>
                          <input
                            type="text"
                            value={driverIdCard}
                            onChange={(e) => setDriverIdCard(e.target.value)}
                            className="w-full h-7 px-2 rounded-lg border border-[#EBE4EA] bg-white font-mono text-xs mt-0.5"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-[#6B6275]">No Handphone *</label>
                          <input
                            type="text"
                            value={driverPhone}
                            onChange={(e) => setDriverPhone(e.target.value)}
                            className="w-full h-7 px-2 rounded-lg border border-[#EBE4EA] bg-white font-mono text-xs mt-0.5"
                          />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 space-y-2 text-xs">
                      <div className="font-bold text-rose-800">
                        Protokol Supir Menolak Tanda Tangan:
                      </div>
                      <textarea
                        rows={2}
                        placeholder="Alasan penolakan supir (wajib diisi)..."
                        value={driverRefuseReason}
                        onChange={(e) => setDriverRefuseReason(e.target.value)}
                        className="w-full p-2 rounded-lg border border-rose-300 text-xs bg-white text-[#1F1A24]"
                      />
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-rose-700">
                          Foto Saksi Supir bersama Satpam:
                        </span>
                        <button
                          type="button"
                          onClick={handleOpenWitnessCamera}
                          className="px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold flex items-center gap-1"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>Ambil Foto Saksi</span>
                        </button>
                      </div>
                      {driverWitnessPhoto && (
                        <div className="w-24 h-16 rounded-lg overflow-hidden border border-rose-300">
                          <img
                            src={driverWitnessPhoto}
                            alt="Foto Saksi"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Destination Quarantine Bin Notice */}
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-600" />
                  <span>
                    Setelah disetujui, stok rusak otomatis dialokasikan ke rak isolasi:{" "}
                    <strong>BIN-QUARANTINE-01</strong> (Status: <code>QUARANTINE_HOLD</code>).
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-200 text-amber-900">
                  Zero Commercial Allocation
                </span>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-[#EBE4EA]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#6B6275] hover:bg-gray-50 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Kirim untuk Approval Supervisor (NEED_APPROVAL)</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handlePhotoCaptured}
        bapNumber={bapNumber}
        warehouseName={warehouseName}
        warehouseCoordinates={warehouseCoordinates}
        checkerName={checkerName}
        checkerNik={checkerNik}
      />
    </>
  );
}
