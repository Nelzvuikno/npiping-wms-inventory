export type RoleType =
  | "SuperAdmin"
  | "PPIC Logistics Planner"
  | "Quality Control (QC) Specialist"
  | "Supervisor Gudang Cabang"
  | "Checker Inbound"
  | "Picker / Packer Outbound"
  | "Koordinator Dispatch"
  | "National Supply Chain Manager";

export type AccessType = "Web Portal" | "Handheld Scanner" | "Akses Ganda (Web + Scanner)";

export type AccountStatus = "Aktif" | "Nonaktif" | "Terkunci";

export interface WarehouseHub {
  id: string;
  code: string;
  name: string;
  province: string;
  city: string;
  type: "National Hub" | "Regional Hub" | "Spoke Hub";
  isNationalAccess?: boolean;
}

export interface UserAccount {
  id: string;
  nik: string;
  fullName: string;
  username: string;
  email: string;
  phoneNumber: string;
  role: RoleType;
  assignedWarehouseId: string;
  assignedWarehouseName: string;
  accessType: AccessType;
  status: AccountStatus;
  createdAt: string;
  lastLogin?: string;
  failedLoginAttempts: number;
  pin?: string;
}

export interface AuthSession {
  user: UserAccount | null;
  isAuthenticated: boolean;
  activeWarehouseId: string;
  activeWarehouseName: string;
  currentTerminalMode: "web" | "handheld";
}

// Master SKU Data Types for Main Task 02
export type ProductCategory =
  | "Food & Beverage"
  | "Personal Care"
  | "Home Care"
  | "Dry Groceries";

export type StorageCondition =
  | "Ambient (Suhu Ruang 25-30 C)"
  | "Chilled (Suhu Sejuk 18-22 C)"
  | "Cold Storage (2-8 C)";

export interface MultiUoMConversion {
  baseUoM: "Pcs";
  secondaryUoM: "Pack" | "Renceng" | "Botol" | "Pouch";
  pcsPerPack: number;
  tertiaryUoM: "Karton" | "Dus" | "Box";
  packsPerCarton: number;
  pcsPerCarton: number;
  logisticsUoM: "Pallet";
  cartonsPerPallet: number;
  pcsPerPallet: number;
}

export interface DimensionWeight {
  lengthCm: number;
  widthCm: number;
  heightCm: number;
  volumeM3: number;
  grossWeightKg: number;
  netWeightKg: number;
  palletGrossWeightKg: number;
  maxStackLayers: number;
  requiresDryAreaOrPlasticPallet: boolean;
}

export interface ProductVariantItem {
  id: string;
  variantName: string;
  skuCode: string;
  barcodeEAN13: string;
  grossWeightKg: number;
  isActive: boolean;
}

export interface BundlingComponentItem {
  componentSkuId: string;
  componentSkuCode: string;
  componentSkuName: string;
  quantityPcs: number;
}

export interface MasterSKU {
  id: string;
  skuCode: string;
  name: string;
  category: ProductCategory;
  brand: string;
  description?: string;
  barcodeEAN13: string;
  barcodeITF14?: string;
  shelfLifeDays: number;
  minRSLModernTradePercent: number;
  minRSLGeneralTradePercent: number;
  earlyWarningDays: number;
  storageTemperature: StorageCondition;
  uom: MultiUoMConversion;
  dimensions: DimensionWeight;
  status: "Aktif" | "Nonaktif";
  hasStockOrTransaction: boolean;
  productType: "Standard" | "Variant" | "Bundling";
  variants?: ProductVariantItem[];
  bundlingComponents?: BundlingComponentItem[];
  bundlingType?: "Fisik Pabrik (Pre-packed from Plant)" | "Kitting Gudang (Virtual Bundling)";
}

// Master Layout & Bin Storage Types for Main Task 03
export type BinZoneType =
  | "FAST (Golden Zone)"
  | "SLOW (Reserve Zone)"
  | "COLD (Chamber 18-22 C)"
  | "QUARANTINE"
  | "STAGING_IN"
  | "STAGING_OUT"
  | "CROSSDOCK";

