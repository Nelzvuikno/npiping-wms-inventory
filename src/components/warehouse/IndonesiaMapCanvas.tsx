"use client";

import React, { useState, useRef, useMemo } from "react";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  MapPin,
  Warehouse,
  Truck,
  Ship,
  Info,
  Maximize2,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";
import { HubCoord, ALL_38_PROVINCIAL_HUBS, getDOIStatus } from "@/lib/doiData";

interface IndonesiaMapCanvasProps {
  selectedRegion: string;
  selectedHealthStatus: string;
  selectedCategory: string;
  onSelectHub: (hub: HubCoord) => void;
}

// 1-to-1 exact coordinates matching Pencil Frame 01 and the Figma Indonesian Archipelago map
const PIN_COORDINATES_MAP: Record<string, { x: number; y: number }> = {
  "HUB-ACEH": { x: 7.3, y: 21.7 },
  "HUB-SUMUT": { x: 12.3, y: 29.6 },
  "HUB-RIAU": { x: 14.3, y: 43.7 },
  "HUB-SUMBAR": { x: 17.3, y: 38.7 },
  "HUB-KEPRI": { x: 21.3, y: 38.7 },
  "HUB-JAMBI": { x: 20.3, y: 46.7 },
  "HUB-BENGKULU": { x: 18.3, y: 52.8 },
  "HUB-SUMSEL": { x: 22.3, y: 50.7 },
  "HUB-BABEL": { x: 26.3, y: 48.7 },
  "HUB-LAMPUNG": { x: 24.3, y: 58.7 },
  "HUB-BANTEN": { x: 25.3, y: 63.7 },
  "HUB-DKI-1": { x: 27.3, y: 64.6 },
  "HUB-DKI-2": { x: 28.2, y: 63.5 },
  "HUB-JABAR-1": { x: 28.8, y: 65.5 },
  "HUB-JABAR-2": { x: 29.3, y: 67.8 },
  "HUB-JATENG-1": { x: 33.3, y: 65.7 },
  "HUB-JATENG-2": { x: 34.0, y: 67.2 },
  "HUB-DIY": { x: 34.3, y: 68.7 },
  "HUB-JATIM-1": { x: 37.3, y: 67.8 },
  "HUB-JATIM-2": { x: 38.2, y: 68.5 },
  "HUB-BALI": { x: 42.3, y: 70.7 },
  "HUB-NTB": { x: 45.3, y: 71.7 },
  "HUB-NTT": { x: 55.3, y: 77.8 },
  "HUB-KALBAR": { x: 34.3, y: 42.8 },
  "HUB-KALTENG": { x: 40.3, y: 47.8 },
  "HUB-KALSEL": { x: 44.3, y: 52.8 },
  "HUB-KALTIM": { x: 48.3, y: 43.7 },
  "HUB-KALTARA": { x: 48.3, y: 31.7 },
  "HUB-SULUT": { x: 60.3, y: 35.7 },
  "HUB-GORONTALO": { x: 57.3, y: 37.8 },
  "HUB-SULTENG": { x: 52.3, y: 44.6 },
  "HUB-SULBAR": { x: 51.3, y: 50.7 },
  "HUB-SULSEL": { x: 53.3, y: 57.8 },
  "HUB-SULTRA": { x: 57.3, y: 54.6 },
  "HUB-MALUT": { x: 65.3, y: 38.7 },
  "HUB-MALUKU": { x: 67.3, y: 53.7 },
  "HUB-PAPUABAR": { x: 74.3, y: 43.7 },
  "HUB-PAPUA": { x: 86.3, y: 47.8 },
};

// Prominent hubs configuration matching Pencil Frame 01 ZUxmJ
const PROMINENT_HUB_TAGS: Record<string, { label: string; condition?: string; forceStatus?: "optimal" | "warning" | "critical" }> = {
  "HUB-ACEH": { label: "Banda Aceh" },
  "HUB-SUMUT": { label: "Medan", condition: "Exp 28h", forceStatus: "warning" },
  "HUB-SUMSEL": { label: "Palembang" },
  "HUB-DKI-1": { label: "DKI Jakarta", condition: "Exp 12h", forceStatus: "critical" },
  "HUB-JATIM-1": { label: "Surabaya", condition: "Exp 16h", forceStatus: "critical" },
  "HUB-NTT": { label: "Kupang" },
  "HUB-KALBAR": { label: "Pontianak" },
  "HUB-KALSEL": { label: "Banjarmasin", condition: "Inb 64h", forceStatus: "warning" },
  "HUB-KALTIM": { label: "Samarinda" },
  "HUB-SULUT": { label: "Manado" },
  "HUB-SULSEL": { label: "Makassar", condition: "Exp 21h", forceStatus: "warning" },
  "HUB-MALUKU": { label: "Ambon" },
  "HUB-PAPUA": { label: "Jayapura", condition: "Inb 62h", forceStatus: "warning" },
  "HUB-PAPUABAR": { label: "Sorong" },
};

