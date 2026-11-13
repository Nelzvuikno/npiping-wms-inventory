"use client";

import React, { useState } from "react";
import {
  X,
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { MasterSKU } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { validateGS1EAN13 } from "@/lib/barcodeUtils";

interface ImportExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ParsedImportRow {
  rowNumber: number;
  skuCode: string;
  name: string;
  category: string;
  brand: string;
  barcodeEAN13: string;
  pcsPerCarton: number;
  shelfLifeDays: number;
  isValid: boolean;
  errors: string[];
}

export function ImportExportModal({ isOpen, onClose }: ImportExportModalProps) {
  const { addSKU, skus } = useAuth();

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [skipInvalidRows, setSkipInvalidRows] = useState(true);
  const [parsedRows, setParsedRows] = useState<ParsedImportRow[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  // Mock template file download
  const handleDownloadTemplate = () => {
    const csvContent =
      "Kode SKU,Nama Resmi Produk,Kategori,Merek Dagang,Barcode EAN-13,Pcs per Karton,Total Masa Simpan (Hari)\n" +
      "SKU-FMB-099,Kopi Instan Susu 3in1 20g,Food & Beverage,Torabika,8991234567890,120,365\n" +
      "SKU-PSC-088,Pasta Gigi Herbal Anti Bakteri 150g,Personal Care,Pepsodent,8999999010058,48,730\n";

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Template_Master_SKU_Npiping_WMS.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFile(file);

    // Mock parsing and validation of uploaded spreadsheet rows
    setTimeout(() => {
      const mockParsed: ParsedImportRow[] = [
        {
          rowNumber: 2,
          skuCode: "SKU-IMP-001",
          name: "Sereal Cokelat Gandum 150g",
          category: "Food & Beverage",
          brand: "Koko Krunch",
          barcodeEAN13: "8992753210206",
          pcsPerCarton: 24,
          shelfLifeDays: 365,
          isValid: true,
          errors: [],
        },
        {
          rowNumber: 3,
          skuCode: "SKU-FMCG-001", // Duplicate code
          name: "Indomie Goreng Duplikat",
          category: "Food & Beverage",
          brand: "Indofood",
          barcodeEAN13: "8998866200011", // Duplicate barcode
          pcsPerCarton: 40,
          shelfLifeDays: 365,
          isValid: false,
          errors: ["Kode SKU 'SKU-FMCG-001' sudah terdaftar", "Barcode duplikat"],
        },
        {
          rowNumber: 4,
          skuCode: "SKU-IMP-003",
          name: "Sabun Mandi Batang Wangi 80g",
          category: "Personal Care",
          brand: "GIV",
          barcodeEAN13: "899999900011", // Invalid length 12
          pcsPerCarton: 72,
          shelfLifeDays: 730,
          isValid: false,
          errors: ["Barcode EAN-13 kurang dari 13 digit (12 digit)"],
        },
        {
          rowNumber: 5,
          skuCode: "SKU-IMP-004",
          name: "Beras Pandan Wangi Premium 5kg",
          category: "Dry Groceries",
          brand: "Topi Koki",
          barcodeEAN13: "8993077110203",
          pcsPerCarton: 4,
          shelfLifeDays: 365,
          isValid: true,
          errors: [],
        },
      ];
      setParsedRows(mockParsed);
    }, 300);
  };

  const handleProcessImport = () => {
    setIsProcessing(true);
    const rowsToImport = skipInvalidRows
      ? parsedRows.filter((r) => r.isValid)
      : parsedRows;

    let successCount = 0;
    rowsToImport.forEach((r) => {
      if (r.isValid) {
        addSKU({
          skuCode: r.skuCode,
          name: r.name,
          category: r.category as any,
          brand: r.brand,
          barcodeEAN13: r.barcodeEAN13,
          shelfLifeDays: r.shelfLifeDays,
          minRSLModernTradePercent: 75,
          minRSLGeneralTradePercent: 50,
          earlyWarningDays: 90,
          storageTemperature: "Ambient (Suhu Ruang 25-30 C)",
          uom: {
            baseUoM: "Pcs",
            secondaryUoM: "Pack",
            pcsPerPack: 1,
            tertiaryUoM: "Karton",
            packsPerCarton: r.pcsPerCarton,
            pcsPerCarton: r.pcsPerCarton,
            logisticsUoM: "Pallet",
            cartonsPerPallet: 40,
            pcsPerPallet: r.pcsPerCarton * 40,
          },
          dimensions: {
            lengthCm: 30,
            widthCm: 20,
            heightCm: 15,
            volumeM3: 0.009,
            grossWeightKg: 5,
            netWeightKg: 4.5,
            palletGrossWeightKg: 220,
            maxStackLayers: 5,
            requiresDryAreaOrPlasticPallet: true,
          },
          status: "Aktif",
          hasStockOrTransaction: false,
          productType: "Standard",
        });
        successCount++;
      }
    });

    setIsProcessing(false);
    alert(`Import Berhasil: ${successCount} produk baru berhasil dimasukkan ke katalog master.`);
    onClose();
  };

  const validRowCount = parsedRows.filter((r) => r.isValid).length;
  const invalidRowCount = parsedRows.length - validRowCount;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-6 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Import & Export Data Master SKU (Excel / CSV)
              </h2>
              <p className="text-xs text-[#6B6275]">
                Pembaruan data massal katalog produk dan barcode logistik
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

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs flex-1">
          {/* Download Template Banner */}
          <div className="p-4 rounded-xl bg-[#FDF2F8] border border-[#FCE7F3] flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="font-bold text-[#A3115F]">Format Template Standar Npiping WMS</div>
              <p className="text-[#6B6275] text-[11px]">
                Gunakan template resmi agar seluruh kolom (SKU, barcode EAN-13, rasio UoM, RSL) terbaca akurat.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="px-3.5 h-8 rounded-lg bg-white border border-[#EBE4EA] hover:border-[#C2187A] text-[#A3115F] font-bold text-xs flex items-center gap-1.5 transition-colors shadow-xs"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Template</span>
            </button>
          </div>

          {/* Upload Zone */}
          <div className="border-2 border-dashed border-[#EBE4EA] hover:border-[#C2187A] rounded-2xl p-6 text-center bg-[#FBF5F9] transition-colors relative cursor-pointer">
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <div className="w-12 h-12 rounded-2xl bg-white text-[#C2187A] border border-[#EBE4EA] mx-auto flex items-center justify-center mb-2 shadow-xs">
              <Upload className="w-6 h-6" />
            </div>
            <div className="font-bold text-sm text-[#1F1A24]">
              {uploadedFile ? uploadedFile.name : "Klik atau seret berkas spreadsheet ke sini"}
            </div>
            <p className="text-[11px] text-[#6B6275] mt-1">
              Mendukung format .csv atau .xlsx (ukuran maksimal 5 MB)
            </p>
          </div>

          {/* Verification Table if parsed */}
          {parsedRows.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 font-semibold">
                  <span>Pratinjau Hasil Pembacaan:</span>
                  <span className="text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> {validRowCount} Valid
                  </span>
                  {invalidRowCount > 0 && (
                    <span className="text-rose-700 font-bold flex items-center gap-1">
                      <XCircle className="w-3.5 h-3.5" /> {invalidRowCount} Bermasalah
                    </span>
                  )}
                </div>

                <label className="flex items-center gap-1.5 cursor-pointer text-[#6B6275]">
                  <input
                    type="checkbox"
                    checked={skipInvalidRows}
                    onChange={(e) => setSkipInvalidRows(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-[#C2187A] accent-[#C2187A]"
                  />
                  <span>Lewati baris bermasalah</span>
                </label>
              </div>

              <div className="border border-[#EBE4EA] rounded-xl overflow-hidden max-h-56 overflow-y-auto">
                <table className="w-full text-left">
                  <thead className="bg-[#FBF5F9] border-b border-[#EBE4EA] text-[10px] font-semibold text-[#6B6275] uppercase sticky top-0">
                    <tr>
                      <th className="px-3 py-1.5 w-14">Baris</th>
                      <th className="px-3 py-1.5">Kode SKU</th>
                      <th className="px-3 py-1.5">Nama Produk</th>
                      <th className="px-3 py-1.5">Barcode EAN-13</th>
                      <th className="px-3 py-1.5">Status Validasi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE4EA] text-[11px]">
                    {parsedRows.map((r) => (
                      <tr
                        key={r.rowNumber}
                        className={r.isValid ? "hover:bg-emerald-50/20" : "bg-rose-50/40"}
                      >
                        <td className="px-3 py-2 font-mono text-[#6B6275]">{r.rowNumber}</td>
                        <td className="px-3 py-2 font-mono font-bold text-[#1F1A24]">
                          {r.skuCode}
                        </td>
                        <td className="px-3 py-2 font-medium">{r.name}</td>
                        <td className="px-3 py-2 font-mono tabular-nums">{r.barcodeEAN13}</td>
                        <td className="px-3 py-2">
                          {r.isValid ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Valid
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-700 font-bold" title={r.errors.join(", ")}>
                              <XCircle className="w-3.5 h-3.5" /> {r.errors[0]}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#EBE4EA] flex items-center justify-end gap-3 bg-white shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 h-9 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 font-semibold text-[#6B6275] transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={parsedRows.length === 0 || (invalidRowCount > 0 && !skipInvalidRows) || isProcessing}
            onClick={handleProcessImport}
            className={`px-5 h-9 rounded-lg font-semibold transition-colors shadow-sm flex items-center gap-2 ${
              parsedRows.length > 0 && (invalidRowCount === 0 || skipInvalidRows)
                ? "bg-[#C2187A] text-white hover:bg-[#A3115F]"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}
          >
            <span>Proses Import ({validRowCount} Produk)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
