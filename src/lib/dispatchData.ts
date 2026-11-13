import {
  DispatchDockBay,
  DispatchManifest,
  CrossDockTransfer,
} from "@/types";

export function generateManifestNumber(warehouseCode: string = "SBY"): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const randomSeq = String(Math.floor(1000 + Math.random() * 9000));
  return `MNF-${warehouseCode.toUpperCase()}-${year}${month}${day}-${randomSeq}`;
}

export function generateGatePassNumber(warehouseCode: string = "SBY"): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const randomSeq = String(Math.floor(1000 + Math.random() * 9000));
  return `GP-${warehouseCode.toUpperCase()}-${year}${month}${day}-${randomSeq}`;
}

export function calculateFTLVolumeStatus(usedM3: number, capacityM3: number): {
  percent: number;
  status: "RED_UNDERLOADED" | "GREEN_OPTIMAL" | "YELLOW_FULL";
  label: string;
} {
  if (capacityM3 <= 0) {
    return { percent: 0, status: "RED_UNDERLOADED", label: "Kurang Muat (< 70%)" };
  }
  const percent = Math.min(100, Math.round((usedM3 / capacityM3) * 100));

  if (percent < 70) {
    return { percent, status: "RED_UNDERLOADED", label: "Kurang Muat (< 70%)" };
  } else if (percent <= 95) {
    return { percent, status: "GREEN_OPTIMAL", label: "Optimal Efisien (70% - 95%)" };
  } else {
    return { percent, status: "YELLOW_FULL", label: "Kapasitas Penuh (> 95%)" };
  }
}

export const INITIAL_DOCK_BAYS: DispatchDockBay[] = [
  {
    bayId: "DOCK-OUT-01",
    bayName: "Dock Outbound 01",
    status: "KOSONG",
    loadedKoli: 0,
    targetKoli: 0,
    volumeM3Capacity: 45.0,
    usedVolumeM3: 0,
  },
  {
    bayId: "DOCK-OUT-02",
    bayName: "Dock Outbound 02",
    status: "MEMUAT",
    truckPlate: "L 9840 UQ",
    carrierName: "Npiping Fleet",
    driverName: "Bambang Sudarmono",
    driverPhone: "081234567891",
    destinationRoute: "Rute Koridor Timur (Surabaya - Malang - Pasuruan)",
    loadedKoli: 180,
    targetKoli: 220,
    volumeM3Capacity: 50.0,
    usedVolumeM3: 39.5, // 79%
    activeSessionId: "sess-001",
  },
  {
    bayId: "DOCK-OUT-03",
    bayName: "Dock Outbound 03",
    status: "MEMUAT",
    truckPlate: "B 9122 XYZ",
    carrierName: "J&T Cargo",
    driverName: "Dedi Kusnadi",
    driverPhone: "081398765432",
    destinationRoute: "Rute Jawa Timur Selatan (Surabaya - Jember - Banyuwangi)",
    loadedKoli: 85,
    targetKoli: 120,
    volumeM3Capacity: 32.0,
    usedVolumeM3: 23.0, // 71.8%
    activeSessionId: "sess-002",
  },
  {
    bayId: "DOCK-OUT-04",
    bayName: "Dock Outbound 04",
    status: "SELESAI",
    truckPlate: "L 8812 KT",
    carrierName: "SiCepat Cargo",
    driverName: "Suryanto",
    driverPhone: "081288776655",
    destinationRoute: "Rute Pantura Barat (Surabaya - Gresik - Tuban)",
    loadedKoli: 150,
    targetKoli: 150,
    volumeM3Capacity: 35.0,
    usedVolumeM3: 32.5, // 92.8%
    activeSessionId: "sess-003",
  },
  {
    bayId: "DOCK-OUT-05",
    bayName: "Dock Outbound 05",
    status: "KOSONG",
    loadedKoli: 0,
    targetKoli: 0,
    volumeM3Capacity: 45.0,
    usedVolumeM3: 0,
  },
  {
    bayId: "DOCK-OUT-06",
    bayName: "Dock Outbound 06",
    status: "KOSONG",
    loadedKoli: 0,
    targetKoli: 0,
    volumeM3Capacity: 45.0,
    usedVolumeM3: 0,
  },
];

