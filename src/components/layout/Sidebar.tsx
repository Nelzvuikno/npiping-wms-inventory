"use client";

import React from "react";
import {
  MapPin,
  Layers,
  ShieldAlert,
  Truck,
  Box,
  ClipboardCheck,
  PackageCheck,
  Send,
  Activity,
  Users,
  Radio,
  FileSpreadsheet,
  AlertOctagon,
  LogOut,
  Warehouse,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { RoleType } from "@/types";

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  section: "PPIC MAKRO" | "PPIC MIKRO & MUTU" | "OPERASIONAL LANTAI" | "KONFIGURASI";
  allowedRoles: RoleType[];
}

const NAV_ITEMS: NavItem[] = [
  // PPIC MAKRO
  {
    id: "peta-38-gudang",
    label: "Peta 38 Hub Provinsi",
    icon: MapPin,
    section: "PPIC MAKRO",
    allowedRoles: ["SuperAdmin", "National Supply Chain Manager", "PPIC Logistics Planner"],
  },
  {
    id: "sto-antarpulau",
    label: "Mutasi STO Antarpulau",
    icon: Truck,
    section: "PPIC MAKRO",
    allowedRoles: ["SuperAdmin", "National Supply Chain Manager", "PPIC Logistics Planner"],
  },
  {
    id: "stock-health-doi",
    label: "Stock Health & DOI Alert",
    icon: Activity,
    section: "PPIC MAKRO",
    allowedRoles: ["SuperAdmin", "National Supply Chain Manager", "PPIC Logistics Planner"],
  },

  // PPIC MIKRO & MUTU
  {
    id: "master-sku",
    label: "Master Data SKU FMCG",
    icon: Box,
    section: "PPIC MIKRO & MUTU",
    allowedRoles: ["SuperAdmin", "PPIC Logistics Planner", "National Supply Chain Manager", "Supervisor Gudang Cabang"],
  },
  {
    id: "submenu-stok",
    label: "Submenu Stok Multi-Bin",
    icon: Layers,
    section: "PPIC MIKRO & MUTU",
    allowedRoles: ["SuperAdmin", "PPIC Logistics Planner", "Quality Control (QC) Specialist", "Supervisor Gudang Cabang"],
  },
  {
    id: "kontrol-fefo",
    label: "Kontrol FEFO & Kill-Switch",
    icon: AlertOctagon,
    section: "PPIC MIKRO & MUTU",
    allowedRoles: ["SuperAdmin", "Quality Control (QC) Specialist"],
  },
  {
    id: "stock-opname",
    label: "Stock Opname & Rekonsiliasi",
    icon: FileSpreadsheet,
    section: "PPIC MIKRO & MUTU",
    allowedRoles: ["SuperAdmin", "Supervisor Gudang Cabang"],
  },

  // OPERASIONAL LANTAI
  {
    id: "dashboard-sla",
    label: "Dashboard SLA Dermaga",
    icon: Activity,
    section: "OPERASIONAL LANTAI",
    allowedRoles: ["SuperAdmin", "National Supply Chain Manager", "Supervisor Gudang Cabang"],
  },
  {
    id: "stasiun-inbound",
    label: "Stasiun Inbound & Putaway",
    icon: PackageCheck,
    section: "OPERASIONAL LANTAI",
    allowedRoles: ["SuperAdmin", "Supervisor Gudang Cabang", "Checker Inbound"],
  },
  {
    id: "ebap-karantina",
    label: "e-BAP Selisih & Karantina",
    icon: ShieldAlert,
    section: "OPERASIONAL LANTAI",
    allowedRoles: ["SuperAdmin", "Quality Control (QC) Specialist", "Supervisor Gudang Cabang", "Checker Inbound"],
  },
  {
    id: "stasiun-outbound",
    label: "Stasiun Wave Picking",
    icon: ClipboardCheck,
    section: "OPERASIONAL LANTAI",
    allowedRoles: ["SuperAdmin", "Supervisor Gudang Cabang", "Picker / Packer Outbound"],
  },
  {
    id: "packing-qc",
    label: "Stasiun Packing & QC",
    icon: Box,
    section: "OPERASIONAL LANTAI",
    allowedRoles: ["SuperAdmin", "Supervisor Gudang Cabang", "Picker / Packer Outbound"],
  },
  {
    id: "dispatch-staging",
    label: "Dispatch & Cross-Docking",
    icon: Send,
    section: "OPERASIONAL LANTAI",
    allowedRoles: ["SuperAdmin", "Supervisor Gudang Cabang", "Koordinator Dispatch"],
  },

  // KONFIGURASI
  {
    id: "user-management",
    label: "Manajemen Pengguna & RBAC",
    icon: Users,
    section: "KONFIGURASI",
    allowedRoles: ["SuperAdmin"],
  },
  {
    id: "layout-gudang",
    label: "Layout Master Bin 38 Hub",
    icon: Warehouse,
    section: "KONFIGURASI",
    allowedRoles: ["SuperAdmin", "Supervisor Gudang Cabang"],
  },
  {
    id: "terminal-devices",
    label: "Terminal & Handheld Scanner",
    icon: Radio,
    section: "KONFIGURASI",
    allowedRoles: ["SuperAdmin"],
  },
];

