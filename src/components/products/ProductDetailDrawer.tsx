"use client";

import React, { useState } from "react";
import {
  X,
  Box,
  Layers,
  Lock,
  Calendar,
  Scale,
  Barcode,
  Thermometer,
  ShieldAlert,
  Edit2,
  Check,
  AlertTriangle,
} from "lucide-react";
import { MasterSKU, StorageCondition } from "@/types";
import { useAuth } from "@/context/AuthContext";

interface ProductDetailDrawerProps {
  product: MasterSKU | null;
  onClose: () => void;
}

export function ProductDetailDrawer({ product, onClose }: ProductDetailDrawerProps) {
  const { updateSKU, toggleSKUStatus } = useAuth();

  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(product?.name || "");
  const [editedDescription, setEditedDescription] = useState(product?.description || "");
  const [editedShelfLifeDays, setEditedShelfLifeDays] = useState(product?.shelfLifeDays || 365);
  const [editedRSLModern, setEditedRSLModern] = useState(product?.minRSLModernTradePercent || 75);
  const [editedRSLGeneral, setEditedRSLGeneral] = useState(product?.minRSLGeneralTradePercent || 50);
  const [editedTemp, setEditedTemp] = useState<StorageCondition>(
    product?.storageTemperature || "Ambient (Suhu Ruang 25-30 C)"
  );
  const [editedMaxLayers, setEditedMaxLayers] = useState(product?.dimensions.maxStackLayers || 6);

  if (!product) return null;

  const handleSave = () => {
    updateSKU(product.id, {
      name: editedName.trim(),
      description: editedDescription.trim(),
      shelfLifeDays: editedShelfLifeDays,
      minRSLModernTradePercent: editedRSLModern,
      minRSLGeneralTradePercent: editedRSLGeneral,
      storageTemperature: editedTemp,
      dimensions: {
        ...product.dimensions,
        maxStackLayers: editedMaxLayers,
      },
    });
    setIsEditing(false);
    alert("Perubahan atribut master produk berhasil disimpan.");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
      <div className="flex-1" onClick={onClose} />

      <div className="w-full max-w-lg bg-white h-full shadow-2xl border-l border-[#EBE4EA] flex flex-col z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Box className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-bold text-xs bg-gray-100 px-2 py-0.5 rounded text-[#1F1A24]">
                  {product.skuCode}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    product.status === "Aktif"
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {product.status}
                </span>
              </div>
              <h2 className="text-sm font-bold text-[#1F1A24] mt-0.5 truncate max-w-xs">
                {product.name}
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          {/* UoM Lock Warning Banner if active stock */}
          {product.hasStockOrTransaction && (
            <div className="p-3.5 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] flex items-start gap-2.5">
              <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
              <div className="leading-relaxed">
                <span className="font-bold block">Rasio Konversi Multi-UoM Terkunci Permanen</span>
                Produk ini telah memiliki saldo stok atau riwayat transaksi logistik di salah satu hub. Untuk mengubah spesifikasi kemasan baru pabrik, daftarkan kode SKU baru.
              </div>
            </div>
          )}

          {/* Barcode & Identitas */}
          <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-2.5">
            <div className="flex justify-between items-center">
              <span className="text-[#6B6275]">Barcode GS1 EAN-13:</span>
              <span className="font-mono font-bold text-sm text-[#A3115F] tabular-nums">
                {product.barcodeEAN13}
              </span>
            </div>
            {product.barcodeITF14 && (
              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Barcode Karton ITF-14:</span>
                <span className="font-mono font-bold text-xs text-[#1F1A24] tabular-nums">
                  {product.barcodeITF14}
                </span>
              </div>
            )}
            <div className="flex justify-between items-center">
              <span className="text-[#6B6275]">Kategori & Merek:</span>
              <span className="font-semibold text-[#1F1A24]">
                {product.category} ({product.brand})
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#6B6275]">Tipe Master Produk:</span>
              <span className="font-bold text-[#C2187A]">{product.productType}</span>
            </div>
          </div>

          {/* Hierarki Multi-UoM */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-[#1F1A24] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#C2187A]" />
                Hierarki Kemasan 4 Level (Multi-UoM)
              </span>
              {product.hasStockOrTransaction && (
                <span className="text-[11px] text-[#B45309] font-medium flex items-center gap-1">
                  <Lock className="w-3 h-3" /> Terkunci
                </span>
              )}
            </h3>

            <div className="p-4 rounded-xl bg-white border border-[#EBE4EA] space-y-2 font-mono text-xs">
              <div className="flex justify-between items-center py-1 border-b border-[#EBE4EA]">
                <span className="text-[#6B6275]">Level 1 (Base):</span>
                <span className="font-bold text-[#1F1A24]">1 Pcs</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-[#EBE4EA]">
                <span className="text-[#6B6275]">Level 2 ({product.uom.secondaryUoM}):</span>
                <span className="font-bold text-[#1F1A24]">
                  1 {product.uom.secondaryUoM} = {product.uom.pcsPerPack} Pcs
                </span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-[#EBE4EA]">
                <span className="text-[#6B6275]">Level 3 ({product.uom.tertiaryUoM}):</span>
                <span className="font-bold text-[#1F1A24]">
                  1 {product.uom.tertiaryUoM} = {product.uom.packsPerCarton} {product.uom.secondaryUoM} ({product.uom.pcsPerCarton} Pcs)
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-[#6B6275]">Level 4 (Logistics Pallet):</span>
                <span className="font-bold text-[#A3115F]">
                  1 Pallet = {product.uom.cartonsPerPallet} Karton ({product.uom.pcsPerPallet} Pcs)
                </span>
              </div>
            </div>
          </div>

          {/* Dimensi Fisik & Bobot */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-[#1F1A24] flex items-center gap-1.5">
              <Scale className="w-4 h-4 text-[#C2187A]" />
              Dimensi Fisik & Bobot Karton
            </h3>

            <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] grid grid-cols-2 gap-3">
              <div>
                <span className="text-[#6B6275] block">Dimensi Karton (P x L x T):</span>
                <span className="font-bold text-[#1F1A24]">
                  {product.dimensions.lengthCm} x {product.dimensions.widthCm} x {product.dimensions.heightCm} cm
                </span>
              </div>
              <div>
                <span className="text-[#6B6275] block">Volume Kubikasi:</span>
                <span className="font-bold text-[#1F1A24]">{product.dimensions.volumeM3} m3</span>
              </div>
              <div>
                <span className="text-[#6B6275] block">Berat Kotor per Karton:</span>
                <span className="font-bold text-[#1F1A24]">{product.dimensions.grossWeightKg} kg</span>
              </div>
              <div>
                <span className="text-[#6B6275] block">Estimasi Berat Pallet:</span>
                <span className="font-bold text-[#15803D]">
                  {product.dimensions.palletGrossWeightKg} kg
                </span>
              </div>
              <div>
                <span className="text-[#6B6275] block">Batas Maksimal Tumpuk:</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedMaxLayers}
                    onChange={(e) => setEditedMaxLayers(parseInt(e.target.value) || 1)}
                    className="w-20 h-7 px-2 border rounded font-bold"
                  />
                ) : (
                  <span className="font-bold text-[#1F1A24]">{product.dimensions.maxStackLayers} Layer</span>
                )}
              </div>
              <div>
                <span className="text-[#6B6275] block">Kondisi Area:</span>
                <span className="font-medium text-[#1F1A24]">
                  {product.dimensions.requiresDryAreaOrPlasticPallet ? "Wajib Pallet Plastik" : "Standar"}
                </span>
              </div>
            </div>
          </div>

          {/* Shelf Life & RSL Parameters */}
          <div className="space-y-2.5">
            <h3 className="font-bold text-[#1F1A24] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#C2187A]" />
              Masa Simpan & Aturan RSL (%)
            </h3>

            <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Total Masa Simpan:</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedShelfLifeDays}
                    onChange={(e) => setEditedShelfLifeDays(parseInt(e.target.value) || 1)}
                    className="w-24 h-7 px-2 border rounded font-bold text-right"
                  />
                ) : (
                  <span className="font-bold text-[#1F1A24]">{product.shelfLifeDays} Hari</span>
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Min. RSL Modern Trade (MT):</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedRSLModern}
                    onChange={(e) => setEditedRSLModern(parseInt(e.target.value) || 75)}
                    className="w-20 h-7 px-2 border rounded font-bold text-right"
                  />
                ) : (
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#DCFCE7] text-[#15803D]">
                    Min. {product.minRSLModernTradePercent}%
                  </span>
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Min. RSL General Trade (GT):</span>
                {isEditing ? (
                  <input
                    type="number"
                    value={editedRSLGeneral}
                    onChange={(e) => setEditedRSLGeneral(parseInt(e.target.value) || 50)}
                    className="w-20 h-7 px-2 border rounded font-bold text-right"
                  />
                ) : (
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#FEF3C7] text-[#B45309]">
                    Min. {product.minRSLGeneralTradePercent}%
                  </span>
                )}
              </div>

              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Kondisi Suhu Penyimpanan:</span>
                {isEditing ? (
                  <select
                    value={editedTemp}
                    onChange={(e) => setEditedTemp(e.target.value as any)}
                    className="h-7 px-2 border rounded text-xs"
                  >
                    <option value="Ambient (Suhu Ruang 25-30 C)">Ambient (25-30 C)</option>
                    <option value="Chilled (Suhu Sejuk 18-22 C)">Chilled (18-22 C)</option>
                    <option value="Cold Storage (2-8 C)">Cold Storage (2-8 C)</option>
                  </select>
                ) : (
                  <span className="font-medium text-[#1F1A24]">{product.storageTemperature}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#EBE4EA] bg-white flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => toggleSKUStatus(product.id)}
            className={`px-4 h-9 rounded-lg border text-xs font-semibold transition-colors ${
              product.status === "Aktif"
                ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            {product.status === "Aktif" ? "Nonaktifkan SKU" : "Aktifkan SKU"}
          </button>

          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-3 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#6B6275]"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  className="px-4 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 shadow-sm"
                >
                  <Check className="w-4 h-4" />
                  <span>Simpan Perubahan</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="px-4 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-1.5 shadow-sm"
              >
                <Edit2 className="w-3.5 h-3.5" />
                <span>Edit Atribut Produk</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
