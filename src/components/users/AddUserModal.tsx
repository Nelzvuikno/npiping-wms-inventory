"use client";

import React, { useState } from "react";
import { X, CheckCircle, Copy, AlertCircle, KeyRound, Shield } from "lucide-react";
import { RoleType, AccessType, WarehouseHub } from "@/types";
import { PROVINCIAL_HUBS_38, RBAC_ROLES } from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";

interface AddUserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddUserModal({ isOpen, onClose }: AddUserModalProps) {
  const { addUser, users } = useAuth();

  const [nik, setNik] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [role, setRole] = useState<RoleType>("Checker Inbound");
  const [warehouseId, setWarehouseId] = useState("hub-18"); // DC Hub Surabaya Rungkut
  const [accessType, setAccessType] = useState<AccessType>("Handheld Scanner");

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [createdCredential, setCreatedCredential] = useState<{
    username: string;
    fullName: string;
    role: string;
    tempPassword?: string;
    tempPin?: string;
  } | null>(null);

  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  // Handle role change and auto-set default access type
  const handleRoleChange = (newRole: RoleType) => {
    setRole(newRole);
    const roleMeta = RBAC_ROLES.find((r) => r.role === newRole);
    if (roleMeta) {
      setAccessType(roleMeta.defaultAccess);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    // NIK validation
    if (!nik.trim() || nik.length < 4) {
      errors.nik = "NIK / ID Personel minimal 4 karakter alfanumerik.";
    } else if (users.some((u) => u.nik.toUpperCase() === nik.trim().toUpperCase())) {
      errors.nik = "NIK / ID Personel sudah terdaftar dalam sistem.";
    }

    // Full name validation
    if (!fullName.trim() || fullName.trim().length < 3) {
      errors.fullName = "Nama Lengkap minimal 3 karakter.";
    }

    // Username validation
    const usernameRegex = /^[a-z0-9._]+$/;
    if (!username.trim() || username.length < 4) {
      errors.username = "Username minimal 4 karakter huruf kecil dan angka.";
    } else if (!usernameRegex.test(username)) {
      errors.username = "Username hanya boleh huruf kecil, angka, titik, atau garis bawah.";
    } else if (users.some((u) => u.username.toLowerCase() === username.trim().toLowerCase())) {
      errors.username = "Username sudah digunakan oleh akun lain.";
    }

    // Email validation (mandatory for Web Portal roles)
    const isWebRole = accessType === "Web Portal" || accessType === "Akses Ganda (Web + Scanner)";
    if (isWebRole) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!email.trim() || !emailRegex.test(email)) {
        errors.email = "Alamat email resmi wajib diisi dengan format valid.";
      } else if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
        errors.email = "Email sudah terdaftar pada akun lain.";
      }
    }

    // Phone validation
    const phoneDigits = phoneNumber.replace(/\D/g, "");
    if (!phoneDigits || phoneDigits.length < 10) {
      errors.phoneNumber = "Nomor Telepon / WhatsApp minimal 10 digit angka.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const selectedWh = PROVINCIAL_HUBS_38.find((h) => h.id === warehouseId) || PROVINCIAL_HUBS_38[0];

    const result = addUser({
      nik: nik.trim().toUpperCase(),
      fullName: fullName.trim(),
      username: username.trim().toLowerCase(),
      email: email.trim().toLowerCase(),
      phoneNumber: phoneNumber.trim(),
      role,
      assignedWarehouseId: selectedWh.id,
      assignedWarehouseName: selectedWh.name,
      accessType,
      status: "Aktif",
    });

    if (result.success) {
      setCreatedCredential({
        username: username.trim().toLowerCase(),
        fullName: fullName.trim(),
        role,
        tempPassword: result.tempPassword,
        tempPin: result.tempPin,
      });
    }
  };

  const handleCopyCredentials = () => {
    if (!createdCredential) return;
    const text = `KREDENSIAL WMS NPIPING:
Nama: ${createdCredential.fullName}
Username: ${createdCredential.username}
Peran: ${createdCredential.role}
Kata Sandi Sementara: ${createdCredential.tempPassword || "-"}
PIN Handheld: ${createdCredential.tempPin || "-"}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      {/* Modal Dialog Box */}
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-[#EBE4EA] overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#EBE4EA] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#FCE7F3] text-[#A3115F] flex items-center justify-center font-bold">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1F1A24]">
                Tambah Akun Personel Baru
              </h2>
              <p className="text-xs text-[#6B6275]">
                Daftarkan akun operator lantai atau staf logistik PPIC
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#6B6275] hover:text-[#1F1A24] hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content: Form or Credential Result */}
        {createdCredential ? (
          <div className="p-6 space-y-5">
            <div className="p-4 rounded-xl bg-[#DCFCE7] border border-[#86EFAC] flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-bold text-[#15803D]">
                  Akun Berhasil Didaftarkan
                </h3>
                <p className="text-xs text-[#166534] mt-0.5">
                  Berikan kredensial sekali pakai berikut kepada personel bersangkutan. Kredensial wajib diperbarui saat login perdana.
                </p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#FBF5F9] border border-[#EBE4EA] space-y-3">
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#6B6275]">Nama Lengkap:</span>
                <span className="font-semibold text-[#1F1A24]">{createdCredential.fullName}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#6B6275]">Username:</span>
                <span className="font-bold text-[#A3115F]">{createdCredential.username}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-[#6B6275]">Peran RBAC:</span>
                <span className="font-semibold text-[#1F1A24]">{createdCredential.role}</span>
              </div>

              <div className="pt-2 border-t border-[#EBE4EA] space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#6B6275]">Kata Sandi Sementara:</span>
                  <span className="font-mono font-bold text-sm bg-white px-2 py-0.5 rounded border border-[#EBE4EA] text-[#C2187A]">
                    {createdCredential.tempPassword || "-"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#6B6275]">PIN Handheld (6 Digit):</span>
                  <span className="font-mono font-bold text-sm bg-white px-2 py-0.5 rounded border border-[#EBE4EA] text-[#15803D] tabular-nums">
                    {createdCredential.tempPin || "-"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleCopyCredentials}
                className="flex-1 h-10 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs flex items-center justify-center gap-2 transition-colors shadow-sm"
              >
                {copied ? <CheckCircle className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? "Berhasil Disalin!" : "Salin Kredensial ke Clipboard"}</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 h-10 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#1F1A24] transition-colors"
              >
                Selesai
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* NIK */}
              <div>
                <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                  NIK / ID Personel <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={nik}
                  onChange={(e) => setNik(e.target.value.toUpperCase())}
                  placeholder="Contoh: CK-SBY-015"
                  className={`w-full h-10 px-3 text-xs rounded-lg border bg-white text-[#1F1A24] uppercase focus:outline-none focus:ring-1 ${
                    formErrors.nik
                      ? "border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]"
                      : "border-[#EBE4EA] focus:border-[#C2187A] focus:ring-[#C2187A]"
                  }`}
                />
                {formErrors.nik && (
                  <p className="text-[11px] text-[#B91C1C] mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{formErrors.nik}</span>
                  </p>
                )}
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                  Nama Lengkap <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Muhammad Akbar"
                  className={`w-full h-10 px-3 text-xs rounded-lg border bg-white text-[#1F1A24] focus:outline-none focus:ring-1 ${
                    formErrors.fullName
                      ? "border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]"
                      : "border-[#EBE4EA] focus:border-[#C2187A] focus:ring-[#C2187A]"
                  }`}
                />
                {formErrors.fullName && (
                  <p className="text-[11px] text-[#B91C1C] mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{formErrors.fullName}</span>
                  </p>
                )}
              </div>

              {/* Username */}
              <div>
                <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                  Username <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase())}
                  placeholder="Contoh: akbar.wms"
                  className={`w-full h-10 px-3 text-xs rounded-lg border bg-white text-[#1F1A24] lowercase focus:outline-none focus:ring-1 ${
                    formErrors.username
                      ? "border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]"
                      : "border-[#EBE4EA] focus:border-[#C2187A] focus:ring-[#C2187A]"
                  }`}
                />
                {formErrors.username && (
                  <p className="text-[11px] text-[#B91C1C] mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{formErrors.username}</span>
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                  Email Resmi {accessType !== "Handheld Scanner" && <span className="text-[#B91C1C]">*</span>}
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="akbar@npiping.id"
                  className={`w-full h-10 px-3 text-xs rounded-lg border bg-white text-[#1F1A24] focus:outline-none focus:ring-1 ${
                    formErrors.email
                      ? "border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]"
                      : "border-[#EBE4EA] focus:border-[#C2187A] focus:ring-[#C2187A]"
                  }`}
                />
                {formErrors.email && (
                  <p className="text-[11px] text-[#B91C1C] mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{formErrors.email}</span>
                  </p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                  No. Telepon / WhatsApp <span className="text-[#B91C1C]">*</span>
                </label>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="081234567890"
                  className={`w-full h-10 px-3 text-xs rounded-lg border bg-white text-[#1F1A24] tabular-nums focus:outline-none focus:ring-1 ${
                    formErrors.phoneNumber
                      ? "border-[#B91C1C] focus:border-[#B91C1C] focus:ring-[#B91C1C]"
                      : "border-[#EBE4EA] focus:border-[#C2187A] focus:ring-[#C2187A]"
                  }`}
                />
                {formErrors.phoneNumber && (
                  <p className="text-[11px] text-[#B91C1C] mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3 h-3 shrink-0" />
                    <span>{formErrors.phoneNumber}</span>
                  </p>
                )}
              </div>

              {/* Role RBAC */}
              <div>
                <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                  Peran Otorisasi (RBAC) <span className="text-[#B91C1C]">*</span>
                </label>
                <select
                  value={role}
                  onChange={(e) => handleRoleChange(e.target.value as RoleType)}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
                >
                  {RBAC_ROLES.map((r) => (
                    <option key={r.role} value={r.role}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Assigned Warehouse */}
              <div>
                <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                  Gudang Penugasan <span className="text-[#B91C1C]">*</span>
                </label>
                <select
                  value={warehouseId}
                  onChange={(e) => setWarehouseId(e.target.value)}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
                >
                  {PROVINCIAL_HUBS_38.map((hub) => (
                    <option key={hub.id} value={hub.id}>
                      {hub.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Access Type */}
              <div>
                <label className="block text-xs font-semibold text-[#1F1A24] mb-1">
                  Tipe Akses Terminal
                </label>
                <select
                  value={accessType}
                  onChange={(e) => setAccessType(e.target.value as AccessType)}
                  className="w-full h-10 px-3 text-xs rounded-lg border border-[#EBE4EA] bg-white text-[#1F1A24] focus:outline-none focus:border-[#C2187A]"
                >
                  <option value="Handheld Scanner">Handheld Scanner (Lantai)</option>
                  <option value="Web Portal">Web Portal (Desktop PPIC)</option>
                  <option value="Akses Ganda (Web + Scanner)">Akses Ganda (Web + Scanner)</option>
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#EBE4EA]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 h-10 rounded-lg border border-[#EBE4EA] hover:bg-gray-50 text-xs font-semibold text-[#6B6275] transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 h-10 rounded-lg bg-[#C2187A] text-white hover:bg-[#A3115F] font-semibold text-xs transition-colors shadow-sm"
              >
                Simpan Akun Pengguna
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
