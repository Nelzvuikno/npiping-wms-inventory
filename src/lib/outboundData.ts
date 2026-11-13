import {
  DeliveryOrder,
  OutboundWave,
  PickTaskItem,
} from "@/types";

export function generateWaveNumber(warehouseCode: string = "SBY"): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const randomSeq = String(Math.floor(1000 + Math.random() * 9000));
  return `WAV-${warehouseCode.toUpperCase()}-${year}${month}${day}-${randomSeq}`;
}

export function calculateSShapeRoute(items: PickTaskItem[]): PickTaskItem[] {
  // 1. Group items by Aisle
  const itemsByAisle: { [aisle: string]: PickTaskItem[] } = {};
  items.forEach((item) => {
    if (!itemsByAisle[item.aisle]) {
      itemsByAisle[item.aisle] = [];
    }
    itemsByAisle[item.aisle].push(item);
  });

  // 2. Sort Aisles in alphabetical order (A, B, C, D, E, F)
  const sortedAisles = Object.keys(itemsByAisle).sort();

  const orderedItems: PickTaskItem[] = [];

  sortedAisles.forEach((aisle) => {
    const aisleItems = itemsByAisle[aisle];
    // Check if aisle is odd or even based on character code
    const isOddAisle = (aisle.charCodeAt(0) - 64) % 2 === 1;

    aisleItems.sort((a, b) => {
      if (a.column !== b.column) {
        // Odd aisle: column ascending (01 -> 24)
        // Even aisle: column descending (24 -> 01)
        return isOddAisle ? a.column - b.column : b.column - a.column;
      }
      if (a.level !== b.level) {
        // Level ascending (1 ground first, then 2, 3)
        return a.level - b.level;
      }
      return a.position.localeCompare(b.position);
    });

    orderedItems.push(...aisleItems);
  });

  // 3. Re-assign step numbers
  return orderedItems.map((item, index) => ({
    ...item,
    stepNumber: index + 1,
  }));
}

export function calculateRouteEstimates(items: PickTaskItem[]) {
  if (items.length === 0) {
    return { estDistanceMeters: 0, estDurationMinutes: 0 };
  }

  // Base warehouse depot distance + ~12 meters per step in S-shape pattern
  const estDistanceMeters = Math.round(45 + items.length * 14.5);
  // Standard picking rate: ~1.2 minutes per bin stop + travel
  const estDurationMinutes = Math.max(6, Math.round(items.length * 1.5));

  return { estDistanceMeters, estDurationMinutes };
}

export const INITIAL_DELIVERY_ORDERS: DeliveryOrder[] = [
  {
    id: "do-001",
    doNumber: "DO-SBY-20261110-0881",
    customerName: "PT Indomarco Prismatama (DC Indomaret Gresik)",
    channel: "Modern Trade",
    destinationCity: "Kab. Gresik, Jawa Timur",
    courier: "Npiping Fleet",
    scheduleTime: "Hari ini, 14:00 WIB",
    status: "READY_TO_PICK",
    items: [
      {
        skuCode: "SKU-FMCG-001",
        skuName: "Indomie Mie Instan Goreng Spesial 85g",
        batchNumber: "BN20261101A",
        expDate: "2027-07-01",
        requestedCartons: 12,
        requestedPcs: 480,
        weightKg: 40.8,
      },
      {
        skuCode: "SKU-FMCG-002",
        skuName: "Teh Botol Sosro Kotak 250ml",
        batchNumber: "BN20261015B",
        expDate: "2027-05-15",
        requestedCartons: 8,
        requestedPcs: 192,
        weightKg: 52.0,
      },
    ],
    totalCartons: 20,
    totalWeightKg: 92.8,
  },
  {
    id: "do-002",
    doNumber: "DO-SBY-20261110-0882",
    customerName: "PT Sumber Alfaria Trijaya Tbk (DC Alfamart Sidoarjo)",
    channel: "Modern Trade",
    destinationCity: "Kab. Sidoarjo, Jawa Timur",
    courier: "Npiping Fleet",
    scheduleTime: "Hari ini, 15:30 WIB",
    status: "READY_TO_PICK",
    items: [
      {
        skuCode: "SKU-FMCG-003",
        skuName: "Ultra Milk Susu UHT Cokelat 200ml",
        batchNumber: "BN20261028C",
        expDate: "2027-08-28",
        requestedCartons: 10,
        requestedPcs: 240,
        weightKg: 53.0,
      },
      {
        skuCode: "SKU-FMCG-004",
        skuName: "Bimoli Minyak Goreng Sawit Pouch 2L",
        batchNumber: "BN20261025B",
        expDate: "2028-04-25",
        requestedCartons: 6,
        requestedPcs: 36,
        weightKg: 69.6,
      },
    ],
    totalCartons: 16,
    totalWeightKg: 122.6,
  },
  {
    id: "do-003",
    doNumber: "DO-SBY-20261110-0883",
    customerName: "Toko Grosir Sumber Berkah (Pasar Wonokromo)",
    channel: "General Trade",
    destinationCity: "Kota Surabaya, Jawa Timur",
    courier: "J&T Cargo",
    scheduleTime: "Hari ini, 16:00 WIB",
    status: "READY_TO_PICK",
    items: [
      {
        skuCode: "SKU-FMCG-005",
        skuName: "Sunlight Pencuci Piring Jeruk Nipis 700ml",
        batchNumber: "BN20261010A",
        expDate: "2028-10-10",
        requestedCartons: 5,
        requestedPcs: 60,
        weightKg: 45.0,
      },
    ],
    totalCartons: 5,
    totalWeightKg: 45.0,
  },
  {
    id: "do-004",
    doNumber: "DO-SBY-20261110-0884",
    customerName: "Hypermart Supermal Pakuwon Indah",
    channel: "Modern Trade",
    destinationCity: "Kota Surabaya Barat, Jawa Timur",
    courier: "Npiping Fleet",
    scheduleTime: "Besok, 09:00 WIB",
    status: "READY_TO_PICK",
    items: [
      {
        skuCode: "SKU-FMCG-006",
        skuName: "Gulaku Gula Pasir Putih Premium 1kg",
        batchNumber: "BN20261005A",
        expDate: "2028-10-05",
        requestedCartons: 8,
        requestedPcs: 160,
        weightKg: 164.0,
      },
    ],
    totalCartons: 8,
    totalWeightKg: 164.0,
  },
];