export type BinOccupancyStatus =
  | "Empty"
  | "Normal"
  | "Nearly Full"
  | "Full"
  | "Locked Opname"
  | "Maintenance";

export interface StorageBin {
  id: string;
  warehouseId: string;
  binCode: string; // e.g. "A-04-02-B" or "BIN-QUARANTINE-01"
  aisle: string;
  column: number;
  level: number;
  position: "A" | "B" | "C";
  zone: BinZoneType;
  occupancyStatus: BinOccupancyStatus;
  occupancyPercent: number;
  maxWeightKg: number;
  currentWeightKg: number;
  maxPalletCapacity: number;
  currentPallets: number;
  dimensions: {
    lengthCm: number;
    widthCm: number;
    clearHeightCm: number;
  };
  maintenanceReason?: string;
  currentStock?: {
    skuCode: string;
    skuName: string;
    batchNumber: string;
    quantityPcs: number;
    putawayDate: string;
  };
}

export interface InTransitTruck {
  id: string;
  asnNumber: string;
  licensePlate: string;
  plantOrigin: string;
  palletLoad: number;
  eta: string;
  driverName: string;
  driverPhone: string;
}

// Inbound & ASN Types for Main Task 04
export interface InboundASNItem {
  id: string;
  skuId: string;
  skuCode: string;
  skuName: string;
  batchNumber: string;
  mfgDate: string;
  expDate: string;
  rslPercent: number;
  palletQty: number;
  cartonQty: number;
  pcsQty: number;
  receivedPallets: number;
  receivedCartons: number;
  damagedCartons?: number;
  ssccTags: string[];
}

export type InboundStatus =
  | "SCHEDULED"
  | "UNLOADING"
  | "COMPLETED"
  | "DISCREPANCY_EBAP";

export interface InboundShipment {
  id: string;
  asnNumber: string;
  plantOrigin: string;
  destinationWarehouseId: string;
  destinationWarehouseName: string;
  vehicleType: string;
  licensePlate: string;
  driverName: string;
  driverPhone: string;
  departureTime: string;
  eta: string;
  status: InboundStatus;
  dockBay?: string;
  checkerName?: string;
  unloadingStartTime?: string;
  unloadingEndTime?: string;
  durationMinutes?: number;
  items: InboundASNItem[];
  totalPallets: number;
  receivedPallets: number;
  totalCartons: number;
  receivedCartons: number;
}

export interface WarehouseDetail {
  id: string;
  code: string;
  name: string;
  province: string;
  city: string;
  region: "Sumatera" | "Jawa" | "Bali-Nusa Tenggara" | "Kalimantan" | "Sulawesi" | "Maluku-Papua";
  type: "National Hub" | "Regional Hub" | "Spoke Hub";
  address: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  capacityM3: number;
  usedCapacityM3: number;
  palletSlots: number;
  usedPalletSlots: number;
  inboundSlaHours: number;
  picName: string;
  picPhone: string;
  operationalStatus: "Aktif Normal" | "Kapasitas Padat" | "Kritis Penuh" | "Kendala Operasional";
  totalInventoryValue: number;
  totalActiveSkus: number;
  averageDOI: number;
  inTransitTrucks: InTransitTruck[];
}

// Main Task 05: e-BAP Digital Discrepancy & Quarantine Types
export type EBAPIssueCategory =
  | "SHORT_DELIVERY"
  | "OVER_DELIVERY"
  | "DAMAGED_CARTON"
  | "LEAKED_BROKEN"
  | "BROKEN_SEAL";

export type EBAPStatus =
  | "NEED_APPROVAL"
  | "APPROVED"
  | "SETTLED"
  | "REJECTED";

export type EBAPApprovalTier = "TIER_1" | "TIER_2" | "TIER_3";

export interface EBAPLineItem {
  id: string;
  skuCode: string;
  skuName: string;
  category: string;
  batchNumber: string;
  expDate: string;
  issueCategory: EBAPIssueCategory;
  damagedCarton: number;
  damagedPcsExtra: number;
  totalPcs: number;
  hppPerPcs: number;
  subtotalLossIdr: number;
  photos: string[]; // Base64 data URLs or preview links with watermark
  notes: string;
}