export function IndonesiaMapCanvas({
  selectedRegion,
  selectedHealthStatus,
  selectedCategory,
  onSelectHub,
}: IndonesiaMapCanvasProps) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredHub, setHoveredHub] = useState<HubCoord | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Position resolver: prioritizes exact Figma/Pencil coordinates, with fallback to mathematical projection
  const getCoordinates = (hub: HubCoord) => {
    if (PIN_COORDINATES_MAP[hub.code]) {
      return PIN_COORDINATES_MAP[hub.code];
    }
    const minLng = 95.0;
    const maxLng = 141.0;
    const minLat = -10.5;
    const maxLat = 5.6;

    const x = 7.0 + ((hub.lng - minLng) / (maxLng - minLng)) * 82.0;
    const y = 20.0 + ((maxLat - hub.lat) / (maxLat - minLat)) * 58.0;
    return { x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) };
  };

  // Preset region focus coordinates
  React.useEffect(() => {
    if (selectedRegion === "all" || selectedRegion === "Seluruh Indonesia") {
      setZoomLevel(1);
      setPanOffset({ x: 0, y: 0 });
    } else if (selectedRegion === "Sumatera") {
      setZoomLevel(1.6);
      setPanOffset({ x: 180, y: 30 });
    } else if (selectedRegion === "Jawa") {
      setZoomLevel(2.0);
      setPanOffset({ x: 100, y: -130 });
    } else if (selectedRegion === "Bali-Nusa Tenggara" || selectedRegion === "Bali & Nusa Tenggara") {
      setZoomLevel(2.2);
      setPanOffset({ x: -40, y: -170 });
    } else if (selectedRegion === "Kalimantan") {
      setZoomLevel(1.8);
      setPanOffset({ x: -20, y: 20 });
    } else if (selectedRegion === "Sulawesi") {
      setZoomLevel(2.0);
      setPanOffset({ x: -140, y: -10 });
    } else if (selectedRegion === "Maluku-Papua" || selectedRegion === "Maluku & Papua") {
      setZoomLevel(1.6);
      setPanOffset({ x: -280, y: -60 });
    }
  }, [selectedRegion]);

  // Filter Hubs according to selections
  const filteredHubs = useMemo(() => {
    return ALL_38_PROVINCIAL_HUBS.filter((hub) => {
      // Region filter
      if (
        selectedRegion !== "all" &&
        selectedRegion !== "Seluruh Indonesia" &&
        hub.region !== selectedRegion
      ) {
        return false;
      }

      // Status filter
      const doiStatus = getDOIStatus(hub.averageDOI, hub.region);
      if (selectedHealthStatus === "kritis" && doiStatus !== "Kritis Understock") return false;
      if (selectedHealthStatus === "optimal" && doiStatus !== "Optimal") return false;
      if (selectedHealthStatus === "overstock" && doiStatus !== "Overstock") return false;

      return true;
    });
  }, [selectedRegion, selectedHealthStatus]);

  // Calculate live health counts for legend pills
  const statusCounts = useMemo(() => {
    let critical = 0;
    let warning = 0;
    let optimal = 0;

    ALL_38_PROVINCIAL_HUBS.forEach((hub) => {
      const prominent = PROMINENT_HUB_TAGS[hub.code];
      const status = prominent?.forceStatus || (getDOIStatus(hub.averageDOI, hub.region) === "Kritis Understock" ? "critical" : getDOIStatus(hub.averageDOI, hub.region) === "Overstock" ? "warning" : "optimal");
      if (status === "critical") critical++;
      else if (status === "warning") warning++;
      else optimal++;
    });

    return { critical, warning, optimal };
  }, []);

  // Pan / Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleZoomIn = () => setZoomLevel((z) => Math.min(3.2, z + 0.3));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(1, z - 0.3));
  const handleReset = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  return (
    <div className="relative w-full h-[600px] bg-[#FBF5F9] rounded-2xl overflow-hidden border border-[#EBE4EA] shadow-sm select-none">
      {/* Map Control Tools (Top Right) */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-xl border border-[#EBE4EA] shadow-sm">
        <button
          onClick={handleZoomIn}
          title="Perbesar Peta (+)"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#1F1A24] hover:text-[#C2187A] hover:bg-[#FDF2F8] transition-colors"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          onClick={handleZoomOut}
          title="Perkecil Peta (-)"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#1F1A24] hover:text-[#C2187A] hover:bg-[#FDF2F8] transition-colors"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <div className="h-px bg-[#EBE4EA] my-0.5" />
        <button
          onClick={handleReset}
          title="Atur Ulang Tampilan (Reset View)"
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[#1F1A24] hover:text-[#C2187A] hover:bg-[#FDF2F8] transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Map Info Badge (Top Left) */}
      <div className="absolute top-4 left-4 z-20 bg-white/95 backdrop-blur-md px-3.5 py-2 rounded-xl border border-[#EBE4EA] shadow-sm flex items-center gap-3">
        <div className="w-2.5 h-2.5 rounded-full bg-[#15803D] animate-pulse" />
        <div>
          <div className="text-[11px] font-bold text-[#1F1A24] flex items-center gap-1.5 font-plus-jakarta">
            <span>Peta Spasial Distribusi Nasional 38 Hub</span>
            <span className="font-mono text-[10px] text-[#A3115F] font-semibold">
              ({filteredHubs.length} Pin Aktif)
            </span>
          </div>
          <div className="text-[10px] text-[#6B6275]">
            Skala: {Math.round(zoomLevel * 100)}% | Gambar Peta Figma / Pen | Geser untuk navigasi
          </div>
        </div>
      </div>

      {/* Floating Map Legend (Bottom - Matching Pencil Frame 01 xIjY3) */}
      <div className="absolute bottom-4 left-4 z-20 flex items-center gap-2.5 bg-white/95 backdrop-blur-md p-2 rounded-xl border border-[#EBE4EA] shadow-sm flex-wrap text-xs">
        {/* Red Pill: Kritis kadaluarsa < 30h */}
        <div className="h-7 px-3 rounded-lg bg-[#FEE2E2] flex items-center gap-1.5 text-[#B91C1C] font-semibold text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B91C1C]" />
          <span>Kritis kadaluarsa &lt; 30h ({statusCounts.critical})</span>
        </div>

        {/* Amber Pill: Peringatan aging > 45h */}
        <div className="h-7 px-3 rounded-lg bg-[#FEF3C7] flex items-center gap-1.5 text-[#B45309] font-semibold text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#B45309]" />
          <span>Peringatan aging &gt; 45h ({statusCounts.warning})</span>
        </div>

        {/* Green Pill: Stok aman */}
        <div className="h-7 px-3 rounded-lg bg-[#DCFCE7] flex items-center gap-1.5 text-[#15803D] font-semibold text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#15803D]" />
          <span>Stok aman ({statusCounts.optimal})</span>
        </div>

        {/* Tol Laut maritime indicator */}
        <div className="hidden md:flex items-center gap-1.5 pl-2 border-l border-[#EBE4EA] text-[10px] text-[#6B6275]">
          <span className="w-4 border-b-2 border-dashed border-[#A3115F] inline-block" />
          <span>Rute Tol Laut Maritim Kontainer Pelni/Meratus</span>
        </div>
      </div>

      {/* Interactive Map Canvas Container */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{
          cursor: isDragging ? "grabbing" : "grab",
        }}
        className="w-full h-full relative overflow-hidden"
      >
        <div
          style={{
            transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
            transformOrigin: "center center",
            transition: isDragging ? "none" : "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          className="w-full h-full relative flex items-center justify-center p-6"
        >
          {/* Map Picture Layer: Exact Aspect Ratio 1024x552 matching Figma Image */}
          <div className="relative aspect-[1024/552] w-full max-w-[1000px] flex items-center justify-center">
            {/* The Map Picture from Figma */}
            <img
              src="/indonesia_map.png"
              alt="Peta Wilayah Distribusi Kepulauan Indonesia Npiping WMS"
              className="w-full h-full object-contain pointer-events-none select-none drop-shadow-sm opacity-95"
            />

            {/* 38 Pin Markers and Badges Overlaid Directly on Top of Picture */}
            {filteredHubs.map((hub) => {
              const { x, y } = getCoordinates(hub);
              const prominent = PROMINENT_HUB_TAGS[hub.code];
              const doiStatus = getDOIStatus(hub.averageDOI, hub.region);
              
              // Status determination
              const statusType: "optimal" | "warning" | "critical" = prominent?.forceStatus
                ? prominent.forceStatus
                : doiStatus === "Kritis Understock"
                ? "critical"
                : doiStatus === "Overstock"
                ? "warning"
                : "optimal";

              const isCritical = statusType === "critical";
              const isWarning = statusType === "warning";
              const isOptimal = statusType === "optimal";

              const pinColor = isCritical ? "#B91C1C" : isWarning ? "#B45309" : "#15803D";
              const isProminent = !!prominent;
              const isHovered = hoveredHub?.id === hub.id;
              const showBadge = isProminent || isHovered;

              const badgeLabel = prominent?.label || hub.city;
              const conditionText = prominent?.condition;

              return (
                <div
                  key={hub.id}
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                  }}
                  className="absolute z-10 group cursor-pointer -translate-x-1/2 -translate-y-1/2"
                  onClick={() => onSelectHub(hub)}
                  onMouseEnter={() => setHoveredHub(hub)}
                  onMouseLeave={() => setHoveredHub(null)}
                >
                  {/* Ping Animation for Critical Hubs */}
                  {isCritical && (
                    <span className="absolute -inset-1.5 rounded-full bg-[#B91C1C]/40 animate-ping pointer-events-none" />
                  )}

                  <div className="relative flex items-center">
                    {/* Circle Pin Dot (14x14px with 2px stroke as in Pencil Frame 01) */}
                    <div
                      style={{
                        backgroundColor: pinColor,
                      }}
                      className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-md flex items-center justify-center transition-transform group-hover:scale-125"
                    >
                      <span className="w-1 h-1 rounded-full bg-white block" />
                    </div>

                    {/* Pill Tag Badge (Frame 01: Height 24px, fill #FFFFFF, stroke #EBE4EA, gap 4px, padding 0 8px) */}
                    {showBadge && (
                      <div
                        className={`ml-1.5 h-6 bg-white/95 backdrop-blur-sm border border-[#EBE4EA] rounded-md px-2 flex items-center gap-1.5 shadow-sm text-xs font-medium text-[#1F1A24] whitespace-nowrap transition-all duration-200 pointer-events-none ${
                          isHovered ? "ring-2 ring-[#C2187A] scale-105 z-30" : "opacity-90 group-hover:opacity-100"
                        }`}
                      >
                        <span
                          style={{ backgroundColor: pinColor }}
                          className="w-1.5 h-1.5 rounded-full shrink-0"
                        />
                        <span className="font-plus-jakarta text-[11px] font-medium leading-none">
                          {badgeLabel}
                          {conditionText && (
                            <span className="text-[#6B6275] ml-1 font-normal">
                              • {conditionText}
                            </span>
                          )}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Detailed Hover Card (Frame 01 Hover State in PeopleOS Theme) */}
      {hoveredHub && (
        <div className="absolute top-20 left-4 z-30 w-72 bg-white rounded-xl shadow-xl border border-[#EBE4EA] p-4 text-xs animate-in fade-in zoom-in-95 pointer-events-none">
          <div className="flex items-center justify-between pb-2 border-b border-[#EBE4EA]">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#FDF2F8] text-[#C2187A] border border-[#F3E8EE]">
                {hoveredHub.code}
              </span>
              <span className="font-bold text-[#1F1A24] truncate max-w-[130px] font-plus-jakarta">
                {hoveredHub.name}
              </span>
            </div>
            <span
              className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                getDOIStatus(hoveredHub.averageDOI, hoveredHub.region) === "Kritis Understock"
                  ? "bg-[#FEE2E2] text-[#B91C1C]"
                  : getDOIStatus(hoveredHub.averageDOI, hoveredHub.region) === "Optimal"
                  ? "bg-[#DCFCE7] text-[#15803D]"
                  : "bg-[#FEF3C7] text-[#B45309]"
              }`}
            >
              {getDOIStatus(hoveredHub.averageDOI, hoveredHub.region)}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2.5 text-[11px]">
            <div>
              <span className="text-[#6B6275] block text-[10px]">Ketahanan DOI:</span>
              <strong className="text-sm font-bold text-[#C2187A] tabular-nums">
                {hoveredHub.averageDOI} Hari
              </strong>
            </div>
            <div>
              <span className="text-[#6B6275] block text-[10px]">Lead Time Armada:</span>
              <strong className="text-sm font-bold text-[#1F1A24] tabular-nums">
                {hoveredHub.leadTimeDays} Hari
              </strong>
            </div>
            <div>
              <span className="text-[#6B6275] block text-[10px]">Utilisasi Rak:</span>
              <strong className="text-[#1F1A24] tabular-nums font-semibold">
                {Math.round((hoveredHub.usedCapacityM3 / hoveredHub.capacityM3) * 100)}%
              </strong>
            </div>
            <div>
              <span className="text-[#6B6275] block text-[10px]">Wilayah:</span>
              <strong className="text-[#1F1A24]">{hubRegion(hoveredHub)}</strong>
            </div>
          </div>

          <div className="mt-2.5 pt-2 border-t border-[#EBE4EA] flex items-center justify-between text-[10px] text-[#C2187A] font-semibold">
            <span>Klik pin untuk buka Detail Gudang</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      )}
    </div>
  );
}

function hubRegion(hub: HubCoord): string {
  return hub.region;
}