const SAMPLE_WAVE_ITEMS_1: PickTaskItem[] = [
  {
    id: "pt-101",
    stepNumber: 1,
    binCode: "A-02-01-A",
    aisle: "A",
    column: 2,
    level: 1,
    position: "A",
    skuCode: "SKU-FMCG-001",
    skuName: "Indomie Mie Instan Goreng Spesial 85g",
    batchNumber: "BN20261101A",
    expDate: "2027-07-01",
    targetCartons: 8,
    targetPcs: 320,
    pickedCartons: 8,
    isBinScanned: true,
    isSkuScanned: true,
    status: "PICKED",
  },
  {
    id: "pt-102",
    stepNumber: 2,
    binCode: "A-05-01-B",
    aisle: "A",
    column: 5,
    level: 1,
    position: "B",
    skuCode: "SKU-FMCG-002",
    skuName: "Teh Botol Sosro Kotak 250ml",
    batchNumber: "BN20261015B",
    expDate: "2027-05-15",
    targetCartons: 6,
    targetPcs: 144,
    pickedCartons: 6,
    isBinScanned: true,
    isSkuScanned: true,
    status: "PICKED",
  },
  {
    id: "pt-103",
    stepNumber: 3,
    binCode: "B-08-01-A",
    aisle: "B",
    column: 8,
    level: 1,
    position: "A",
    skuCode: "SKU-FMCG-003",
    skuName: "Ultra Milk Susu UHT Cokelat 200ml",
    batchNumber: "BN20261028C",
    expDate: "2027-08-28",
    targetCartons: 5,
    targetPcs: 120,
    pickedCartons: 5,
    isBinScanned: true,
    isSkuScanned: false,
    status: "IN_PROGRESS",
  },
  {
    id: "pt-104",
    stepNumber: 4,
    binCode: "B-03-01-C",
    aisle: "B",
    column: 3,
    level: 1,
    position: "C",
    skuCode: "SKU-FMCG-004",
    skuName: "Bimoli Minyak Goreng Sawit Pouch 2L",
    batchNumber: "BN20261025B",
    expDate: "2028-04-25",
    targetCartons: 4,
    targetPcs: 24,
    pickedCartons: 0,
    isBinScanned: false,
    isSkuScanned: false,
    status: "PENDING",
  },
];

export const INITIAL_OUTBOUND_WAVES: OutboundWave[] = [
  {
    id: "wav-001",
    waveNumber: "WAV-SBY-20261110-0011",
    warehouseId: "hub-18",
    warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
    assignedPickerId: "usr-005",
    assignedPickerName: "Rian Hidayat (Picker Lantai)",
    status: "PICKING_ACTIVE",
    doNumbers: ["DO-SBY-20261110-0870", "DO-SBY-20261110-0871"],
    totalCartons: 23,
    totalWeightKg: 168.4,
    totalPcs: 608,
    items: SAMPLE_WAVE_ITEMS_1,
    currentStepIndex: 2, // Step 3 in progress
    estDistanceMeters: 105,
    estDurationMinutes: 14,
    startedAt: "2026-11-10 11:20 WIB",
    elapsedSeconds: 8 * 60 + 45, // 8m 45s
  },
  {
    id: "wav-002",
    waveNumber: "WAV-SBY-20261110-0010",
    warehouseId: "hub-18",
    warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
    assignedPickerId: "usr-005",
    assignedPickerName: "Rian Hidayat (Picker Lantai)",
    status: "READY_FOR_QC_PACKING",
    doNumbers: ["DO-SBY-20261110-0865"],
    totalCartons: 18,
    totalWeightKg: 135.0,
    totalPcs: 432,
    items: [],
    currentStepIndex: 4,
    estDistanceMeters: 88,
    estDurationMinutes: 12,
    startedAt: "2026-11-10 10:15 WIB",
    completedAt: "2026-11-10 10:28 WIB",
    handoverStationId: "STATION-QC-01",
  },
  {
    id: "wav-003",
    waveNumber: "WAV-SBY-20261110-0009",
    warehouseId: "hub-18",
    warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
    assignedPickerId: "usr-005",
    assignedPickerName: "Rian Hidayat (Picker Lantai)",
    status: "COMPLETED",
    doNumbers: ["DO-SBY-20261110-0850", "DO-SBY-20261110-0851"],
    totalCartons: 35,
    totalWeightKg: 280.0,
    totalPcs: 890,
    items: [],
    currentStepIndex: 6,
    estDistanceMeters: 140,
    estDurationMinutes: 18,
    startedAt: "2026-11-10 08:30 WIB",
    completedAt: "2026-11-10 08:46 WIB",
    handoverStationId: "STATION-QC-01",
  },
];