export interface DiscrepancyEBAP {
  id: string;
  bapNumber: string; // e.g. "BAP-INB-SBY-20261110-0003"
  asnNumber: string;
  deliveryOrderNumber: string;
  warehouseId: string;
  warehouseName: string;
  plantOrigin: string;
  licensePlate: string;
  carrierName: string;
  driverName: string;
  driverPhone: string;
  driverIdCard: string;
  sealNumber: string;
  checkerName: string;
  checkerNik: string;
  issueDate: string;
  status: EBAPStatus;
  approvalTier: EBAPApprovalTier;
  items: EBAPLineItem[];
  
  // KPI Metrics
  totalVariancePcs: number;
  varianceRatePercent: number;
  totalDamagedPcs: number;
  damageRatePercent: number;
  totalEstimatedClaimIdr: number;

  // Signatures
  checkerSignature: string;
  checkerSignedAt: string;
  driverSignature: string;
  driverSignedAt: string;
  driverRefused: boolean;
  driverRefuseReason?: string;
  driverWitnessPhoto?: string;
  supervisorSignature?: string;
  supervisorSignedAt?: string;
  supervisorName?: string;
  
  // Quarantine routing
  destinationBin: string; // Always "BIN-QUARANTINE-01"
  settledAt?: string;
  rejectionReason?: string;
}

// Main Task 06: Outbound Wave Picking & S-Shape Routing Types
export type OutboundChannel = "Modern Trade" | "General Trade";
export type CourierType = "Npiping Fleet" | "J&T Cargo" | "SiCepat Cargo";
export type DOStatus = "READY_TO_PICK" | "IN_WAVE" | "PICKED" | "PACKED" | "DISPATCHED";
export type WaveStatus = "PLANNING" | "PICKING_ACTIVE" | "READY_FOR_QC_PACKING" | "COMPLETED";

export interface DeliveryOrderItem {
  skuCode: string;
  skuName: string;
  batchNumber: string;
  expDate: string;
  requestedCartons: number;
  requestedPcs: number;
  weightKg: number;
}

export interface DeliveryOrder {
  id: string;
  doNumber: string; // e.g. "DO-SBY-20261110-0881"
  customerName: string;
  channel: OutboundChannel;
  destinationCity: string;
  courier: CourierType;
  scheduleTime: string;
  status: DOStatus;
  items: DeliveryOrderItem[];
  totalCartons: number;
  totalWeightKg: number;
  assignedWaveId?: string;
}

export interface PickTaskItem {
  id: string;
  stepNumber: number;
  binCode: string;
  aisle: string;
  column: number;
  level: number;
  position: string;
  skuCode: string;
  skuName: string;
  batchNumber: string;
  expDate: string;
  targetCartons: number;
  targetPcs: number;
  pickedCartons: number;
  isBinScanned: boolean;
  isSkuScanned: boolean;
  status: "PENDING" | "IN_PROGRESS" | "PICKED" | "SHORT_PICK";
  shortPickReason?: string;
  reportedShortage?: number;
}

export interface OutboundWave {
  id: string;
  waveNumber: string; // e.g. "WAV-SBY-20261110-0012"
  warehouseId: string;
  warehouseName: string;
  assignedPickerId: string;
  assignedPickerName: string;
  status: WaveStatus;
  doNumbers: string[];
  totalCartons: number;
  totalWeightKg: number;
  totalPcs: number;
  items: PickTaskItem[];
  currentStepIndex: number;
  estDistanceMeters: number;
  estDurationMinutes: number;
  startedAt?: string;
  completedAt?: string;
  elapsedSeconds?: number;
  handoverStationId?: string;
}

// Main Task 07: Packing QC & Shipping Label Types
export interface PackingItemVerification {
  skuCode: string;
  skuName: string;
  batchNumber: string;
  expDate: string;
  targetCartons: number;
  verifiedCartons: number;
  unitWeightKg: number;
  status: "WAITING_SCAN" | "IN_PROGRESS" | "VERIFIED_100%";
}

