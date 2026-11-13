"use client";

import React, { useState } from "react";
import {
  Warehouse,
  Bell,
  ChevronDown,
  Smartphone,
  Laptop,
  ShieldCheck,
  User,
  Check,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { PROVINCIAL_HUBS_38, RBAC_ROLES } from "@/lib/constants";
import { RoleType } from "@/types";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  const {
    currentUser,
    activeWarehouse,
    switchWarehouse,
    switchRole,
    terminalMode,
    switchTerminalMode,
    logout,
  } = useAuth();

  const [isWarehouseDropdownOpen, setIsWarehouseDropdownOpen] = useState(false);
  const [isRoleDropdownOpen, setIsRoleDropdownOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

  // Check if active user has national scope (SuperAdmin, National SCM, PPIC Planner)
  const isNationalScope =
    currentUser?.role === "SuperAdmin" ||
    currentUser?.role === "National Supply Chain Manager" ||
    currentUser?.role === "PPIC Logistics Planner";

  return (
    <header className="h-16 bg-white border-b border-[#EBE4EA] px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Left: Page Title */}
      <div>
        <h1 className="text-lg font-semibold text-[#1F1A24] leading-tight flex items-center gap-2">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-[#6B6275]">{subtitle}</p>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Terminal Mode Switcher (Web Portal vs Handheld Scanner) */}
        <div className="flex items-center bg-[#FBF5F9] p-1 rounded-lg border border-[#EBE4EA]">
          <button
            onClick={() => switchTerminalMode("web")}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
              terminalMode === "web"
                ? "bg-white text-[#A3115F] shadow-sm"
                : "text-[#6B6275] hover:text-[#1F1A24]"
            }`}
            title="Tampilan Web Portal PPIC"
          >
            <Laptop className="w-3.5 h-3.5" />
            <span>Web Portal</span>
          </button>
          <button
            onClick={() => switchTerminalMode("handheld")}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors ${
              terminalMode === "handheld"
                ? "bg-white text-[#A3115F] shadow-sm"
                : "text-[#6B6275] hover:text-[#1F1A24]"
            }`}
            title="Tampilan Konsol Handheld Scanner Lantai Gudang"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Handheld Scanner</span>
          </button>
        </div>

        {/* Warehouse Switcher (Restricted to assigned warehouse for branch staff) */}
        <div className="relative">
          <button
            onClick={() => isNationalScope && setIsWarehouseDropdownOpen(!isWarehouseDropdownOpen)}
            disabled={!isNationalScope}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              isNationalScope
                ? "bg-white border-[#EBE4EA] text-[#1F1A24] hover:bg-[#FDF2F8]"
                : "bg-gray-50 border-gray-200 text-gray-500 cursor-default"
            }`}
            title={
              isNationalScope
                ? "Pilih Cabang Gudang Provinsi (Akses Nasional)"
                : `Terkunci pada gudang penugasan: ${currentUser?.assignedWarehouseName}`
            }
          >
            <Warehouse className="w-4 h-4 text-[#A3115F]" />
            <span className="max-w-[170px] truncate font-semibold">
              {activeWarehouse.name}
            </span>
            {isNationalScope && <ChevronDown className="w-3.5 h-3.5 text-[#6B6275]" />}
          </button>

          {/* Warehouse Dropdown */}
          {isWarehouseDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsWarehouseDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 w-72 max-h-80 overflow-y-auto bg-white rounded-xl shadow-lg border border-[#EBE4EA] z-40 py-1.5">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-[#6B6275] uppercase tracking-wider border-b border-[#EBE4EA]">
                  Pilih Hub Penugasan / Monitoring (38 Hub)
                </div>
                {PROVINCIAL_HUBS_38.map((hub) => {
                  const isSelected = activeWarehouse.id === hub.id;
                  return (
                    <button
                      key={hub.id}
                      onClick={() => {
                        switchWarehouse(hub.id);
                        setIsWarehouseDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-[#FDF2F8] ${
                        isSelected ? "text-[#A3115F] font-semibold bg-[#FDF2F8]" : "text-[#1F1A24]"
                      }`}
                    >
                      <div className="truncate">
                        <div className="font-medium truncate">{hub.name}</div>
                        <div className="text-[10px] text-[#6B6275]">
                          {hub.province} ({hub.type})
                        </div>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-[#A3115F] shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Quick Role Simulator (Demo Helper for Testing RBAC) */}
        <div className="relative">
          <button
            onClick={() => setIsRoleDropdownOpen(!isRoleDropdownOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#EBE4EA] bg-white text-xs font-medium text-[#1F1A24] hover:bg-[#FDF2F8]"
            title="Simulasikan Peran RBAC Lain"
          >
            <ShieldCheck className="w-4 h-4 text-[#C2187A]" />
            <span className="hidden sm:inline text-[#6B6275]">Peran:</span>
            <span className="font-semibold text-[#A3115F] truncate max-w-[120px]">
              {currentUser?.role || "Pilih"}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B6275]" />
          </button>

          {isRoleDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsRoleDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 w-64 bg-white rounded-xl shadow-lg border border-[#EBE4EA] z-40 py-1.5">
                <div className="px-3 py-1.5 text-[11px] font-semibold text-[#6B6275] uppercase tracking-wider border-b border-[#EBE4EA]">
                  Uji Matriks 8 Peran RBAC Npiping
                </div>
                {RBAC_ROLES.map((r) => {
                  const isCurrent = currentUser?.role === r.role;
                  return (
                    <button
                      key={r.role}
                      onClick={() => {
                        switchRole(r.role);
                        setIsRoleDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-2 text-left text-xs flex items-center justify-between hover:bg-[#FDF2F8] ${
                        isCurrent ? "bg-[#FDF2F8] text-[#A3115F] font-semibold" : "text-[#1F1A24]"
                      }`}
                    >
                      <div>
                        <div className="font-medium">{r.label}</div>
                        <div className="text-[10px] text-[#6B6275]">{r.defaultAccess}</div>
                      </div>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-[#A3115F]" />}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Notification Bell */}
        <button
          className="relative p-2 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-[#FDF2F8] border border-transparent hover:border-[#EBE4EA] transition-colors"
          title="Notifikasi Sistem"
        >
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C2187A]" />
        </button>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
            className="flex items-center gap-2 p-1 pl-2 rounded-lg border border-[#EBE4EA] hover:bg-[#FDF2F8] transition-colors"
          >
            <div className="text-right leading-tight hidden md:block">
              <span className="text-xs font-semibold text-[#1F1A24] block">
                {currentUser?.fullName || "Akun"}
              </span>
              <span className="text-[10px] text-[#6B6275] block">
                {currentUser?.nik || "Guest"}
              </span>
            </div>
            <div className="w-8 h-8 rounded-lg bg-[#C2187A] text-white flex items-center justify-center font-bold text-xs">
              {currentUser?.fullName.charAt(0) || "U"}
            </div>
          </button>

          {isProfileDropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setIsProfileDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 w-60 bg-white rounded-xl shadow-lg border border-[#EBE4EA] z-40 py-2">
                <div className="px-4 py-2 border-b border-[#EBE4EA]">
                  <p className="text-xs font-semibold text-[#1F1A24] truncate">
                    {currentUser?.fullName}
                  </p>
                  <p className="text-[11px] text-[#6B6275] truncate">{currentUser?.email}</p>
                  <div className="mt-1.5 inline-block px-2 py-0.5 rounded text-[10px] font-semibold bg-[#FCE7F3] text-[#A3115F]">
                    {currentUser?.role}
                  </div>
                </div>
                <div className="px-4 py-2 text-[11px] text-[#6B6275] border-b border-[#EBE4EA]">
                  <p>
                    <span className="font-semibold text-[#1F1A24]">Hub:</span>{" "}
                    {currentUser?.assignedWarehouseName}
                  </p>
                  <p>
                    <span className="font-semibold text-[#1F1A24]">Akses:</span>{" "}
                    {currentUser?.accessType}
                  </p>
                </div>
                <div className="p-1">
                  <button
                    onClick={() => {
                      logout();
                      setIsProfileDropdownOpen(false);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs text-[#B91C1C] hover:bg-[#FEE2E2] rounded-lg font-medium transition-colors"
                  >
                    Keluar dari Sistem
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
