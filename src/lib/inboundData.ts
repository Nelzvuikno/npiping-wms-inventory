import { InboundShipment, StorageBin, MasterSKU } from "@/types";

export function generateSSCC18(): string {
  // Application Identifier (00) + 1 digit extension + 7 digits GS1 Company Prefix + 9 digits Serial Reference
  const extension = "1";
  const prefix = "8998866"; // Npiping FMCG GS1 prefix
  const serial = String(Math.floor(100000000 + Math.random() * 900000000));
  const raw17 = `${extension}${prefix}${serial}`;

  // Modulo-10 check digit calculation
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    const digit = parseInt(raw17[i], 10);
    sum += i % 2 === 0 ? digit * 3 : digit * 1;
  }
  const remainder = sum % 10;
  const checkDigit = remainder === 0 ? 0 : 10 - remainder;

  return `(00)${raw17}${checkDigit}`;
}

export function calculateRemainingShelfLifePercent(
  mfgDateStr: string,
  expDateStr: string
): number {
  const mfg = new Date(mfgDateStr).getTime();
  const exp = new Date(expDateStr).getTime();
  const today = new Date().getTime();

  const totalShelfLife = exp - mfg;
  const remainingTime = exp - today;

  if (totalShelfLife <= 0) return 0;
  const percent = Math.round((remainingTime / totalShelfLife) * 100);
  return Math.max(0, Math.min(100, percent));
}

export function recommendPutawayBins(
  sku: MasterSKU,
  availableBins: StorageBin[]
): {
  primaryBin: StorageBin | null;
  alternativeBins: StorageBin[];
} {
  // Filter bins that are EMPTY and NOT in Maintenance
  const candidates = availableBins.filter(
    (b) => b.occupancyStatus === "Empty" && b.currentPallets === 0
  );

  // 1. Temperature Constraint
  const isColdRequired =
    sku.storageTemperature.includes("Chilled") ||
    sku.storageTemperature.includes("Cold");

  const temperatureMatched = candidates.filter((b) => {
    if (isColdRequired) {
      return b.zone === "COLD (Chamber 18-22 C)";
    }
    return b.zone !== "COLD (Chamber 18-22 C)" && b.zone !== "QUARANTINE";
  });

  // 2. Weight limit constraint (Pallet gross weight <= Bin maxWeightKg)
  const weightSafe = temperatureMatched.filter(
    (b) => sku.dimensions.palletGrossWeightKg <= b.maxWeightKg
  );

  // 3. Fast-moving golden zone preference (Aisle A/B, Level 01 or 02)
  const sorted = [...weightSafe].sort((a, b) => {
    const aIsFast = a.zone === "FAST (Golden Zone)" ? 1 : 0;
    const bIsFast = b.zone === "FAST (Golden Zone)" ? 1 : 0;
    if (aIsFast !== bIsFast) return bIsFast - aIsFast;
    // Lower level preferred for fast putaway
    return a.level - b.level;
  });

  return {
    primaryBin: sorted[0] || null,
    alternativeBins: sorted.slice(1, 3),
  };
}