export interface ShippingLabelData {
  id: string;
  waybillNumber: string; // e.g. "NP-EXP-8891204" or "JNT-9921004"
  doNumber: string;
  deliveryNoteNumber: string;
  courier: CourierType;
  senderHubName: string;
  senderAddress: string;
  senderPhone: string;
  recipientName: string;
  recipientAddress: string;
  recipientCity: string;
  recipientPhone: string;
  koliNumber: number;
  totalKoli: number;
  actualWeightKg: number;
  estimatedWeightKg: number;
  isOverridden: boolean;
  overrideSupervisor?: string;
  overrideReason?: string;
  isReprint?: boolean;
  reprintReason?: string;
  printedAt: string;
}

// Main Task 08: Dispatch Staging & Cross-Docking Types
export type DispatchDockBayStatus = "KOSONG" | "MEMUAT" | "SELESAI";

export interface DispatchDockBay {
  bayId: string; // e.g. "DOCK-OUT-01"
  bayName: string; // e.g. "Dock Outbound 01"
  status: DispatchDockBayStatus;
  truckPlate?: string;
  carrierName?: string;
  driverName?: string;
  driverPhone?: string;
  destinationRoute?: string;
  loadedKoli: number;
  targetKoli: number;
  volumeM3Capacity: number;
  usedVolumeM3: number;
  activeSessionId?: string;
}

export interface DispatchManifestItem {
  doNumber: string;
  customerName: string;
  destinationCity: string;
  koliCount: number;
  weightKg: number;
  waybillNumbers: string[];
}

export interface DispatchManifest {
  id: string;
  manifestNumber: string; // e.g. "MNF-SBY-20261110-0015"
  warehouseId: string;
  warehouseName: string;
  dockBayId: string;
  dockBayName: string;
  licensePlate: string;
  carrierName: string;
  driverName: string;
  driverPhone: string;
  driverIdCard: string;
  destinationRoute: string;
  coordinatorName: string;
  items: DispatchManifestItem[];
  totalKoli: number;
  totalWeightKg: number;
  totalVolumeM3: number;
  volumeCapacityM3: number;
  status: "LOADING" | "MANIFEST_ISSUED" | "DISPATCHED";
  coordinatorSignature?: string;
  driverSignature?: string;
  issuedAt?: string;
  dispatchedAt?: string;
  gatePassNumber: string; // e.g. "GP-SBY-20261110-0044"
  gatePassScanned: boolean;
}

export interface CrossDockTransfer {
  id: string;
  transferNumber: string; // e.g. "XDK-20261110-001"
  ssccNumber: string;
  skuCode: string;
  skuName: string;
  batchNumber: string;
  cartonCount: number;
  palletCount: number;
  fromDockInbound: string; // "Dock Inbound Bay 02"
  toDockOutbound: string; // "Dock Outbound 03"
  transitZone: string; // "ZONE-CROSSDOCK"
  status: "PENDING_TRANSFER" | "IN_TRANSIT" | "LOADED";
  forkliftOperatorName: string;
}

// Main Task 10: Centralized FEFO Quality Control & Batch Freeze Types
export type BatchQCStatus = "RELEASED" | "QUARANTINED" | "FROZEN" | "SCRAP";

export type ChannelEligibility =
  | "MODERN_TRADE_ELIGIBLE"
  | "GENERAL_TRADE_ONLY"
  | "CLEARANCE_PROMO"
  | "NEAR_EXPIRY_CRITICAL"
  | "EXPIRED_SCRAP";

export interface BatchStockSpreadItem {
  warehouseId: string;
  warehouseName: string;
  binCode: string;
  palletCount: number;
  cartonCount: number;
  pcsCount: number;
  inboundDate: string;
}

export interface RecallRecipientOutlet {
  invoiceNumber: string;
  shipmentDate: string;
  outletName: string;
  outletAddress: string;
  contactPhone: string;
  deliveredCartons: number;
}

