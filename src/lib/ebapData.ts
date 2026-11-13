import { DiscrepancyEBAP, EBAPLineItem, EBAPApprovalTier } from "@/types";

export function generateBAPNumber(warehouseCode: string = "SBY"): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const randomSeq = String(Math.floor(1000 + Math.random() * 9000));
  return `BAP-INB-${warehouseCode.toUpperCase()}-${year}${month}${day}-${randomSeq}`;
}

export function determineApprovalTier(claimAmountIdr: number): EBAPApprovalTier {
  if (claimAmountIdr < 2000000) {
    return "TIER_1";
  } else if (claimAmountIdr <= 10000000) {
    return "TIER_2";
  } else {
    return "TIER_3";
  }
}

export function calculateEBAPMetrics(
  items: EBAPLineItem[],
  totalASNQtyPcs: number = 48000,
  totalReceivedQtyPcs: number = 47400
) {
  let totalVariancePcs = 0;
  let totalDamagedPcs = 0;
  let totalEstimatedClaimIdr = 0;

  items.forEach((item) => {
    if (item.issueCategory === "SHORT_DELIVERY" || item.issueCategory === "OVER_DELIVERY") {
      totalVariancePcs += item.totalPcs;
    } else {
      totalDamagedPcs += item.totalPcs;
    }
    totalEstimatedClaimIdr += item.subtotalLossIdr;
  });

  const varianceRatePercent =
    totalASNQtyPcs > 0
      ? Number(((totalVariancePcs / totalASNQtyPcs) * 100).toFixed(2))
      : 0;

  const damageRatePercent =
    totalReceivedQtyPcs > 0
      ? Number(((totalDamagedPcs / totalReceivedQtyPcs) * 100).toFixed(2))
      : 0;

  const approvalTier = determineApprovalTier(totalEstimatedClaimIdr);

  return {
    totalVariancePcs,
    varianceRatePercent,
    totalDamagedPcs,
    damageRatePercent,
    totalEstimatedClaimIdr,
    approvalTier,
  };
}

