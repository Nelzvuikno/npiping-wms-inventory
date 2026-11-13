"use client";

import React, { createContext, useContext, useState } from "react";
import {
  UserAccount,
  RoleType,
  WarehouseHub,
  MasterSKU,
  WarehouseDetail,
  StorageBin,
  InboundShipment,
} from "@/types";
import { INITIAL_USERS, INITIAL_SKUS } from "@/lib/mockData";
import { PROVINCIAL_HUBS_38 } from "@/lib/constants";
import { WAREHOUSES_38_DATA, INITIAL_STORAGE_BINS } from "@/lib/warehouseLayoutData";
import { INITIAL_INBOUND_SHIPMENTS } from "@/lib/inboundData";

interface AuthContextType {
  currentUser: UserAccount | null;
  activeWarehouse: WarehouseHub;
  terminalMode: "web" | "handheld";
  users: UserAccount[];
  skus: MasterSKU[];
  warehouses: WarehouseDetail[];
  bins: StorageBin[];
  inboundShipments: InboundShipment[];
  loginWeb: (usernameOrEmail: string, password: string) => { success: boolean; message: string };
  loginHandheld: (nik: string, pin: string, terminalWarehouseId: string) => { success: boolean; message: string };
  logout: () => void;
  switchRole: (role: RoleType) => void;
  switchWarehouse: (warehouseId: string) => void;
  switchTerminalMode: (mode: "web" | "handheld") => void;
  addUser: (userData: Omit<UserAccount, "id" | "createdAt" | "failedLoginAttempts">) => { success: boolean; tempPassword?: string; tempPin?: string; message: string };
  updateUser: (id: string, updates: Partial<UserAccount>) => void;
  resetCredentials: (id: string) => { tempPassword?: string; tempPin?: string };
  addSKU: (skuData: Omit<MasterSKU, "id">) => { success: boolean; message: string };
  updateSKU: (id: string, updates: Partial<MasterSKU>) => { success: boolean; message: string };
  toggleSKUStatus: (id: string) => void;
  updateBin: (binId: string, updates: Partial<StorageBin>) => void;
  addBins: (newBins: StorageBin[]) => void;
  updateInboundShipment: (id: string, updates: Partial<InboundShipment>) => void;
  addInboundShipment: (shipment: InboundShipment) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [skus, setSkus] = useState<MasterSKU[]>(INITIAL_SKUS);
  const [warehouses, setWarehouses] = useState<WarehouseDetail[]>(WAREHOUSES_38_DATA);
  const [bins, setBins] = useState<StorageBin[]>(INITIAL_STORAGE_BINS);
  const [inboundShipments, setInboundShipments] = useState<InboundShipment[]>(INITIAL_INBOUND_SHIPMENTS);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(INITIAL_USERS[0]);
  const [activeWarehouse, setActiveWarehouse] = useState<WarehouseHub>(PROVINCIAL_HUBS_38[0]);
  const [terminalMode, setTerminalMode] = useState<"web" | "handheld">("web");

  // Web Login logic based on MT-01 AC A
  const loginWeb = (usernameOrEmail: string, password: string): { success: boolean; message: string } => {
    const trimmedInput = usernameOrEmail.trim().toLowerCase();
    const foundUser = users.find(
      (u) => u.username.toLowerCase() === trimmedInput || u.email.toLowerCase() === trimmedInput
    );

    if (!foundUser) {
      return { success: false, message: "Kombinasi username/email dan kata sandi tidak valid." };
    }

    if (foundUser.status === "Nonaktif") {
      return { success: false, message: "Akun Anda sedang dinonaktifkan. Silakan hubungi Administrator Sistem." };
    }

    if (foundUser.status === "Terkunci" || foundUser.failedLoginAttempts >= 5) {
      return { success: false, message: "Akun terkunci sementara karena 5 kali percobaan gagal. Silakan coba kembali dalam 15 menit." };
    }

    if (foundUser.accessType === "Handheld Scanner") {
      return { success: false, message: "Akses ditolak (403 Forbidden): Peran staf lantai hanya dapat masuk melalui terminal Handheld Scanner." };
    }

    if (password !== "password123" && password !== foundUser.username) {
      const updatedAttempts = foundUser.failedLoginAttempts + 1;
      const willLock = updatedAttempts >= 5;
      setUsers((prev) =>
        prev.map((u) =>
          u.id === foundUser.id
            ? { ...u, failedLoginAttempts: updatedAttempts, status: willLock ? "Terkunci" : u.status }
            : u
        )
      );

      if (willLock) {
        return { success: false, message: "Akun terkunci sementara karena 5 kali percobaan gagal. Silakan coba kembali dalam 15 menit." };
      }
      return { success: false, message: `Kombinasi username/email dan kata sandi tidak valid. Sisa percobaan: ${5 - updatedAttempts}` };
    }

    setUsers((prev) =>
      prev.map((u) => (u.id === foundUser.id ? { ...u, failedLoginAttempts: 0, lastLogin: "Baru saja" } : u))
    );
    setCurrentUser(foundUser);
    return { success: true, message: "Login berhasil. Selamat datang di Portal Npiping WMS." };
  };