export interface InventoryBatch {
  id: string;
  batchNumber: string; // e.g. "BATCH-202611-04A"
  skuId: string;
  skuCode: string;
  skuName: string;
  category: string;
  packagingVariant: string;
  mfgDate: string; // YYYY-MM-DD
  expDate: string; // YYYY-MM-DD
  shelfLifeDays: number;
  remainingDays: number;
  rslPercent: number;
  channelEligibility: ChannelEligibility;
  qcStatus: BatchQCStatus;
  totalNationalCartons: number;
  totalNationalPallets: number;
  totalNationalPcs: number;
  spread: BatchStockSpreadItem[];
  freezeReason?: string;
  freezeHazardLevel?: "Kritis (Class 1 Recall - Risiko Kesehatan)" | "Mayor (Class 2 Recall - Cacat Mutu)";
  freezeDescription?: string;
  frozenAt?: string;
  frozenBy?: string;
  coaDocumentUrl?: string;
  recallList?: RecallRecipientOutlet[];
}

// Main Task 11: Peta Logistik Nasional 38 Hub & Days of Inventory (DOI) Alert Types
export type DOIHealthStatus = "Kritis Understock" | "Optimal" | "Overstock";

export interface RecommendedDonorWarehouse {
  warehouseId: string;
  warehouseName: string;
  warehouseCode: string;
  city: string;
  region: "Sumatera" | "Jawa" | "Bali-Nusa Tenggara" | "Kalimantan" | "Sulawesi" | "Maluku-Papua";
  availableOverstockCartons: number;
  donorDOI: number;
  distanceKm: number;
}

export interface StockHealthDOIAlertItem {
  id: string;
  warehouseId: string;
  warehouseCode: string;
  warehouseName: string;
  region: "Sumatera" | "Jawa" | "Bali-Nusa Tenggara" | "Kalimantan" | "Sulawesi" | "Maluku-Papua";
  city: string;
  skuId: string;
  skuCode: string;
  skuName: string;
  category: ProductCategory;
  availableStockCartons: number;
  availableStockPcs: number;
  dailyRunRatePcs: number;
  doiDays: number;
  leadTimeDays: number;
  bufferStatus: DOIHealthStatus;
  projectedStockoutDate: string;
  hasInTransitFleet: boolean;
  nearestFleetEta?: string;
  highStockoutAlert: boolean;
  estimatedLostSalesIdr: number;
  recommendedDonor?: RecommendedDonorWarehouse;
}

// Main Task 12: Mutasi Antar-Gudang STO Antarpulau Types
export type STOTransportMode =
  | "Tol Laut Kontainer 20ft (Pelni/Meratus)"
  | "Truk FTL Tronton Darat/Ferry"
  | "Kontainer Reefer 40ft (Chilled)";

export type STOStatus =
  | "DRAFT"
  | "MENUNGGU_APPROVAL"
  | "DALAM_PELAYARAN"
  | "TIBA_DOCK_TUJUAN"
  | "DITERIMA_LENGKAP"
  | "SELISIH_EBAP";

export interface STOLineItem {
  id: string;
  skuId: string;
  skuCode: string;
  skuName: string;
  batchNumber: string;
  expDate: string;
  cartonQty: number;
  pcsQty: number;
  weightGrossKg: number;
  volumeM3: number;
  receivedCartonQty?: number;
}

export interface StockTransferOrder {
  id: string;
  stoNumber: string; // e.g. "STO-2026-XISL-0042"
  originWarehouseId: string;
  originWarehouseCode: string;
  originWarehouseName: string;
  originCity: string;
  destinationWarehouseId: string;
  destinationWarehouseCode: string;
  destinationWarehouseName: string;
  destinationCity: string;
  transportMode: STOTransportMode;
  shippingLine: string; // "PT Pelayaran Nasional Indonesia (Pelni)" | "Meratus Line" | "Samudera Indonesia"
  vesselOrFleetName: string; // e.g. "KM Dobonsolo Voyage 14"
  containerNumber: string; // e.g. "MRTU-542109-8"
  sealNumber: string; // e.g. "SEAL-ID-88392"
  etdDate: string; // Estimated Time of Departure
  etaDate: string; // Estimated Time of Arrival
  actualArrivalDate?: string;
  status: STOStatus;
  items: STOLineItem[];
  totalPallets: number;
  totalCartons: number;
  totalGrossWeightKg: number;
  rebalancingReason: string;
  createdByName: string;
  approvalStatus?: {
    approvedBySCM: boolean;
    approvedAt?: string;
    scmManagerName?: string;
  };
}