export const INITIAL_INBOUND_SHIPMENTS: InboundShipment[] = [
  {
    id: "inb-001",
    asnNumber: "ASN-INB-20241110-0089",
    plantOrigin: "PT Indofood CBP Sukses Makmur (Pabrik Pasuruan)",
    destinationWarehouseId: "hub-18",
    destinationWarehouseName: "DC Hub Surabaya Rungkut",
    vehicleType: "Truk Wingbox FTL (24 Pallet / 45 m3)",
    licensePlate: "L 9283 UK",
    driverName: "Pak Joko Susilo",
    driverPhone: "081345678912",
    departureTime: "2024-11-10 11:00",
    eta: "2024-11-10 15:30",
    status: "UNLOADING",
    dockBay: "Dock Inbound Bay 02",
    checkerName: "Dimas Anggara",
    unloadingStartTime: "2024-11-10 15:35",
    totalPallets: 24,
    receivedPallets: 16,
    totalCartons: 960,
    receivedCartons: 640,
    items: [
      {
        id: "itm-001",
        skuId: "sku-001",
        skuCode: "SKU-FMCG-001",
        skuName: "Indomie Goreng Spesial 85g",
        batchNumber: "BN-20241108-01",
        mfgDate: "2024-11-08",
        expDate: "2025-11-08",
        rslPercent: 100,
        palletQty: 16,
        cartonQty: 640,
        pcsQty: 25600,
        receivedPallets: 12,
        receivedCartons: 480,
        ssccTags: [
          "(00)189988661000000018",
          "(00)189988661000000025",
          "(00)189988661000000032",
        ],
      },
      {
        id: "itm-002",
        skuId: "sku-002",
        skuCode: "SKU-FMCG-002",
        skuName: "Teh Botol Sosro Kotak 250ml",
        batchNumber: "BN-20241105-03",
        mfgDate: "2024-11-05",
        expDate: "2025-11-05",
        rslPercent: 99,
        palletQty: 8,
        cartonQty: 320,
        pcsQty: 7680,
        receivedPallets: 4,
        receivedCartons: 160,
        ssccTags: ["(00)189988661000000049"],
      },
    ],
  },
  {
    id: "inb-002",
    asnNumber: "ASN-INB-20241110-0091",
    plantOrigin: "PT Ultrajaya Milk Industry (Pabrik Bandung)",
    destinationWarehouseId: "hub-18",
    destinationWarehouseName: "DC Hub Surabaya Rungkut",
    vehicleType: "Truk Wingbox FTL (24 Pallet / 45 m3)",
    licensePlate: "B 9102 KXT",
    driverName: "Pak Dedi Setiadi",
    driverPhone: "081345678913",
    departureTime: "2024-11-09 20:00",
    eta: "2024-11-10 17:00",
    status: "SCHEDULED",
    totalPallets: 24,
    receivedPallets: 0,
    totalCartons: 1536,
    receivedCartons: 0,
    items: [
      {
        id: "itm-003",
        skuId: "sku-003",
        skuCode: "SKU-FMCG-003",
        skuName: "Ultra Milk UHT Cokelat 250ml",
        batchNumber: "BN-20241102-04",
        mfgDate: "2024-11-02",
        expDate: "2025-08-30",
        rslPercent: 97,
        palletQty: 24,
        cartonQty: 1536,
        pcsQty: 36864,
        receivedPallets: 0,
        receivedCartons: 0,
        ssccTags: [],
      },
    ],
  },
  {
    id: "inb-003",
    asnNumber: "ASN-INB-20241110-0082",
    plantOrigin: "PT Unilever Indonesia Tbk (Pabrik Cikarang)",
    destinationWarehouseId: "hub-18",
    destinationWarehouseName: "DC Hub Surabaya Rungkut",
    vehicleType: "Truk Tronton FTL (18 Pallet / 35 m3)",
    licensePlate: "B 9811 UY",
    driverName: "Pak Suhendar",
    driverPhone: "081345678914",
    departureTime: "2024-11-09 14:00",
    eta: "2024-11-10 09:00",
    status: "COMPLETED",
    dockBay: "Dock Inbound Bay 01",
    checkerName: "Dimas Anggara",
    unloadingStartTime: "2024-11-10 09:10",
    unloadingEndTime: "2024-11-10 10:24",
    durationMinutes: 74,
    totalPallets: 18,
    receivedPallets: 18,
    totalCartons: 900,
    receivedCartons: 900,
    items: [
      {
        id: "itm-004",
        skuId: "sku-005",
        skuCode: "SKU-FMCG-005",
        skuName: "Sunlight Pencuci Piring Jeruk Nipis 750ml",
        batchNumber: "BN-20241029-01",
        mfgDate: "2024-10-29",
        expDate: "2026-10-29",
        rslPercent: 99,
        palletQty: 18,
        cartonQty: 900,
        pcsQty: 10800,
        receivedPallets: 18,
        receivedCartons: 900,
        ssccTags: [],
      },
    ],
  },
];