export const INITIAL_EBAP_RECORDS: DiscrepancyEBAP[] = [
  {
    id: "bap-001",
    bapNumber: "BAP-INB-SBY-20261110-0001",
    asnNumber: "ASN-2026-11-0021",
    deliveryOrderNumber: "DO/ICBP/2026/XI/8841",
    warehouseId: "hub-18",
    warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
    plantOrigin: "PT Indofood CBP Sukses Makmur Tbk - Pabrik Pasuruan",
    licensePlate: "L 9821 UQ",
    carrierName: "PT Iron Bird Logistics",
    driverName: "Bambang Sudarmono",
    driverPhone: "081234567891",
    driverIdCard: "3578011209840003",
    sealNumber: "SEAL-IND-992144",
    checkerName: "Agus Pratama",
    checkerNik: "CHK-JKT-004",
    issueDate: "2026-11-10 10:45 WIB",
    status: "NEED_APPROVAL",
    approvalTier: "TIER_2",
    items: [
      {
        id: "item-01",
        skuCode: "SKU-FMCG-001",
        skuName: "Indomie Mie Instan Goreng Spesial 85g",
        category: "Makanan Instan",
        batchNumber: "BN20261101A",
        expDate: "2027-07-01",
        issueCategory: "DAMAGED_CARTON",
        damagedCarton: 15,
        damagedPcsExtra: 0,
        totalPcs: 600, // 15 karton x 40 pcs
        hppPerPcs: 3100,
        subtotalLossIdr: 1860000,
        photos: [
          "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=600&q=80",
        ],
        notes: "15 karton bagian atas basah terkena rembesan air terpal truk saat hujan di Tol Kertosono.",
      },
      {
        id: "item-02",
        skuCode: "SKU-FMCG-001",
        skuName: "Indomie Mie Instan Goreng Spesial 85g",
        category: "Makanan Instan",
        batchNumber: "BN20261101A",
        expDate: "2027-07-01",
        issueCategory: "LEAKED_BROKEN",
        damagedCarton: 2,
        damagedPcsExtra: 10,
        totalPcs: 90, // 2 x 40 + 10 pcs
        hppPerPcs: 3100,
        subtotalLossIdr: 279000,
        photos: [
          "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80",
        ],
        notes: "Kemasan hancur terhimpit palet di sudut belakang kontainer.",
      },
    ],
    totalVariancePcs: 0,
    varianceRatePercent: 0,
    totalDamagedPcs: 690,
    damageRatePercent: 1.44,
    totalEstimatedClaimIdr: 2139000,
    checkerSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M10 25 Q 30 5, 50 20 T 90 20' fill='none' stroke='%23C2187A' stroke-width='2'/></svg>",
    checkerSignedAt: "2026-11-10 11:15 WIB",
    driverSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M15 30 Q 40 10, 60 25 T 85 15' fill='none' stroke='%231F1A24' stroke-width='2'/></svg>",
    driverSignedAt: "2026-11-10 11:18 WIB",
    driverRefused: false,
    destinationBin: "BIN-QUARANTINE-01",
  },
  {
    id: "bap-002",
    bapNumber: "BAP-INB-SBY-20261109-0002",
    asnNumber: "ASN-2026-11-0018",
    deliveryOrderNumber: "DO/ULTRA/2026/XI/1094",
    warehouseId: "hub-18",
    warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
    plantOrigin: "PT Ultrajaya Milk Industry Tbk - Pabrik Padalarang",
    licensePlate: "B 9410 PXT",
    carrierName: "PT Siba Surya",
    driverName: "Dedi Kusnadi",
    driverPhone: "081398765432",
    driverIdCard: "3204121508820004",
    sealNumber: "SEAL-ULT-448190",
    checkerName: "Agus Pratama",
    checkerNik: "CHK-JKT-004",
    issueDate: "2026-11-09 14:20 WIB",
    status: "APPROVED",
    approvalTier: "TIER_1",
    items: [
      {
        id: "item-03",
        skuCode: "SKU-FMCG-003",
        skuName: "Ultra Milk Susu UHT Cokelat 200ml",
        category: "Minuman & Susu UHT",
        batchNumber: "BN20261028C",
        expDate: "2027-08-28",
        issueCategory: "LEAKED_BROKEN",
        damagedCarton: 8,
        damagedPcsExtra: 0,
        totalPcs: 192, // 8 karton x 24 pcs
        hppPerPcs: 4600,
        subtotalLossIdr: 883200,
        photos: [
          "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=600&q=80",
        ],
        notes: "Karton penyok basah susu merembes karena ikatan strapping terlalu kencang.",
      },
    ],
    totalVariancePcs: 0,
    varianceRatePercent: 0,
    totalDamagedPcs: 192,
    damageRatePercent: 0.8,
    totalEstimatedClaimIdr: 883200,
    checkerSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M10 25 Q 30 5, 50 20 T 90 20' fill='none' stroke='%23C2187A' stroke-width='2'/></svg>",
    checkerSignedAt: "2026-11-09 14:40 WIB",
    driverSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M15 30 Q 40 10, 60 25 T 85 15' fill='none' stroke='%231F1A24' stroke-width='2'/></svg>",
    driverSignedAt: "2026-11-09 14:42 WIB",
    driverRefused: false,
    supervisorSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M10 20 Q 30 35, 70 10 T 95 30' fill='none' stroke='%2315803D' stroke-width='2'/></svg>",
    supervisorSignedAt: "2026-11-09 15:10 WIB",
    supervisorName: "Budi Santoso, S.T. (Supervisor Gudang)",
    destinationBin: "BIN-QUARANTINE-01",
  },
  {
    id: "bap-003",
    bapNumber: "BAP-INB-JKT-20261108-0003",
    asnNumber: "ASN-2026-11-0012",
    deliveryOrderNumber: "DO/SALIM/2026/XI/0034",
    warehouseId: "hub-11",
    warehouseName: "DC Hub DKI Jakarta (Cakung Cilincing)",
    plantOrigin: "PT Salim Ivomas Pratama Tbk - Pabrik Tanjung Priok",
    licensePlate: "B 9188 UYT",
    carrierName: "PT Dunex Express",
    driverName: "Suryanto",
    driverPhone: "081288776655",
    driverIdCard: "3175021907790001",
    sealNumber: "SEAL-BML-881203",
    checkerName: "Agus Pratama",
    checkerNik: "CHK-JKT-004",
    issueDate: "2026-11-08 09:10 WIB",
    status: "SETTLED",
    approvalTier: "TIER_1",
    items: [
      {
        id: "item-04",
        skuCode: "SKU-FMCG-004",
        skuName: "Bimoli Minyak Goreng Sawit Pouch 2L",
        category: "Minyak Goreng & Bumbu",
        batchNumber: "BN20261025B",
        expDate: "2028-04-25",
        issueCategory: "SHORT_DELIVERY",
        damagedCarton: 5,
        damagedPcsExtra: 0,
        totalPcs: 30, // 5 karton x 6 pouch
        hppPerPcs: 34000,
        subtotalLossIdr: 1020000,
        photos: [
          "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=600&q=80",
        ],
        notes: "Surat jalan tertera 500 karton, fisik turun dari truk hanya 495 karton.",
      },
    ],
    totalVariancePcs: 30,
    varianceRatePercent: 1.0,
    totalDamagedPcs: 0,
    damageRatePercent: 0,
    totalEstimatedClaimIdr: 1020000,
    checkerSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M10 25 Q 30 5, 50 20 T 90 20' fill='none' stroke='%23C2187A' stroke-width='2'/></svg>",
    checkerSignedAt: "2026-11-08 09:40 WIB",
    driverSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M15 30 Q 40 10, 60 25 T 85 15' fill='none' stroke='%231F1A24' stroke-width='2'/></svg>",
    driverSignedAt: "2026-11-08 09:45 WIB",
    driverRefused: false,
    supervisorSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M10 20 Q 30 35, 70 10 T 95 30' fill='none' stroke='%2315803D' stroke-width='2'/></svg>",
    supervisorSignedAt: "2026-11-08 10:15 WIB",
    supervisorName: "Budi Santoso, S.T.",
    settledAt: "2026-11-09 16:00 WIB",
    destinationBin: "BIN-QUARANTINE-01",
  },
];
