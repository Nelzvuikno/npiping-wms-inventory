"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { WebLoginView } from "@/components/auth/WebLoginView";
import { HandheldLoginView } from "@/components/auth/HandheldLoginView";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { UserManagementView } from "@/components/users/UserManagementView";
import { MasterProductView } from "@/components/products/MasterProductView";
import { WarehouseListView } from "@/components/warehouse/WarehouseListView";
import { WarehouseLayout2DView } from "@/components/warehouse/WarehouseLayout2DView";
import { NationalLogisticsMapView } from "@/components/warehouse/NationalLogisticsMapView";
import { InboundStationView } from "@/components/inbound/InboundStationView";
import { EBAPStationView } from "@/components/ebap/EBAPStationView";
import { OutboundWaveView } from "@/components/outbound/OutboundWaveView";
import { PackingStationView } from "@/components/packing/PackingStationView";
import { DispatchStationView } from "@/components/dispatch/DispatchStationView";
import { FloorSLADashboardView } from "@/components/dashboard/FloorSLADashboardView";
import { FEFOControlView } from "@/components/fefo/FEFOControlView";
import { STOAntarpulauView } from "@/components/sto/STOAntarpulauView";
import { StockOpnameView } from "@/components/opname/StockOpnameView";
import { MultiBinStockView } from "@/components/stock/MultiBinStockView";
import {
  ShieldAlert,
  Smartphone,
  LogOut,
  Barcode,
  PackageCheck,
  Building2,
  Clock,
  ArrowRight,
  Warehouse,
  Layers,
  MapPin,
  AlertTriangle,
  Box,
  Truck,
} from "lucide-react";

