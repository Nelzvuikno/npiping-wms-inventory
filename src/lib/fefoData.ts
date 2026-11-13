import {
  InventoryBatch,
  ChannelEligibility,
  BatchQCStatus,
} from "@/types";

export function calculateRSL(
  mfgDateStr: string,
  expDateStr: string
): {
  rslPercent: number;
  remainingDays: number;
  totalDays: number;
  channelEligibility: ChannelEligibility;
} {
  const mfg = new Date(mfgDateStr).getTime();
  const exp = new Date(expDateStr).getTime();
  const today = new Date().getTime();

  const totalTime = exp - mfg;
  const remainingTime = exp - today;

  const totalDays = Math.max(1, Math.round(totalTime / (1000 * 60 * 60 * 24)));
  const remainingDays = Math.round(remainingTime / (1000 * 60 * 60 * 24));

  if (totalTime <= 0) {
    return {
      rslPercent: 0,
      remainingDays: 0,
      totalDays,
      channelEligibility: "EXPIRED_SCRAP",
    };
  }

  const rawPercent = (remainingTime / totalTime) * 100;
  const rslPercent = Math.max(0, Math.min(100, Number(rawPercent.toFixed(1))));

  let channelEligibility: ChannelEligibility = "MODERN_TRADE_ELIGIBLE";
  if (rslPercent >= 75) {
    channelEligibility = "MODERN_TRADE_ELIGIBLE";
  } else if (rslPercent >= 50) {
    channelEligibility = "GENERAL_TRADE_ONLY";
  } else if (rslPercent >= 25) {
    channelEligibility = "CLEARANCE_PROMO";
  } else if (rslPercent > 0) {
    channelEligibility = "NEAR_EXPIRY_CRITICAL";
  } else {
    channelEligibility = "EXPIRED_SCRAP";
  }

  return {
    rslPercent,
    remainingDays,
    totalDays,
    channelEligibility,
  };
}