export const INITIAL_DISPATCH_MANIFESTS: DispatchManifest[] = [
  {
    id: "mnf-001",
    manifestNumber: "MNF-SBY-20261110-0015",
    warehouseId: "hub-18",
    warehouseName: "DC Hub Jawa Timur (Surabaya Rungkut)",
    dockBayId: "DOCK-OUT-04",
    dockBayName: "Dock Outbound 04",
    licensePlate: "L 8812 KT",
    carrierName: "SiCepat Cargo",
    driverName: "Suryanto",
    driverPhone: "081288776655",
    driverIdCard: "3175021907790001",
    destinationRoute: "Rute Pantura Barat (Surabaya - Gresik - Tuban)",
    coordinatorName: "Hendra Wijaya (Koordinator Dispatch)",
    items: [
      {
        doNumber: "DO-SBY-20261110-0881",
        customerName: "PT Indomarco Prismatama (DC Indomaret Gresik)",
        destinationCity: "Kab. Gresik",
        koliCount: 20,
        weightKg: 92.8,
        waybillNumbers: ["NP-EXP-0881-K01", "NP-EXP-0881-K02"],
      },
      {
        doNumber: "DO-SBY-20261110-0882",
        customerName: "PT Sumber Alfaria Trijaya Tbk (DC Alfamart Sidoarjo)",
        destinationCity: "Kab. Sidoarjo",
        koliCount: 16,
        weightKg: 122.6,
        waybillNumbers: ["NP-EXP-0882-K01", "NP-EXP-0882-K02"],
      },
    ],
    totalKoli: 150,
    totalWeightKg: 1140.0,
    totalVolumeM3: 32.5,
    volumeCapacityM3: 35.0,
    status: "MANIFEST_ISSUED",
    coordinatorSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M10 25 Q 30 5, 50 20 T 90 20' fill='none' stroke='%23C2187A' stroke-width='2'/></svg>",
    driverSignature: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='40'><path d='M15 30 Q 40 10, 60 25 T 85 15' fill='none' stroke='%231F1A24' stroke-width='2'/></svg>",
    issuedAt: "2026-11-10 11:30 WIB",
    gatePassNumber: "GP-SBY-20261110-0044",
    gatePassScanned: false,
  },
];

export const INITIAL_CROSSDOCK_TRANSFERS: CrossDockTransfer[] = [
  {
    id: "xdk-001",
    transferNumber: "XDK-20261110-001",
    ssccNumber: "(00)189988661000000018",
    skuCode: "SKU-FMCG-001",
    skuName: "Indomie Mie Instan Goreng Spesial 85g",
    batchNumber: "BN20261101A",
    cartonCount: 50,
    palletCount: 1,
    fromDockInbound: "Dock Inbound Bay 02",
    toDockOutbound: "Dock Outbound 02",
    transitZone: "ZONE-CROSSDOCK",
    status: "IN_TRANSIT",
    forkliftOperatorName: "Agus Pratama",
  },
  {
    id: "xdk-002",
    transferNumber: "XDK-20261110-002",
    ssccNumber: "(00)189988661000000025",
    skuCode: "SKU-FMCG-003",
    skuName: "Ultra Milk Susu UHT Cokelat 200ml",
    batchNumber: "BN20261028C",
    cartonCount: 40,
    palletCount: 1,
    fromDockInbound: "Dock Inbound Bay 02",
    toDockOutbound: "Dock Outbound 03",
    transitZone: "ZONE-CROSSDOCK",
    status: "PENDING_TRANSFER",
    forkliftOperatorName: "Agus Pratama",
  },
];