export default function Home() {
  const {
    currentUser,
    terminalMode,
    switchTerminalMode,
    logout,
    activeWarehouse,
    warehouses,
    bins,
    updateBin,
    addBins,
    inboundShipments,
    updateInboundShipment,
    addInboundShipment,
  } = useAuth();

  const [currentView, setCurrentView] = useState("peta-38-gudang");
  const [selectedLayoutWarehouseId, setSelectedLayoutWarehouseId] = useState("hub-18"); // DC Hub Surabaya Rungkut
  const [handheldActiveModule, setHandheldActiveModule] = useState<
    "menu" | "inbound" | "picking" | "packing" | "dispatch" | "ebap" | "opname"
  >("menu");

  // 1. Unauthenticated state: display either Web Login or Handheld Login
  if (!currentUser) {
    if (terminalMode === "handheld") {
      return <HandheldLoginView />;
    }
    return <WebLoginView />;
  }

  // 2. Authenticated Handheld Scanner Terminal View
  if (terminalMode === "handheld") {
    return (
      <div className="min-h-screen bg-[#1F1A24] flex flex-col items-center justify-center p-3">
        <div className="w-full max-w-[420px] bg-white rounded-3xl shadow-2xl border-4 border-gray-800 overflow-hidden flex flex-col min-h-[640px]">
          {/* Handheld Header */}
          <div className="bg-[#1F1A24] text-white p-4 border-b border-gray-700">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
              <span className="flex items-center gap-1.5 font-bold text-[#F9A8D4]">
                <Smartphone className="w-4 h-4" />
                Terminal Lantai Aktif
              </span>
              <button
                onClick={logout}
                className="text-xs text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                Keluar
              </button>
            </div>

            <div className="flex items-center gap-3 bg-gray-900/90 p-3 rounded-2xl border border-gray-700">
              <div className="w-10 h-10 rounded-xl bg-[#C2187A] text-white flex items-center justify-center font-bold text-sm">
                {currentUser.fullName.charAt(0)}
              </div>
              <div className="overflow-hidden">
                <div className="text-sm font-bold text-white truncate">
                  {currentUser.fullName}
                </div>
                <div className="text-xs text-gray-400 truncate">
                  {currentUser.role} | {currentUser.nik}
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-gray-300 bg-gray-800/80 px-3 py-1.5 rounded-xl border border-gray-700">
              <span className="flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#C2187A]" />
                <span className="truncate max-w-[200px]">{currentUser.assignedWarehouseName}</span>
              </span>
              <span className="font-mono text-emerald-400 font-bold">ONLINE</span>
            </div>
          </div>

          {/* Handheld Station Workspace Body */}
          {handheldActiveModule !== "menu" ? (
            <div className="flex-1 flex flex-col overflow-hidden bg-white">
              {/* Active station topbar */}
              <div className="p-3 bg-gray-100 border-b border-gray-200 flex items-center justify-between text-xs">
                <button
                  onClick={() => setHandheldActiveModule("menu")}
                  className="font-bold text-[#A3115F] hover:underline flex items-center gap-1"
                >
                  &larr; Menu Scanner
                </button>
                <span className="font-semibold text-gray-700 capitalize">
                  {handheldActiveModule} Console
                </span>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                {handheldActiveModule === "inbound" && (
                  <InboundStationView
                    shipments={inboundShipments}
                    onUpdateShipment={updateInboundShipment}
                    onAddShipment={addInboundShipment}
                    onNavigateToEBAP={() => setHandheldActiveModule("ebap")}
                  />
                )}
                {handheldActiveModule === "ebap" && <EBAPStationView />}
                {handheldActiveModule === "picking" && <OutboundWaveView />}
                {handheldActiveModule === "packing" && <PackingStationView />}
                {handheldActiveModule === "dispatch" && <DispatchStationView />}
                {handheldActiveModule === "opname" && <StockOpnameView />}
              </div>
            </div>
          ) : (
            <div className="flex-1 p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                {/* Station Banner */}
                <div className="p-4 rounded-2xl bg-[#FDF2F8] border border-[#FCE7F3] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#A3115F] uppercase tracking-wider">
                      Stasiun Operasional Terkunci
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#DCFCE7] text-[#15803D]">
                      Siap Pindai
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#1F1A24]">
                    {currentUser.role === "Checker Inbound"
                      ? "Dermaga Penerimaan & Blind Receiving"
                      : currentUser.role === "Picker / Packer Outbound"
                      ? "Lorong Picking S-Shape & Packing QC"
                      : currentUser.role === "Koordinator Dispatch"
                      ? "Staging Dermaga & Serah Terima 3PL"
                      : "Konsol Lantai Gudang Terpadu"}
                  </h2>
                  <p className="text-xs text-[#6B6275]">
                    Pilih stasiun kerja operasional lantai di bawah ini atau pindai barcode langsung:
                  </p>
                </div>

                {/* Quick Station Launcher Buttons */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setHandheldActiveModule("inbound")}
                    className="p-3 rounded-xl border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] font-bold text-left text-[#1F1A24] flex flex-col justify-between"
                  >
                    <PackageCheck className="w-5 h-5 text-[#C2187A] mb-1" />
                    <span>Inbound &amp; Putaway</span>
                    <span className="text-[10px] text-[#6B6275] font-normal">SSCC-18 Palet</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHandheldActiveModule("picking")}
                    className="p-3 rounded-xl border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] font-bold text-left text-[#1F1A24] flex flex-col justify-between"
                  >
                    <Box className="w-5 h-5 text-[#C2187A] mb-1" />
                    <span>Wave Picking S-Shape</span>
                    <span className="text-[10px] text-[#6B6275] font-normal">Rute Lorong</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHandheldActiveModule("packing")}
                    className="p-3 rounded-xl border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] font-bold text-left text-[#1F1A24] flex flex-col justify-between"
                  >
                    <Barcode className="w-5 h-5 text-[#C2187A] mb-1" />
                    <span>Packing QC &amp; Timbangan</span>
                    <span className="text-[10px] text-[#6B6275] font-normal">Scan 100% Item</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHandheldActiveModule("dispatch")}
                    className="p-3 rounded-xl border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] font-bold text-left text-[#1F1A24] flex flex-col justify-between"
                  >
                    <Truck className="w-5 h-5 text-[#C2187A] mb-1" />
                    <span>Dispatch &amp; Staging</span>
                    <span className="text-[10px] text-[#6B6275] font-normal">Anti-Salah Muat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHandheldActiveModule("ebap")}
                    className="p-3 rounded-xl border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] font-bold text-left text-[#1F1A24] flex flex-col justify-between"
                  >
                    <ShieldAlert className="w-5 h-5 text-[#B91C1C] mb-1" />
                    <span>e-BAP Karantina</span>
                    <span className="text-[10px] text-[#6B6275] font-normal">Insiden Selisih</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setHandheldActiveModule("opname")}
                    className="p-3 rounded-xl border border-[#EBE4EA] hover:border-[#C2187A] hover:bg-[#FDF2F8] font-bold text-left text-[#1F1A24] flex flex-col justify-between"
                  >
                    <Clock className="w-5 h-5 text-[#B45309] mb-1" />
                    <span>Blind Stock Opname</span>
                    <span className="text-[10px] text-[#6B6275] font-normal">Audit Fisik Bin</span>
                  </button>
                </div>
              </div>

              {/* Switch back to Web Portal button */}
              <div className="pt-4 border-t border-[#EBE4EA]">
                <button
                  onClick={() => switchTerminalMode("web")}
                  className="w-full h-10 rounded-xl bg-gray-100 hover:bg-[#FCE7F3] text-xs font-semibold text-[#1F1A24] hover:text-[#A3115F] flex items-center justify-center gap-2 transition-colors border border-gray-200"
                >
                  <span>Beralih ke Tampilan Web Portal PPIC</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // 3. Authenticated Web Portal View: Role verification check
  const isFloorStaffOnly = currentUser.accessType === "Handheld Scanner";
  if (isFloorStaffOnly) {
    return (
      <div className="min-h-screen bg-[#FBF5F9] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl border border-[#EBE4EA] shadow-card p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#FEE2E2] text-[#B91C1C] mx-auto flex items-center justify-center">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-[#1F1A24]">
              Akses Ditolak (403 Forbidden)
            </h2>
            <p className="text-xs text-[#6B6275] mt-1.5 leading-relaxed">
              Akun <strong>{currentUser.fullName}</strong> dengan peran{" "}
              <strong>{currentUser.role}</strong> hanya memiliki otorisasi untuk stasiun operasional lantai melalui terminal Handheld Scanner.
            </p>
          </div>
          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => switchTerminalMode("handheld")}
              className="w-full h-10 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs transition-colors shadow-sm"
            >
              Buka Terminal Handheld Scanner
            </button>
            <button
              onClick={logout}
              className="w-full h-9 rounded-lg border border-[#EBE4EA] text-xs font-semibold text-[#6B6275] hover:bg-gray-50 transition-colors"
            >
              Ganti Akun Lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Selected warehouse for 2D Layout
  const targetWarehouseForLayout =
    warehouses.find((w) => w.id === selectedLayoutWarehouseId) || warehouses[0];

  const warehouseBins = bins.filter((b) => b.warehouseId === targetWarehouseForLayout.id);

  // 4. Authenticated Web Portal Standard Shell: Sidebar + Header + Content
  return (
    <div className="flex h-screen bg-[#FBF5F9] overflow-hidden">
      {/* Left Sidebar Navigation */}
      <Sidebar currentView={currentView} onNavigate={(view) => setCurrentView(view)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar Header */}
        <Header
          title={
            currentView === "peta-38-gudang"
              ? "Peta Logistik Nasional 38 Hub Provinsi"
              : currentView === "stock-health-doi"
              ? "Stock Health & Sistem Peringatan Dini DOI"
              : currentView === "sto-antarpulau"
              ? "Mutasi Antar-Gudang (STO Antarpulau) & In-Transit Maritim"
              : currentView === "layout-gudang"
              ? "Master Layout Fisik & Bin Rak Gudang"
              : currentView === "master-sku"
              ? "Master Data SKU FMCG & Konfigurasi Multi-UoM"
              : currentView === "stasiun-inbound"
              ? "Stasiun Inbound, Bongkar Truk & Putaway"
              : currentView === "ebap-karantina"
              ? "Konsol e-BAP Selisih/Rusak & Karantina"
              : currentView === "stasiun-outbound"
              ? "Stasiun Outbound: Wave Picking & S-Shape Routing"
              : currentView === "packing-qc"
              ? "Stasiun Packing QC & Cetak Resi Thermal"
              : currentView === "dispatch-staging"
              ? "Stasiun Dispatch, Staging & Cross-Docking"
              : currentView === "user-management"
              ? "Manajemen Pengguna & Otorisasi RBAC"
              : currentView === "submenu-stok"
              ? "Submenu Stok Multi-Bin & Audit Trail"
              : currentView === "kontrol-fefo"
              ? "Kontrol Mutu FEFO & Batch Freeze Kill-Switch"
              : currentView === "dashboard-sla"
              ? "Dashboard SLA Lantai Gudang & Dermaga"
              : currentView === "stock-opname"
              ? "Stock Opname & Rekonsiliasi Blind Count"
              : "Npiping WMS"
          }
          subtitle={
            currentView === "peta-38-gudang"
              ? "Sebaran spasial kepulauan Indonesia, pemantauan DOI harian, dan armada kapal/truk in-transit"
              : currentView === "stock-health-doi"
              ? "Peringatan dini kehabisan stok, mitigasi disparitas buffer kepulauan, dan inisiasi STO rebalancing"
              : currentView === "sto-antarpulau"
              ? "Pergerakan kargo Tol Laut kontainer Pelni/Meratus, armada FTL darat, pelacakan deviasi ETA, dan rekonsiliasi penerimaan"
              : currentView === "layout-gudang"
              ? "Tata letak lorong, denah 2D rak, struktur koordinat Aisle-Column-Level-Bin, dan maintenance lock"
              : currentView === "master-sku"
              ? "Katalog resmi produk, barcode GS1 EAN-13, rasio kemasan 4 level, dan ambang batas RSL (%)"
              : currentView === "stasiun-inbound"
              ? "Manajemen jadwal kedatangan ASN, pembongkaran dermaga, cetak label SSCC-18, dan panduan putaway rak"
              : currentView === "ebap-karantina"
              ? "Pencatatan insiden selisih/cacat fisik, foto bukti watermark, tanda tangan 3 pihak, dan isolasi BIN-QUARANTINE-01"
              : currentView === "stasiun-outbound"
              ? "Konsolidasi Delivery Order, optimasi rute lorong S-Shape, dan serah terima ke Meja Packing QC"
              : currentView === "packing-qc"
              ? "Verifikasi barcode 100%, validasi timbangan digital (+/- 3.0%), dan cetak resi thermal ZPL"
              : currentView === "dispatch-staging"
              ? "Penugasan dermaga muat 01-06, pemindaian anti-salah muat, manifes 2 rangkap, dan tiket gate pass"
              : currentView === "user-management"
              ? "Kelola hak akses 8 peran RBAC, isolasi gudang penugasan, dan kredensial personel"
              : currentView === "stock-opname"
              ? "Penghitungan fisik independen di lantai gudang, formula akurasi IRA, dan otorisasi write-off bertingkat"
              : currentView === "submenu-stok"
              ? "Buku besar saldo persediaan terpadu, alokasi status 5 tingkat, penahanan On-Hold QC, dan riwayat mutasi"
              : "Sistem Logistik FMCG Terpadu 38 Hub Provinsi"
          }
        />

        {/* Dynamic View Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {currentView === "peta-38-gudang" || currentView === "stock-health-doi" ? (
            <NationalLogisticsMapView
              initialTab={currentView === "stock-health-doi" ? "table" : "map"}
              onNavigateToLayout={(whId) => {
                setSelectedLayoutWarehouseId(whId);
                setCurrentView("layout-gudang");
              }}
              onNavigateToStock={(whId) => {
                setCurrentView("submenu-stok");
              }}
              onNavigateToSTO={(stoNumber) => {
                setCurrentView("sto-antarpulau");
              }}
            />
          ) : currentView === "layout-gudang" ? (
            <WarehouseLayout2DView
              warehouseId={targetWarehouseForLayout.id}
              warehouseName={targetWarehouseForLayout.name}
              bins={warehouseBins.length > 0 ? warehouseBins : bins}
              onBackToList={() => setCurrentView("peta-38-gudang")}
              onUpdateBin={updateBin}
              onAddBins={addBins}
            />
          ) : currentView === "master-sku" ? (
            <MasterProductView />
          ) : currentView === "stasiun-inbound" ? (
            <InboundStationView
              shipments={inboundShipments}
              onUpdateShipment={updateInboundShipment}
              onAddShipment={addInboundShipment}
              onNavigateToEBAP={() => setCurrentView("ebap-karantina")}
            />
          ) : currentView === "ebap-karantina" ? (
            <EBAPStationView />
          ) : currentView === "stasiun-outbound" ? (
            <OutboundWaveView />
          ) : currentView === "packing-qc" ? (
            <PackingStationView />
          ) : currentView === "dispatch-staging" ? (
            <DispatchStationView />
          ) : currentView === "dashboard-sla" ? (
            <FloorSLADashboardView
              onNavigateToEBAP={() => setCurrentView("ebap-karantina")}
              onNavigateToInbound={() => setCurrentView("stasiun-inbound")}
              onNavigateToWave={() => setCurrentView("stasiun-outbound")}
            />
          ) : currentView === "user-management" ? (
            <UserManagementView />
          ) : currentView === "kontrol-fefo" ? (
            <FEFOControlView />
          ) : currentView === "sto-antarpulau" ? (
            <STOAntarpulauView
              onNavigateToEBAP={() => setCurrentView("ebap-karantina")}
              onNavigateToInbound={() => setCurrentView("stasiun-inbound")}
            />
          ) : currentView === "stock-opname" ? (
            <StockOpnameView />
          ) : currentView === "submenu-stok" ? (
            <MultiBinStockView />
          ) : (
            <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card p-8 text-center max-w-2xl mx-auto my-12 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FCE7F3] text-[#A3115F] mx-auto flex items-center justify-center font-bold">
                <Warehouse className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#1F1A24]">
                  Modul Siap untuk Eksekusi Main Task Selanjutnya
                </h3>
                <p className="text-xs text-[#6B6275] mt-1">
                  Anda sedang membuka rute <strong>{currentView}</strong>.
                </p>
              </div>
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={() => setCurrentView("peta-38-gudang")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold transition-colors"
                >
                  <Warehouse className="w-4 h-4" />
                  <span>Daftar 38 Gudang</span>
                </button>
                <button
                  onClick={() => setCurrentView("layout-gudang")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#1F1A24] transition-colors"
                >
                  <Layers className="w-4 h-4" />
                  <span>Tata Letak Rak 2D</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
