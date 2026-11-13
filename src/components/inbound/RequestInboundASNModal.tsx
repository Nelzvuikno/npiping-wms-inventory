"use client";

import React, { useState } from "react";
import {
  X,
  Truck,
  Plus,
  Trash2,
  Calendar,
  Layers,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { MasterSKU, WarehouseDetail, InboundShipment, InboundASNItem } from "@/types";
import { calculateRemainingShelfLifePercent } from "@/lib/inboundData";

interface RequestInboundASNModalProps {
  isOpen: boolean;
  warehouses: WarehouseDetail[];
  skus: MasterSKU[];
  defaultWarehouseId: string;
  onClose: () => void;
  onSubmitASN: (newShipment: InboundShipment) => void;
}

export function RequestInboundASNModal({
  isOpen,
  warehouses,
  skus,
  defaultWarehouseId,
  onClose,
  onSubmitASN,
}: RequestInboundASNModalProps) {
  const [asnNumber] = useState(
    () => `ASN-INB-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`
  );

  const [plantOrigin, setPlantOrigin] = useState("PT Indofood CBP Sukses Makmur (Pabrik Pasuruan)");
  const [destinationWarehouseId, setDestinationWarehouseId] = useState(defaultWarehouseId);
  const [vehicleType, setVehicleType] = useState("Truk Wingbox FTL (24 Pallet / 45 m3)");
  const [licensePlate, setLicensePlate] = useState("B 9421 UEK");
  const [driverName, setDriverName] = useState("Pak Joko Susilo");
  const [driverPhone, setDriverPhone] = useState("081345678912");
  const [departureTime, setDepartureTime] = useState(
    new Date().toISOString().slice(0, 16).replace("T", " ")
  );
  const [eta, setEta] = useState(
    new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 16).replace("T", " ")
  );

  // Line items state
  const [lineItems, setLineItems] = useState<
    {
      skuId: string;
      batchNumber: string;
      mfgDate: string;
      expDate: string;
      palletQty: number;
    }[]
  >([
    {
      skuId: skus[0]?.id || "sku-001",
      batchNumber: `BN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-01`,
      mfgDate: new Date().toISOString().slice(0, 10),
      expDate: new Date(Date.now() + 365 * 86400 * 1000).toISOString().slice(0, 10),
      palletQty: 16,
    },
  ]);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleAddLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      {
        skuId: skus[0]?.id || "sku-001",
        batchNumber: `BN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-0${prev.length + 1}`,
        mfgDate: new Date().toISOString().slice(0, 10),
        expDate: new Date(Date.now() + 365 * 86400 * 1000).toISOString().slice(0, 10),
        palletQty: 8,
      },
    ]);
  };

  const handleRemoveLineItem = (index: number) => {
    setLineItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, val: any) => {
    setLineItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: val } : item))
    );
  };

  const handleSubmit = (e: React.FormEvent, isDraft: boolean = false) => {
    e.preventDefault();
    const errors: Record<string, string> = {};

    if (!licensePlate.trim()) errors.licensePlate = "Nomor Polisi armada wajib diisi.";
    if (!driverName.trim()) errors.driverName = "Nama supir armada wajib diisi.";
    if (lineItems.length === 0) errors.items = "Minimal masukkan 1 baris SKU muatan.";

    lineItems.forEach((item, idx) => {
      if (item.expDate <= item.mfgDate) {
        errors[`date_${idx}`] = `Baris ${idx + 1}: Tanggal Expired wajib lebih besar dari Tanggal Produksi.`;
      }
    });

    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const destWh =
      warehouses.find((w) => w.id === destinationWarehouseId) || warehouses[0];

    let totalPallets = 0;
    let totalCartons = 0;

    const formattedItems: InboundASNItem[] = lineItems.map((item, idx) => {
      const skuObj = skus.find((s) => s.id === item.skuId) || skus[0];
      const cartons = item.palletQty * skuObj.uom.cartonsPerPallet;
      const pcs = cartons * skuObj.uom.pcsPerCarton;
      const rsl = calculateRemainingShelfLifePercent(item.mfgDate, item.expDate);

      totalPallets += item.palletQty;
      totalCartons += cartons;

      return {
        id: `itm-${Date.now()}-${idx}`,
        skuId: skuObj.id,
        skuCode: skuObj.skuCode,
        skuName: skuObj.name,
        batchNumber: item.batchNumber,
        mfgDate: item.mfgDate,
        expDate: item.expDate,
        rslPercent: rsl,
        palletQty: item.palletQty,
        cartonQty: cartons,
        pcsQty: pcs,
        receivedPallets: 0,
        receivedCartons: 0,
        ssccTags: [],
      };
    });

    const newShipment: InboundShipment = {
      id: `inb-${Date.now()}`,
      asnNumber,
      plantOrigin,
      destinationWarehouseId: destWh.id,
      destinationWarehouseName: destWh.name,
      vehicleType,
      licensePlate: licensePlate.trim().toUpperCase(),
      driverName: driverName.trim(),
      driverPhone: driverPhone.trim(),
      departureTime,
      eta,
      status: "SCHEDULED",
      totalPallets,
      receivedPallets: 0,
      totalCartons,
      receivedCartons: 0,
      items: formattedItems,
    };

    onSubmitASN(newShipment);
    alert(
      `Sukses: Dokumen ${asnNumber} berhasil dirilis. Armada dijadwalkan tiba di ${destWh.name} dengan muatan ${totalPallets} Pallet (${totalCartons} Karton).`
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Buat Jadwal Inbound Pabrik (Advance Shipping Notice / ASN)
              </h2>
              <p className="text-xs text-[#6B6275]">
                Pemberitahuan resmi pengiriman truk FTL dari pabrik ke 38 hub provinsi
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
        <form onSubmit={(e) => handleSubmit(e, false)} className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
          {/* Header Shipment Info */}
          <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Nomor Referensi ASN
              </label>
              <input
                type="text"
                value={asnNumber}
                disabled
                className="w-full h-8 px-2.5 rounded-lg border border-gray-200 bg-gray-100 font-mono font-bold text-[#A3115F]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Pabrik Manufaktur Asal <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                value={plantOrigin}
                onChange={(e) => setPlantOrigin(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-medium"
              >
                <option value="PT Indofood CBP Sukses Makmur (Pabrik Pasuruan)">
                  PT Indofood CBP (Pabrik Pasuruan)
                </option>
                <option value="PT Ultrajaya Milk Industry (Pabrik Bandung)">
                  PT Ultrajaya Milk (Pabrik Bandung)
                </option>
                <option value="PT Unilever Indonesia Tbk (Pabrik Cikarang)">
                  PT Unilever Indonesia (Pabrik Cikarang)
                </option>
                <option value="PT Mayora Indah Tbk (Pabrik Tangerang)">
                  PT Mayora Indah (Pabrik Tangerang)
                </option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Gudang Hub Tujuan <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                value={destinationWarehouseId}
                onChange={(e) => setDestinationWarehouseId(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-medium"
              >
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({w.city})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Jenis Moda Armada <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white"
              >
                <option value="Truk Wingbox FTL (24 Pallet / 45 m3)">
                  Truk Wingbox FTL (24 Pallet / 45 m3)
                </option>
                <option value="Truk Tronton FTL (18 Pallet / 35 m3)">
                  Truk Tronton FTL (18 Pallet / 35 m3)
                </option>
                <option value="Truk CDD Double (10 Pallet / 20 m3)">
                  Truk CDD Double (10 Pallet / 20 m3)
                </option>
                <option value="Kontainer Tol Laut 20ft / 40ft">
                  Kontainer Tol Laut 20ft / 40ft
                </option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Nomor Polisi Armada <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                value={licensePlate}
                onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                placeholder="B 9421 UEK"
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white uppercase font-bold"
              />
              {formErrors.licensePlate && (
                <p className="text-[10px] text-[#B91C1C] mt-0.5">{formErrors.licensePlate}</p>
              )}
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Identitas Supir & No. HP <span className="text-[#B91C1C]">*</span>
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  placeholder="Nama Supir"
                  className="w-1/2 h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white"
                />
                <input
                  type="tel"
                  value={driverPhone}
                  onChange={(e) => setDriverPhone(e.target.value)}
                  placeholder="0813..."
                  className="w-1/2 h-8 px-2 rounded-lg border border-[#EBE4EA] bg-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Jadwal Keberangkatan Pabrik <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                value={departureTime}
                onChange={(e) => setDepartureTime(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#1F1A24] mb-1">
                Estimasi Waktu Tiba (ETA) <span className="text-[#B91C1C]">*</span>
              </label>
              <input
                type="text"
                value={eta}
                onChange={(e) => setEta(e.target.value)}
                className="w-full h-8 px-2.5 rounded-lg border border-[#EBE4EA] bg-white font-mono font-bold text-[#A3115F]"
              />
            </div>
          </div>

          {/* Line Items Table */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#1F1A24] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#C2187A]" />
                <span>Rincian Muatan Produk (Line Items & Batch Expired)</span>
              </h3>
              <button
                type="button"
                onClick={handleAddLineItem}
                className="h-7 px-2.5 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-[11px] flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                <span>+ Tambah Baris SKU</span>
              </button>
            </div>

            {formErrors.items && (
              <p className="text-[11px] text-[#B91C1C]">{formErrors.items}</p>
            )}

            <div className="border border-[#EBE4EA] rounded-xl overflow-hidden bg-white">
              <table className="w-full text-left">
                <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase">
                  <tr>
                    <th className="px-3 py-2">Pilih SKU Produk</th>
                    <th className="px-3 py-2 w-32">Nomor Batch</th>
                    <th className="px-3 py-2 w-28">Tgl Produksi</th>
                    <th className="px-3 py-2 w-28">Tgl Expired</th>
                    <th className="px-3 py-2 w-20">RSL (%)</th>
                    <th className="px-3 py-2 w-20">Pallet</th>
                    <th className="px-3 py-2 w-24">Karton</th>
                    <th className="px-3 py-2 text-right w-12">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE4EA]">
                  {lineItems.map((item, idx) => {
                    const skuObj = skus.find((s) => s.id === item.skuId) || skus[0];
                    const cartons = item.palletQty * skuObj.uom.cartonsPerPallet;
                    const rsl = calculateRemainingShelfLifePercent(item.mfgDate, item.expDate);

                    return (
                      <tr key={idx} className="hover:bg-[#FDF2F8]/30">
                        <td className="px-3 py-2">
                          <select
                            value={item.skuId}
                            onChange={(e) => handleItemChange(idx, "skuId", e.target.value)}
                            className="w-full h-8 px-2 border rounded-lg bg-white"
                          >
                            {skus.map((s) => (
                              <option key={s.id} value={s.id}>
                                [{s.skuCode}] {s.name}
                              </option>
                            ))}
                          </select>
                        </td>

                        <td className="px-3 py-2 font-mono">
                          <input
                            type="text"
                            value={item.batchNumber}
                            onChange={(e) =>
                              handleItemChange(idx, "batchNumber", e.target.value.toUpperCase())
                            }
                            className="w-full h-8 px-2 border rounded-lg font-bold"
                          />
                        </td>

                        <td className="px-3 py-2 font-mono">
                          <input
                            type="date"
                            value={item.mfgDate}
                            onChange={(e) => handleItemChange(idx, "mfgDate", e.target.value)}
                            className="w-full h-8 px-1.5 border rounded-lg text-[11px]"
                          />
                        </td>

                        <td className="px-3 py-2 font-mono">
                          <input
                            type="date"
                            value={item.expDate}
                            onChange={(e) => handleItemChange(idx, "expDate", e.target.value)}
                            className="w-full h-8 px-1.5 border rounded-lg text-[11px]"
                          />
                          {formErrors[`date_${idx}`] && (
                            <p className="text-[9px] text-[#B91C1C] mt-0.5">
                              {formErrors[`date_${idx}`]}
                            </p>
                          )}
                        </td>

                        <td className="px-3 py-2 text-center font-bold">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[10px] ${
                              rsl >= 75
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-amber-100 text-amber-800"
                            }`}
                          >
                            {rsl}%
                          </span>
                        </td>

                        <td className="px-3 py-2">
                          <input
                            type="number"
                            min={1}
                            max={24}
                            value={item.palletQty}
                            onChange={(e) =>
                              handleItemChange(idx, "palletQty", parseInt(e.target.value) || 1)
                            }
                            className="w-full h-8 px-2 border rounded-lg text-center font-bold"
                          />
                        </td>

                        <td className="px-3 py-2 font-mono font-bold text-[#1F1A24]">
                          {cartons} Ktn
                        </td>

                        <td className="px-3 py-2 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveLineItem(idx)}
                            disabled={lineItems.length <= 1}
                            className={`p-1 rounded ${
                              lineItems.length <= 1
                                ? "text-gray-300 cursor-not-allowed"
                                : "text-gray-400 hover:text-rose-600"
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-[#EBE4EA] flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275]"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 h-9 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold flex items-center gap-1.5 shadow-sm"
            >
              <Truck className="w-4 h-4" />
              <span>Rilis Jadwal Inbound (Publish ASN)</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