// Main Task 13: Rekonsiliasi Blind Stock Opname & Write-Off Types
export type OpnameStatus =
  | "PERSIAPAN"
  | "COUNT_1_AKTIF"
  | "COUNT_2_RECOUNT"
  | "MENUNGGU_APPROVAL_WRITEOFF"
  | "SELESAI";

export type WriteOffTier = "TIER_1_SUPERVISOR" | "TIER_2_SCM_DIRECTOR" | "TIER_3_CFO_FINANCE";

export interface BlindCountItem {
  id: string;
  binCode: string;
  skuId: string;
  skuCode: string;
  skuName: string;
  batchNumber: string;
  systemStockPcs: number; // hidden from blind counter
  systemStockCartons: number;
  count1Pcs?: number;
  count1Cartons?: number;
  count1By?: string;
  count2Pcs?: number;
  count2Cartons?: number;
  count2By?: string;
  finalCountPcs?: number;
  variancePcs: number;
  varianceCartons: number;
  varianceValueIdr: number;
  requiresRecount: boolean; // variance > 0.5% or > Rp 500.000
  rootCauseCategory?: "SELISIH_ADMIN_RECEIVING" | "KERUSAKAN_FISIK" | "SALAH_LETAK_BIN" | "SUSUT_PENGUAPAN" | "PENCURIAN_HILANG";
  rootCauseNote?: string;
}

export interface StockOpnameSession {
  id: string;
  opnameNumber: string; // e.g. "OPN-2026-Q4-01"
  warehouseId: string;
  warehouseName: string;
  zone: string;
  executionDate: string;
  status: OpnameStatus;
  totalAssignedBins: number;
  completedBins: number;
  items: BlindCountItem[];
  totalVarianceValueIdr: number;
  approvalTier: WriteOffTier;
  approvedBy?: string;
  approvalTimestamp?: string;
  writeOffJournalReference?: string;
}

// Main Task 14: Submenu Stok Multi-Bin & Audit Trail Types
export interface BinBatchBalance {
  binCode: string;
  zone: string;
  aisle: string;
  column: number;
  level: number;
  batchNumber: string;
  expDate: string;
  rslPercent: number;
  availablePcs: number;
  availableCartons: number;
  allocatedPcs: number;
  quarantinePcs: number;
  putawayDate: string;
}

export interface MultiBinStockItem {
  id: string;
  skuId: string;
  skuCode: string;
  skuName: string;
  category: ProductCategory;
  barcodeEAN13: string;
  totalStockPcs: number;
  totalStockCartons: number;
  totalAllocatedPcs: number;
  totalQuarantinePcs: number;
  binLocations: BinBatchBalance[];
}

export type AuditEventType =
  | "INBOUND_RECEIVE"
  | "PUTAWAY"
  | "WAVE_PICKING"
  | "PACKING_QC"
  | "DISPATCH_SHIPPED"
  | "BIN_TRANSFER"
  | "BATCH_FREEZE"
  | "BATCH_UNFREEZE"
  | "OPNAME_ADJUSTMENT"
  | "STO_DISPATCH"
  | "STO_RECEIVE"
  | "QUARANTINE_MOVE"
  | "DAMAGE_QUARANTINE";

export interface StockAuditTrailLog {
  id: string;
  timestamp: string;
  eventType: AuditEventType;
  skuCode: string;
  skuName: string;
  batchNumber: string;
  warehouseCode: string;
  sourceBin?: string;
  destinationBin?: string;
  quantityChangePcs: number;
  balanceBeforePcs: number;
  balanceAfterPcs: number;
  referenceNumber: string; // ASN, DO, Wave, STO, or Opname ID
  operatorName: string;
  operatorRole: string;
  notes?: string;
}