export const INITIAL_INVENTORY_BATCHES: InventoryBatch[] = [
  {
    id: "batch-001",
    batchNumber: "BN20261101A",
    skuId: "sku-001",
    skuCode: "SKU-FMCG-001",
    skuName: "Indomie Mie Instan Goreng Spesial 85g",
    category: "Food & Beverage",
    packagingVariant: "Karton (40 Pcs x 85g)",
    mfgDate: "2026-11-01",
    expDate: "2027-07-01",
    shelfLifeDays: 242,
    remainingDays: 232,
    rslPercent: 95.8,
    channelEligibility: "MODERN_TRADE_ELIGIBLE",
    qcStatus: "RELEASED",
    totalNationalCartons: 12500,
    totalNationalPallets: 156,
    totalNationalPcs: 500000,
    spread: [
      {
        warehouseId: "hub-18",
        warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
        binCode: "A-02-01-A",
        palletCount: 45,
        cartonCount: 3600,
        pcsCount: 144000,
        inboundDate: "2026-11-05",
      },
      {
        warehouseId: "hub-11",
        warehouseName: "DC Hub DKI Jakarta (Cakung Cilincing)",
        binCode: "A-01-01-A",
        palletCount: 55,
        cartonCount: 4400,
        pcsCount: 176000,
        inboundDate: "2026-11-04",
      },
      {
        warehouseId: "hub-01",
        warehouseName: "DC Hub Sumatera Utara (Medan KIM 2)",
        binCode: "A-03-01-B",
        palletCount: 30,
        cartonCount: 2400,
        pcsCount: 96000,
        inboundDate: "2026-11-07",
      },
      {
        warehouseId: "hub-23",
        warehouseName: "DC Hub Sulawesi Selatan (Makassar Daya)",
        binCode: "A-02-01-B",
        palletCount: 26,
        cartonCount: 2100,
        pcsCount: 84000,
        inboundDate: "2026-11-08",
      },
    ],
  },
  {
    id: "batch-002",
    batchNumber: "BN20260610B",
    skuId: "sku-001",
    skuCode: "SKU-FMCG-001",
    skuName: "Indomie Mie Instan Goreng Spesial 85g",
    category: "Food & Beverage",
    packagingVariant: "Karton (40 Pcs x 85g)",
    mfgDate: "2026-06-10",
    expDate: "2027-02-10",
    shelfLifeDays: 245,
    remainingDays: 91,
    rslPercent: 37.1,
    channelEligibility: "CLEARANCE_PROMO",
    qcStatus: "RELEASED",
    totalNationalCartons: 1840,
    totalNationalPallets: 23,
    totalNationalPcs: 73600,
    spread: [
      {
        warehouseId: "hub-18",
        warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
        binCode: "B-03-01-C",
        palletCount: 12,
        cartonCount: 960,
        pcsCount: 38400,
        inboundDate: "2026-06-15",
      },
      {
        warehouseId: "hub-12",
        warehouseName: "DC Hub Jawa Barat (Bandung Soekarno-Hatta)",
        binCode: "B-02-01-A",
        palletCount: 11,
        cartonCount: 880,
        pcsCount: 35200,
        inboundDate: "2026-06-16",
      },
    ],
  },
  {
    id: "batch-003",
    batchNumber: "BN20260215C",
    skuId: "sku-001",
    skuCode: "SKU-FMCG-001",
    skuName: "Indomie Mie Instan Goreng Spesial 85g",
    category: "Food & Beverage",
    packagingVariant: "Karton (40 Pcs x 85g)",
    mfgDate: "2026-02-15",
    expDate: "2026-11-25",
    shelfLifeDays: 283,
    remainingDays: 14,
    rslPercent: 4.9,
    channelEligibility: "NEAR_EXPIRY_CRITICAL",
    qcStatus: "QUARANTINED",
    totalNationalCartons: 320,
    totalNationalPallets: 4,
    totalNationalPcs: 12800,
    spread: [
      {
        warehouseId: "hub-18",
        warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
        binCode: "BIN-QUARANTINE-01",
        palletCount: 4,
        cartonCount: 320,
        pcsCount: 12800,
        inboundDate: "2026-03-01",
      },
    ],
  },
  {
    id: "batch-004",
    batchNumber: "BN20261015B",
    skuId: "sku-002",
    skuCode: "SKU-FMCG-002",
    skuName: "Teh Botol Sosro Kotak 250ml",
    category: "Food & Beverage",
    packagingVariant: "Karton (24 Kotak x 250ml)",
    mfgDate: "2026-10-15",
    expDate: "2027-05-15",
    shelfLifeDays: 212,
    remainingDays: 185,
    rslPercent: 87.3,
    channelEligibility: "MODERN_TRADE_ELIGIBLE",
    qcStatus: "RELEASED",
    totalNationalCartons: 8600,
    totalNationalPallets: 107,
    totalNationalPcs: 206400,
    spread: [
      {
        warehouseId: "hub-18",
        warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
        binCode: "A-05-01-B",
        palletCount: 40,
        cartonCount: 3200,
        pcsCount: 76800,
        inboundDate: "2026-10-20",
      },
      {
        warehouseId: "hub-11",
        warehouseName: "DC Hub DKI Jakarta (Cakung Cilincing)",
        binCode: "A-04-01-A",
        palletCount: 42,
        cartonCount: 3360,
        pcsCount: 80640,
        inboundDate: "2026-10-18",
      },
      {
        warehouseId: "hub-15",
        warehouseName: "DC Hub Jawa Tengah (Semarang Terboyo)",
        binCode: "A-03-01-A",
        palletCount: 25,
        cartonCount: 2040,
        pcsCount: 48960,
        inboundDate: "2026-10-22",
      },
    ],
  },
  {
    id: "batch-005",
    batchNumber: "BATCH-202609-02T",
    skuId: "sku-002",
    skuCode: "SKU-FMCG-002",
    skuName: "Teh Botol Sosro Kotak 250ml",
    category: "Food & Beverage",
    packagingVariant: "Karton (24 Kotak x 250ml)",
    mfgDate: "2026-09-02",
    expDate: "2027-04-02",
    shelfLifeDays: 212,
    remainingDays: 142,
    rslPercent: 67.0,
    channelEligibility: "GENERAL_TRADE_ONLY",
    qcStatus: "FROZEN", // Actively Frozen
    freezeReason: "Kerusakan Kemasan Masif",
    freezeHazardLevel: "Mayor (Class 2 Recall - Cacat Mutu)",
    freezeDescription: "Indikasi kebocoran mikro pada sambungan lipatan karton aseptic yang menyebabkan rembesan pada pallet tumpukan bawah.",
    frozenAt: "2026-11-10 14:15 WIB",
    frozenBy: "Dr. Heni Sulistyo (QC Specialist)",
    totalNationalCartons: 1540,
    totalNationalPallets: 19,
    totalNationalPcs: 36960,
    spread: [
      {
        warehouseId: "hub-18",
        warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
        binCode: "B-08-01-A",
        palletCount: 10,
        cartonCount: 800,
        pcsCount: 19200,
        inboundDate: "2026-09-10",
      },
      {
        warehouseId: "hub-15",
        warehouseName: "DC Hub Jawa Tengah (Semarang Terboyo)",
        binCode: "B-05-01-C",
        palletCount: 9,
        cartonCount: 740,
        pcsCount: 17760,
        inboundDate: "2026-09-12",
      },
    ],
    recallList: [
      {
        invoiceNumber: "INV-SBY-202611-094",
        shipmentDate: "2026-11-08",
        outletName: "Toko Grosir Barokah Rungkut",
        outletAddress: "Jl. Rungkut Menanggal No. 12, Surabaya",
        contactPhone: "081233445566",
        deliveredCartons: 40,
      },
      {
        invoiceNumber: "INV-SMG-202611-081",
        shipmentDate: "2026-11-09",
        outletName: "Toko Rejeki Terboyo",
        outletAddress: "Kawasan Industri Terboyo Blok C-4, Semarang",
        contactPhone: "081399887766",
        deliveredCartons: 60,
      },
    ],
  },
  {
    id: "batch-006",
    batchNumber: "BN20261028C",
    skuId: "sku-003",
    skuCode: "SKU-FMCG-003",
    skuName: "Ultra Milk Susu UHT Cokelat 200ml",
    category: "Food & Beverage",
    packagingVariant: "Karton (24 Kotak x 200ml)",
    mfgDate: "2026-10-28",
    expDate: "2027-08-28",
    shelfLifeDays: 304,
    remainingDays: 290,
    rslPercent: 95.4,
    channelEligibility: "MODERN_TRADE_ELIGIBLE",
    qcStatus: "RELEASED",
    totalNationalCartons: 6400,
    totalNationalPallets: 80,
    totalNationalPcs: 153600,
    spread: [
      {
        warehouseId: "hub-18",
        warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
        binCode: "C-01-01-A",
        palletCount: 35,
        cartonCount: 2800,
        pcsCount: 67200,
        inboundDate: "2026-11-02",
      },
      {
        warehouseId: "hub-11",
        warehouseName: "DC Hub DKI Jakarta (Cakung Cilincing)",
        binCode: "C-02-01-A",
        palletCount: 45,
        cartonCount: 3600,
        pcsCount: 86400,
        inboundDate: "2026-11-01",
      },
    ],
  },
  {
    id: "batch-007",
    batchNumber: "BN20261025B",
    skuId: "sku-004",
    skuCode: "SKU-FMCG-004",
    skuName: "Bimoli Minyak Goreng Sawit Pouch 2L",
    category: "Dry Groceries",
    packagingVariant: "Karton (6 Pouch x 2L)",
    mfgDate: "2026-10-25",
    expDate: "2028-04-25",
    shelfLifeDays: 548,
    remainingDays: 531,
    rslPercent: 96.9,
    channelEligibility: "MODERN_TRADE_ELIGIBLE",
    qcStatus: "RELEASED",
    totalNationalCartons: 5200,
    totalNationalPallets: 65,
    totalNationalPcs: 31200,
    spread: [
      {
        warehouseId: "hub-18",
        warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
        binCode: "B-03-01-C",
        palletCount: 30,
        cartonCount: 2400,
        pcsCount: 14400,
        inboundDate: "2026-10-29",
      },
      {
        warehouseId: "hub-11",
        warehouseName: "DC Hub DKI Jakarta (Cakung Cilincing)",
        binCode: "B-04-01-A",
        palletCount: 35,
        cartonCount: 2800,
        pcsCount: 16800,
        inboundDate: "2026-10-28",
      },
    ],
  },
  {
    id: "batch-008",
    batchNumber: "BN20251101X",
    skuId: "sku-006",
    skuCode: "SKU-FMCG-006",
    skuName: "Gulaku Gula Pasir Putih Premium 1kg",
    category: "Dry Groceries",
    packagingVariant: "Karton (20 Pcs x 1kg)",
    mfgDate: "2025-05-01",
    expDate: "2026-11-01",
    shelfLifeDays: 549,
    remainingDays: -10,
    rslPercent: 0,
    channelEligibility: "EXPIRED_SCRAP",
    qcStatus: "SCRAP",
    totalNationalCartons: 120,
    totalNationalPallets: 2,
    totalNationalPcs: 2400,
    spread: [
      {
        warehouseId: "hub-18",
        warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
        binCode: "BIN-QUARANTINE-01",
        palletCount: 2,
        cartonCount: 120,
        pcsCount: 2400,
        inboundDate: "2025-05-15",
      },
    ],
  },
];
