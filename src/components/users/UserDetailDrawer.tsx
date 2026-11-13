"use client";

import React, { useState } from "react";
import {
  X,
  User,
  Shield,
  KeyRound,
  CheckCircle,
  AlertCircle,
  Copy,
  Lock,
  Unlock,
  PowerOff,
  Building2,
  Calendar,
  Smartphone,
  Mail,
  Phone,
} from "lucide-react";
import { UserAccount } from "@/types";
import { useAuth } from "@/context/AuthContext";

interface UserDetailDrawerProps {
  user: UserAccount | null;
  onClose: () => void;
}

export function UserDetailDrawer({ user, onClose }: UserDetailDrawerProps) {
  const { updateUser, resetCredentials } = useAuth();
  const [resetResult, setResetResult] = useState<{
    tempPassword?: string;
    tempPin?: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!user) return null;

  const handleReset = () => {
    if (confirm(`Konfirmasi reset kredensial untuk akun ${user.fullName} (${user.nik})? Akses lama akan otomatis dibatalkan.`)) {
      const res = resetCredentials(user.id);
      setResetResult(res);
    }
  };

  const handleToggleLock = () => {
    const newStatus = user.status === "Terkunci" ? "Aktif" : "Terkunci";
    updateUser(user.id, {
      status: newStatus,
      failedLoginAttempts: newStatus === "Aktif" ? 0 : user.failedLoginAttempts,
    });
  };

  const handleToggleActive = () => {
    const newStatus = user.status === "Nonaktif" ? "Aktif" : "Nonaktif";
    updateUser(user.id, { status: newStatus });
  };

  const handleCopy = () => {
    if (!resetResult) return;
    const text = `RESET KREDENSIAL WMS NPIPING:
Akun: ${user.fullName} (${user.nik})
Kata Sandi Sementara: ${resetResult.tempPassword || "-"}
PIN Handheld Baru: ${resetResult.tempPin || "-"}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/40 backdrop-blur-xs flex justify-end">
      {/* Backdrop */}
      <div className="flex-1" onClick={onClose} />

      {/* Slide-over Drawer Box */}
      <div className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#EBE4EA] flex flex-col z-10 animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-5 border-b border-[#EBE4EA] flex items-center justify-between bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold text-sm">
              {user.fullName.charAt(0)}
            </div>
            <div>
              <h2 className="text-sm font-bold text-[#1F1A24]">{user.fullName}</h2>
              <p className="text-xs text-[#6B6275]">{user.nik}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Status Alert if Locked or Inactive */}
          {user.status === "Terkunci" && (
            <div className="p-3 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-[#B45309] text-xs flex items-start gap-2 font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                Akun terkunci karena {user.failedLoginAttempts} kali percobaan login gagal. Anda dapat membuka kunci dengan menekan tombol di bawah.
              </div>
            </div>
          )}

          {user.status === "Nonaktif" && (
            <div className="p-3 rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] text-[#B91C1C] text-xs flex items-start gap-2 font-medium">
              <PowerOff className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                Akun berstatus nonaktif. Personel tidak dapat mengakses portal maupun terminal handheld.
              </div>
            </div>
          )}

          {/* Reset Result Notification Modal */}
          {resetResult && (
            <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#15803D]">
                <CheckCircle className="w-4 h-4 text-[#15803D]" />
                <span>Kredensial Baru Berhasil Diterbitkan</span>
              </div>
              <div className="text-xs text-[#166534] space-y-1">
                <div className="flex justify-between">
                  <span>Kata Sandi Baru:</span>
                  <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">
                    {resetResult.tempPassword}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>PIN Handheld Baru:</span>
                  <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-emerald-200 tabular-nums">
                    {resetResult.tempPin}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full h-8 rounded-lg bg-[#15803D] text-white hover:bg-[#166534] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                {copied ? <CheckCircle className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Berhasil Disalin" : "Salin Kredensial Baru"}</span>
              </button>
            </div>
          )}

          {/* Account Profile Card */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#6B6275] uppercase tracking-wider">
              Informasi Akun Personel
            </h3>
            <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-3 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Username:</span>
                <span className="font-bold text-[#A3115F]">{user.username}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Peran Otorisasi (RBAC):</span>
                <span className="font-semibold text-[#1F1A24]">{user.role}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Status Akun:</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                    user.status === "Aktif"
                      ? "bg-[#DCFCE7] text-[#15803D]"
                      : user.status === "Terkunci"
                      ? "bg-[#FEF3C7] text-[#B45309]"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {user.status}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">Tipe Akses:</span>
                <span className="font-medium text-[#1F1A24]">{user.accessType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#6B6275]">PIN Handheld Terdaftar:</span>
                <span className="font-mono text-[#1F1A24]">● ● ● ● ● ●</span>
              </div>
            </div>
          </div>

          {/* Warehouse Assignment */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#6B6275] uppercase tracking-wider">
              Gudang Penugasan Fisik
            </h3>
            <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] flex items-start gap-3">
              <Building2 className="w-5 h-5 text-[#C2187A] shrink-0 mt-0.5" />
              <div className="text-xs">
                <div className="font-bold text-[#1F1A24]">{user.assignedWarehouseName}</div>
                <div className="text-[#6B6275] mt-0.5">
                  ID Hub: {user.assignedWarehouseId}
                </div>
              </div>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#6B6275] uppercase tracking-wider">
              Kontak Personel
            </h3>
            <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-2.5 text-xs">
              <div className="flex items-center gap-2.5 text-[#1F1A24]">
                <Mail className="w-4 h-4 text-[#6B6275] shrink-0" />
                <span className="truncate">{user.email || "Tidak ada email (Operator Lantai)"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#1F1A24]">
                <Phone className="w-4 h-4 text-[#6B6275] shrink-0" />
                <span className="tabular-nums">{user.phoneNumber}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#6B6275] pt-1 border-t border-[#EBE4EA]">
                <Calendar className="w-4 h-4 shrink-0" />
                <span>Terdaftar sejak: {user.createdAt}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls Footer */}
        <div className="p-5 border-t border-[#EBE4EA] bg-white space-y-2">
          {/* Reset Credential Button */}
          <button
            type="button"
            onClick={handleReset}
            className="w-full h-10 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <KeyRound className="w-4 h-4" />
            <span>Reset Kredensial (Kata Sandi & PIN)</span>
          </button>

          {/* Lock/Unlock Button */}
          <button
            type="button"
            onClick={handleToggleLock}
            className={`w-full h-10 rounded-lg border font-semibold text-xs flex items-center justify-center gap-2 transition-colors ${
              user.status === "Terkunci"
                ? "bg-[#FEF3C7] border-[#FDE68A] text-[#B45309] hover:bg-[#FDE68A]"
                : "border-[#EBE4EA] text-[#6B6275] hover:bg-gray-50"
            }`}
          >
            {user.status === "Terkunci" ? (
              <>
                <Unlock className="w-4 h-4" />
                <span>Buka Kunci Akun</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Kunci Akun Sementara</span>
              </>
            )}
          </button>

          {/* Deactivate/Activate Button */}
          <button
            type="button"
            onClick={handleToggleActive}
            className={`w-full h-9 rounded-lg font-semibold text-xs transition-colors flex items-center justify-center gap-2 ${
              user.status === "Nonaktif"
                ? "text-[#15803D] hover:bg-[#DCFCE7]"
                : "text-[#B91C1C] hover:bg-[#FEE2E2]"
            }`}
          >
            <PowerOff className="w-3.5 h-3.5" />
            <span>{user.status === "Nonaktif" ? "Aktifkan Akun Kembali" : "Nonaktifkan Akun"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
