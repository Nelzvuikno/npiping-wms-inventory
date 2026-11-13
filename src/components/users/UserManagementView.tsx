"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  Plus,
  Filter,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Users,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Unlock,
  KeyRound,
} from "lucide-react";
import { UserAccount, RoleType, AccountStatus } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { PROVINCIAL_HUBS_38, RBAC_ROLES } from "@/lib/constants";
import { AddUserModal } from "./AddUserModal";
import { UserDetailDrawer } from "./UserDetailDrawer";

export function UserManagementView() {
  const { users, updateUser, resetCredentials } = useAuth();

  // Toolbar Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedWarehouseFilter, setSelectedWarehouseFilter] = useState("all");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState("all");
  const [selectedStatusFilter, setSelectedStatusFilter] = useState("all");

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals & Drawers State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedUserForDetail, setSelectedUserForDetail] = useState<UserAccount | null>(null);
  const [activeActionMenuId, setActiveActionMenuId] = useState<string | null>(null);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      // Search text filter
      const matchesSearch =
        searchQuery.trim() === "" ||
        u.nik.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase());

      // Warehouse filter
      const matchesWarehouse =
        selectedWarehouseFilter === "all" ||
        u.assignedWarehouseId === selectedWarehouseFilter;

      // Role filter
      const matchesRole =
        selectedRoleFilter === "all" || u.role === selectedRoleFilter;

      // Status filter
      const matchesStatus =
        selectedStatusFilter === "all" || u.status === selectedStatusFilter;

      return matchesSearch && matchesWarehouse && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, selectedWarehouseFilter, selectedRoleFilter, selectedStatusFilter]);

  // Pagination slices
  const totalItems = filteredUsers.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedWarehouseFilter("all");
    setSelectedRoleFilter("all");
    setSelectedStatusFilter("all");
    setCurrentPage(1);
  };

  const getRoleBadge = (role: RoleType) => {
    const meta = RBAC_ROLES.find((r) => r.role === role);
    return (
      <span
        className="px-2.5 py-0.5 rounded-md text-[11px] font-semibold inline-block truncate max-w-[150px]"
        style={{
          color: meta?.badgeColor || "#4B5563",
          backgroundColor: meta?.badgeBg || "#F3F4F6",
        }}
      >
        {role}
      </span>
    );
  };

  const getStatusBadge = (status: AccountStatus) => {
    if (status === "Aktif") {
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#DCFCE7] text-[#15803D]">
          Aktif
        </span>
      );
    }
    if (status === "Terkunci") {
      return (
        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF3C7] text-[#B45309]">
          Terkunci
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gray-100 text-gray-500">
        Nonaktif
      </span>
    );
  };

  return (
    <div className="space-y-5">
      {/* Overview Stat Cards (PeopleOS Magenta Layout Grid) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Total Akun Personel</div>
            <div className="text-2xl font-bold text-[#1F1A24] tabular-nums mt-1">
              {users.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Akun Aktif</div>
            <div className="text-2xl font-bold text-[#15803D] tabular-nums mt-1">
              {users.filter((u) => u.status === "Aktif").length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#15803D] flex items-center justify-center font-bold">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Akun Terkunci (Gagal Login)</div>
            <div className="text-2xl font-bold text-[#B45309] tabular-nums mt-1">
              {users.filter((u) => u.status === "Terkunci").length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#B45309] flex items-center justify-center font-bold">
            <Lock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#EBE4EA] shadow-card flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#6B6275]">Operator Handheld Scanner</div>
            <div className="text-2xl font-bold text-[#C2187A] tabular-nums mt-1">
              {users.filter((u) => u.accessType !== "Web Portal").length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center font-bold">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white rounded-2xl border border-[#EBE4EA] shadow-card overflow-hidden">
        {/* Card Toolbar */}
        <div className="p-4 border-b border-[#EBE4EA] flex flex-wrap gap-3 items-center justify-between">
          {/* Left: Search & Filter Inputs */}
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[280px]">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Cari NIK, Nama, Username, Email..."
                className="w-full h-9 pl-9 pr-3 text-xs rounded-lg border border-[#EBE4EA] bg-[#FBF5F9] text-[#1F1A24] focus:bg-white focus:outline-none focus:border-[#C2187A] transition-all"
              />
              <Search className="w-3.5 h-3.5 text-[#6B6275] absolute left-3 top-3 pointer-events-none" />
            </div>

            {/* Warehouse Filter */}
            <select
              value={selectedWarehouseFilter}
              onChange={(e) => {
                setSelectedWarehouseFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
            >
              <option value="all">Semua Gudang (38 Hub)</option>
              {PROVINCIAL_HUBS_38.map((hub) => (
                <option key={hub.id} value={hub.id}>
                  {hub.name}
                </option>
              ))}
            </select>

            {/* Role Filter */}
            <select
              value={selectedRoleFilter}
              onChange={(e) => {
                setSelectedRoleFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
            >
              <option value="all">Semua Peran RBAC</option>
              {RBAC_ROLES.map((r) => (
                <option key={r.role} value={r.role}>
                  {r.label}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={selectedStatusFilter}
              onChange={(e) => {
                setSelectedStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="h-9 px-2.5 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
            >
              <option value="all">Semua Status</option>
              <option value="Aktif">Aktif</option>
              <option value="Terkunci">Terkunci</option>
              <option value="Nonaktif">Nonaktif</option>
            </select>

            {/* Reset Filters button if any applied */}
            {(searchQuery ||
              selectedWarehouseFilter !== "all" ||
              selectedRoleFilter !== "all" ||
              selectedStatusFilter !== "all") && (
              <button
                onClick={handleResetFilters}
                className="h-9 px-2.5 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#6B6275] flex items-center gap-1.5 transition-colors"
                title="Reset seluruh filter"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Right: Add User Button */}
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="h-9 px-4 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>+ Tambah Akun Baru</span>
          </button>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="h-11 bg-[#FBF5F9] border-b border-[#EBE4EA] text-[11px] font-semibold text-[#6B6275] uppercase tracking-wider select-none">
                <th className="px-4 py-2">NIK / ID Personel</th>
                <th className="px-4 py-2">Nama Lengkap & Kontak</th>
                <th className="px-4 py-2">Username</th>
                <th className="px-4 py-2">Peran RBAC</th>
                <th className="px-4 py-2">Gudang Penugasan</th>
                <th className="px-4 py-2">Tipe Akses</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4EA] text-xs">
              {paginatedUsers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center">
                    <div className="max-w-xs mx-auto space-y-2">
                      <div className="w-10 h-10 rounded-full bg-[#FCE7F3] text-[#A3115F] mx-auto flex items-center justify-center font-bold">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="text-sm font-semibold text-[#1F1A24]">
                        Tidak ada akun personel yang cocok
                      </div>
                      <p className="text-xs text-[#6B6275]">
                        Coba periksa kata kunci pencarian atau sesuaikan opsi filter gudang dan status.
                      </p>
                      <button
                        onClick={handleResetFilters}
                        className="mt-2 px-3 py-1.5 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#A3115F]"
                      >
                        Reset Filter
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedUsers.map((u) => (
                  <tr
                    key={u.id}
                    className="h-14 hover:bg-[#FDF2F8]/60 transition-colors cursor-pointer group"
                    onClick={() => setSelectedUserForDetail(u)}
                  >
                    {/* NIK */}
                    <td className="px-4 py-2.5 font-bold text-[#1F1A24] font-mono tabular-nums">
                      {u.nik}
                    </td>

                    {/* Full Name & Contact */}
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-[#1F1A24] group-hover:text-[#A3115F] transition-colors">
                        {u.fullName}
                      </div>
                      <div className="text-[11px] text-[#6B6275] truncate max-w-[180px]">
                        {u.email || u.phoneNumber}
                      </div>
                    </td>

                    {/* Username */}
                    <td className="px-4 py-2.5 font-mono text-[#6B6275]">
                      {u.username}
                    </td>

                    {/* Role RBAC */}
                    <td className="px-4 py-2.5">
                      {getRoleBadge(u.role)}
                    </td>

                    {/* Warehouse */}
                    <td className="px-4 py-2.5 text-[#1F1A24]">
                      <div className="truncate max-w-[160px] font-medium" title={u.assignedWarehouseName}>
                        {u.assignedWarehouseName}
                      </div>
                    </td>

                    {/* Access Type */}
                    <td className="px-4 py-2.5 text-[#6B6275]">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                        {u.accessType}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-4 py-2.5">
                      {getStatusBadge(u.status)}
                    </td>

                    {/* Actions Menu */}
                    <td
                      className="px-4 py-2.5 text-right relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        onClick={() =>
                          setActiveActionMenuId(activeActionMenuId === u.id ? null : u.id)
                        }
                        className="p-1 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-gray-100 transition-colors"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>

                      {/* Dropdown Menu */}
                      {activeActionMenuId === u.id && (
                        <>
                          <div
                            className="fixed inset-0 z-30"
                            onClick={() => setActiveActionMenuId(null)}
                          />
                          <div className="absolute right-4 mt-1 w-48 bg-white rounded-xl shadow-lg border border-[#EBE4EA] z-40 py-1.5 text-left text-xs">
                            <button
                              onClick={() => {
                                setSelectedUserForDetail(u);
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-left hover:bg-[#FDF2F8] text-[#1F1A24] font-medium"
                            >
                              Lihat Detail Akun
                            </button>
                            <button
                              onClick={() => {
                                const newPin = String(Math.floor(100000 + Math.random() * 900000));
                                const newPass = `Pass#${Math.floor(1000 + Math.random() * 9000)}`;
                                updateUser(u.id, { pin: newPin });
                                alert(
                                  `Kredensial baru untuk ${u.fullName}:\nPassword: ${newPass}\nPIN Handheld: ${newPin}`
                                );
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-left hover:bg-[#FDF2F8] text-[#1F1A24] font-medium"
                            >
                              Reset Kredensial
                            </button>
                            <button
                              onClick={() => {
                                const newStatus = u.status === "Terkunci" ? "Aktif" : "Terkunci";
                                updateUser(u.id, {
                                  status: newStatus,
                                  failedLoginAttempts: newStatus === "Aktif" ? 0 : u.failedLoginAttempts,
                                });
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-left hover:bg-[#FDF2F8] text-[#B45309] font-medium"
                            >
                              {u.status === "Terkunci" ? "Buka Kunci Akun" : "Kunci Akun"}
                            </button>
                            <button
                              onClick={() => {
                                const newStatus = u.status === "Nonaktif" ? "Aktif" : "Nonaktif";
                                updateUser(u.id, { status: newStatus });
                                setActiveActionMenuId(null);
                              }}
                              className="w-full px-3 py-1.5 text-left hover:bg-[#FEE2E2] text-[#B91C1C] font-medium"
                            >
                              {u.status === "Nonaktif" ? "Aktifkan Akun" : "Nonaktifkan Akun"}
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table Pagination Footer */}
        <div className="p-4 border-t border-[#EBE4EA] bg-white flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B6275]">
          <div className="flex items-center gap-2">
            <span>Menampilkan</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="h-8 px-2 rounded-md border border-[#EBE4EA] bg-white text-[#1F1A24] font-medium"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span>dari <strong className="text-[#1F1A24] tabular-nums">{totalItems}</strong> akun personel</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`p-1.5 rounded-lg border flex items-center gap-1 transition-colors ${
                currentPage === 1
                  ? "border-gray-200 text-gray-300 cursor-not-allowed"
                  : "border-[#EBE4EA] text-[#1F1A24] hover:bg-[#FDF2F8]"
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>

            <span className="px-3 py-1 font-semibold text-[#1F1A24] tabular-nums">
              Halaman {currentPage} dari {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`p-1.5 rounded-lg border flex items-center gap-1 transition-colors ${
                currentPage === totalPages
                  ? "border-gray-200 text-gray-300 cursor-not-allowed"
                  : "border-[#EBE4EA] text-[#1F1A24] hover:bg-[#FDF2F8]"
              }`}
            >
              <span className="hidden sm:inline">Selanjutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add User Modal */}
      <AddUserModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      {/* User Detail Slide-over Drawer */}
      <UserDetailDrawer
        user={selectedUserForDetail}
        onClose={() => setSelectedUserForDetail(null)}
      />
    </div>
  );
}
