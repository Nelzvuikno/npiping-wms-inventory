"use client";

import React, { useRef, useState, useEffect } from "react";
import {
  Camera,
  X,
  RotateCw,
  Sparkles,
  Check,
  AlertCircle,
  Image as ImageIcon,
  ShieldCheck,
} from "lucide-react";

interface CameraCaptureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (watermarkedPhotoUrl: string) => void;
  bapNumber: string;
  warehouseName: string;
  warehouseCoordinates?: { lat: number; lng: number };
  checkerName: string;
  checkerNik: string;
}

const PRESET_EVIDENCE_PHOTOS = [
  {
    label: "Karton Basah Rembesan Terpal",
    url: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Karton Tergencet & Robek",
    url: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Kemasan Susu UHT Bocor",
    url: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=1200&q=80",
  },
  {
    label: "Segel Pengaman Boks Rusak",
    url: "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1200&q=80",
  },
];

export function CameraCaptureModal({
  isOpen,
  onClose,
  onCapture,
  bapNumber,
  warehouseName,
  warehouseCoordinates = { lat: -7.3195, lng: 112.7668 },
  checkerName,
  checkerNik,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<string>(PRESET_EVIDENCE_PHOTOS[0].url);
  const [useLiveCamera, setUseLiveCamera] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      return;
    }

    if (useLiveCamera) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, useLiveCamera]);

  const startCamera = async () => {
    try {
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "environment" },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err: any) {
      setCameraError(
        "Kamera perangkat tidak dapat diakses atau perizinan ditolak. Anda dapat menggunakan simulator foto bukti FMCG di bawah."
      );
      setUseLiveCamera(false);
    }
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  };

  const applyWatermarkAndExport = (
    imageSource: HTMLImageElement | HTMLVideoElement,
    width: number,
    height: number
  ) => {
    const canvas = canvasRef.current || document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // 1. Draw base photo
    ctx.drawImage(imageSource, 0, 0, width, height);

    // 2. Prepare Watermark Lines
    const now = new Date();
    const timeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
      now.getDate()
    ).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")} WIB`;
    const locStr = `${warehouseName} (${warehouseCoordinates.lat.toFixed(4)}, ${warehouseCoordinates.lng.toFixed(4)})`;
    const checkerStr = `${checkerName} (${checkerNik})`;

    const line1 = `NOMOR e-BAP: ${bapNumber}`;
    const line2 = `WAKTU: ${timeStr}`;
    const line3 = `LOKASI: ${locStr}`;
    const line4 = `CHECKER: ${checkerStr}`;

    // 3. Draw Watermark Badge Background at bottom-right
    const boxWidth = Math.min(width - 40, 520);
    const boxHeight = 100;
    const boxX = width - boxWidth - 20;
    const boxY = height - boxHeight - 20;

    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.roundRect ? ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 8) : ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    ctx.fill();

    // 4. Accent line
    ctx.fillStyle = "#C2187A";
    ctx.fillRect(boxX, boxY, 4, boxHeight);

    // 5. Watermark Text
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 13px monospace";
    ctx.fillText(line1, boxX + 16, boxY + 24);

    ctx.fillStyle = "#F3F4F6";
    ctx.font = "11px monospace";
    ctx.fillText(line2, boxX + 16, boxY + 44);
    ctx.fillText(line3, boxX + 16, boxY + 64);
    ctx.fillText(line4, boxX + 16, boxY + 84);

    // 6. Convert to high-quality compressed JPEG data URL (< 1MB)
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    onCapture(dataUrl);
    setIsProcessing(false);
    onClose();
  };

  const handleCaptureLive = () => {
    if (!videoRef.current) return;
    setIsProcessing(true);
    const video = videoRef.current;
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 720;
    applyWatermarkAndExport(video, width, height);
  };

  const handleCapturePreset = () => {
    setIsProcessing(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      applyWatermarkAndExport(img, 1200, 800);
    };
    img.onerror = () => {
      // Fallback local pattern
      const fallbackCanvas = document.createElement("canvas");
      fallbackCanvas.width = 1200;
      fallbackCanvas.height = 800;
      const ctx = fallbackCanvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#334155";
        ctx.fillRect(0, 0, 1200, 800);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("Bukti Fisik Barang Rusak Inbound", 100, 400);
      }
      applyWatermarkAndExport(fallbackCanvas as any, 1200, 800);
    };
    img.src = selectedPreset;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-[#EBE4EA] flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-[#FBF5F9] border-b border-[#EBE4EA] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FDF2F8] text-[#C2187A] flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#1F1A24]">
                Ambil Foto Bukti Kerusakan / Selisih Fisik
              </h3>
              <p className="text-xs text-[#6B6275]">
                Otomatis disematkan stempel air legal e-BAP 4 baris permanen
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#6B6275] hover:bg-white hover:text-[#1F1A24] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="px-6 pt-4 pb-2 bg-white flex items-center justify-between border-b border-[#F4EEF3]">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setUseLiveCamera(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                !useLiveCamera
                  ? "bg-[#C2187A] text-white"
                  : "bg-gray-100 text-[#6B6275] hover:bg-gray-200"
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Pilih Sampel Bukti FMCG</span>
            </button>
            <button
              type="button"
              onClick={() => setUseLiveCamera(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                useLiveCamera
                  ? "bg-[#C2187A] text-white"
                  : "bg-gray-100 text-[#6B6275] hover:bg-gray-200"
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Gunakan Kamera Langsung</span>
            </button>
          </div>

          <div className="text-[11px] text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 flex items-center gap-1 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            Anti-Fraud Watermark
          </div>
        </div>

        {/* Viewport Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {cameraError && useLiveCamera && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {useLiveCamera ? (
            <div className="relative rounded-2xl overflow-hidden bg-black aspect-video flex items-center justify-center border border-gray-800">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 pointer-events-none border-2 border-white/20 m-4 rounded-xl flex items-center justify-center">
                <div className="w-16 h-16 border-2 border-[#C2187A] rounded-lg opacity-60" />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-gray-900 aspect-video border border-gray-300">
                <img
                  src={selectedPreset}
                  alt="Preset evidence"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-3 right-3 bg-black/80 text-white p-3 rounded-xl text-[10px] font-mono border-l-4 border-[#C2187A] max-w-[320px] shadow-lg pointer-events-none">
                  <div className="font-bold text-[#F9A8D4]">PREVIEW WATERMARK:</div>
                  <div className="truncate">NOMOR e-BAP: {bapNumber}</div>
                  <div>WAKTU: {new Date().toISOString().replace("T", " ").substring(0, 19)} WIB</div>
                  <div className="truncate">LOKASI: {warehouseName}</div>
                  <div className="truncate">CHECKER: {checkerName} ({checkerNik})</div>
                </div>
              </div>

              {/* Preset Thumbnails */}
              <div className="grid grid-cols-4 gap-2">
                {PRESET_EVIDENCE_PHOTOS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedPreset(preset.url)}
                    className={`relative rounded-xl overflow-hidden border-2 p-1 text-left transition-all ${
                      selectedPreset === preset.url
                        ? "border-[#C2187A] ring-2 ring-[#C2187A]/20 bg-[#FDF2F8]"
                        : "border-[#EBE4EA] hover:border-gray-400 bg-white"
                    }`}
                  >
                    <img
                      src={preset.url}
                      alt={preset.label}
                      className="w-full h-14 object-cover rounded-lg"
                    />
                    <div className="text-[10px] font-semibold text-[#1F1A24] mt-1 truncate">
                      {preset.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-[#FBF5F9] border-t border-[#EBE4EA] flex items-center justify-between">
          <div className="text-xs text-[#6B6275]">
            Resolusi: <strong>1200 x 800 px</strong> | Format: <strong>JPEG Compressed (&lt; 1MB)</strong>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#EBE4EA] text-xs font-semibold text-[#6B6275] hover:bg-white transition-colors"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={useLiveCamera ? handleCaptureLive : handleCapturePreset}
              className="px-5 py-2 rounded-xl bg-[#C2187A] hover:bg-[#A3115F] text-white text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isProcessing ? "Memproses..." : "Sematkan Watermark & Pakai"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