  // Handheld Login logic based on MT-01 AC B
  const loginHandheld = (nik: string, pin: string, terminalWarehouseId: string): { success: boolean; message: string } => {
    const trimmedNik = nik.trim().toUpperCase();
    const foundUser = users.find((u) => u.nik.toUpperCase() === trimmedNik);

    if (!foundUser) {
      return { success: false, message: "NIK / Barcode ID tidak terdaftar dalam sistem." };
    }

    if (foundUser.status === "Nonaktif") {
      return { success: false, message: "Akun operator sedang dinonaktifkan." };
    }

    if (foundUser.status === "Terkunci") {
      return { success: false, message: "Akun terkunci. Silakan hubungi Supervisor Gudang." };
    }

    if (
      foundUser.assignedWarehouseId !== "hub-nasional" &&
      foundUser.assignedWarehouseId !== terminalWarehouseId
    ) {
      return {
        success: false,
        message: "Otorisasi Ditolak: Anda tidak terdaftar sebagai operator di gudang ini.",
      };
    }

    if (foundUser.pin && foundUser.pin !== pin) {
      return { success: false, message: "PIN Operator tidak sesuai." };
    }

    setCurrentUser(foundUser);
    return { success: true, message: "Autentikasi terminal berhasil." };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const switchRole = (role: RoleType) => {
    const match = users.find((u) => u.role === role);
    if (match) {
      setCurrentUser(match);
      if (match.assignedWarehouseId !== "hub-nasional") {
        const wh = PROVINCIAL_HUBS_38.find((h) => h.id === match.assignedWarehouseId);
        if (wh) setActiveWarehouse(wh);
      }
    }
  };

  const switchWarehouse = (warehouseId: string) => {
    const wh = PROVINCIAL_HUBS_38.find((h) => h.id === warehouseId);
    if (wh) setActiveWarehouse(wh);
  };

  const switchTerminalMode = (mode: "web" | "handheld") => {
    setTerminalMode(mode);
  };

  const addUser = (userData: Omit<UserAccount, "id" | "createdAt" | "failedLoginAttempts">) => {
    const id = `usr-${String(users.length + 1).padStart(3, "0")}`;
    const tempPassword = `Pass#${Math.floor(1000 + Math.random() * 9000)}`;
    const tempPin = String(Math.floor(100000 + Math.random() * 900000));

    const newUser: UserAccount = {
      ...userData,
      id,
      createdAt: new Date().toISOString().split("T")[0],
      failedLoginAttempts: 0,
      pin: userData.pin || tempPin,
    };

    setUsers((prev) => [newUser, ...prev]);
    return {
      success: true,
      tempPassword,
      tempPin,
      message: "Akun pengguna berhasil didaftarkan.",
    };
  };

  const updateUser = (id: string, updates: Partial<UserAccount>) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
    if (currentUser?.id === id) {
      setCurrentUser((prev) => (prev ? { ...prev, ...updates } : null));
    }
  };

  const resetCredentials = (id: string) => {
    const tempPassword = `Pass#${Math.floor(1000 + Math.random() * 9000)}`;
    const tempPin = String(Math.floor(100000 + Math.random() * 900000));

    setUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              failedLoginAttempts: 0,
              status: u.status === "Terkunci" ? "Aktif" : u.status,
              pin: tempPin,
            }
          : u
      )
    );

    return { tempPassword, tempPin };
  };

  // Master SKU operations
  const addSKU = (skuData: Omit<MasterSKU, "id">): { success: boolean; message: string } => {
    if (skus.some((s) => s.skuCode.toUpperCase() === skuData.skuCode.toUpperCase())) {
      return { success: false, message: `Kode SKU '${skuData.skuCode}' sudah terdaftar.` };
    }

    const existingWithBarcode = skus.find((s) => s.barcodeEAN13 === skuData.barcodeEAN13);
    if (existingWithBarcode) {
      return {
        success: false,
        message: `Barcode '${skuData.barcodeEAN13}' sudah terdaftar pada SKU '${existingWithBarcode.name}'.`,
      };
    }

    const id = `sku-${String(skus.length + 1).padStart(3, "0")}`;
    const newSKU: MasterSKU = { ...skuData, id };

    setSkus((prev) => [newSKU, ...prev]);
    return { success: true, message: `Master SKU '${skuData.name}' berhasil disimpan.` };
  };

  const updateSKU = (id: string, updates: Partial<MasterSKU>): { success: boolean; message: string } => {
    setSkus((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
    return { success: true, message: "Atribut master SKU berhasil diperbarui." };
  };

  const toggleSKUStatus = (id: string) => {
    setSkus((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, status: s.status === "Aktif" ? "Nonaktif" : "Aktif" }
          : s
      )
    );
  };

  // Bin Rack operations for MT-03
  const updateBin = (binId: string, updates: Partial<StorageBin>) => {
    setBins((prev) =>
      prev.map((b) => (b.id === binId ? { ...b, ...updates } : b))
    );
  };

  const addBins = (newBins: StorageBin[]) => {
    setBins((prev) => [...newBins, ...prev]);
  };

  // Inbound operations for MT-04
  const updateInboundShipment = (id: string, updates: Partial<InboundShipment>) => {
    setInboundShipments((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );
  };

  const addInboundShipment = (shipment: InboundShipment) => {
    setInboundShipments((prev) => [shipment, ...prev]);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        activeWarehouse,
        terminalMode,
        users,
        skus,
        warehouses,
        bins,
        inboundShipments,
        loginWeb,
        loginHandheld,
        logout,
        switchRole,
        switchWarehouse,
        switchTerminalMode,
        addUser,
        updateUser,
        resetCredentials,
        addSKU,
        updateSKU,
        toggleSKUStatus,
        updateBin,
        addBins,
        updateInboundShipment,
        addInboundShipment,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