interface SidebarProps {
  currentView: string;
  onNavigate: (viewId: string) => void;
}

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  const { currentUser, logout } = useAuth();
  const currentRole = currentUser?.role || "SuperAdmin";

  const allowedNavItems = NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(currentRole)
  );

  const sections: ("PPIC MAKRO" | "PPIC MIKRO & MUTU" | "OPERASIONAL LANTAI" | "KONFIGURASI")[] = [
    "PPIC MAKRO",
    "PPIC MIKRO & MUTU",
    "OPERASIONAL LANTAI",
    "KONFIGURASI",
  ];

  return (
    <aside
      className="w-64 bg-white border-r border-[#EBE4EA] flex flex-col h-screen select-none shrink-0"
      aria-label="Sidebar Navigasi Npiping WMS"
    >
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-[#EBE4EA] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#C2187A] flex items-center justify-center text-white font-bold text-sm shadow-sm">
            NP
          </div>
          <div className="leading-tight">
            <span className="font-semibold text-[15px] text-[#1F1A24] tracking-tight block">
              Npiping WMS
            </span>
            <span className="text-[11px] text-[#6B6275] block font-medium">
              FMCG 38 Hub Distribution
            </span>
          </div>
        </div>
      </div>

      {/* Nav Items List */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {sections.map((sec) => {
          const itemsInSection = allowedNavItems.filter((i) => i.section === sec);
          if (itemsInSection.length === 0) return null;

          return (
            <div key={sec}>
              <div className="px-3 pb-2 text-[11px] font-semibold text-[#6B6275] tracking-wider uppercase">
                {sec}
              </div>
              <div className="space-y-1">
                {itemsInSection.map((item) => {
                  const Icon = item.icon;
                  const isActive = currentView === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => onNavigate(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-[13.5px] font-medium rounded-lg transition-colors text-left ${
                        isActive
                          ? "bg-[#FDF2F8] text-[#A3115F] font-semibold"
                          : "text-[#6B6275] hover:bg-[#FDF2F8] hover:text-[#A3115F]"
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? "text-[#A3115F]" : "text-[#6B6275]"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* User Footer Profile */}
      <div className="p-3 border-t border-[#EBE4EA] bg-[#FBF5F9]">
        <div className="flex items-center justify-between p-2 rounded-lg bg-white border border-[#EBE4EA]">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold text-xs shrink-0">
              {currentUser?.fullName.charAt(0) || "U"}
            </div>
            <div className="overflow-hidden leading-tight">
              <p className="text-xs font-semibold text-[#1F1A24] truncate">
                {currentUser?.fullName || "Tamu"}
              </p>
              <p className="text-[11px] text-[#6B6275] truncate">
                {currentUser?.role || "Belum Login"}
              </p>
            </div>
          </div>
          <button
            onClick={logout}
            title="Keluar"
            className="p-1.5 text-[#6B6275] hover:text-[#B91C1C] hover:bg-[#FEE2E2] rounded transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
