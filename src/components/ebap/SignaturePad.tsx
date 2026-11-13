"use client";

import React, { useRef, useState, useEffect } from "react";
import { RotateCcw, Check, PenTool } from "lucide-react";

interface SignaturePadProps {
  label: string;
  signeeName?: string;
  signeeRole?: string;
  value?: string;
  onChange: (signatureDataUrl: string) => void;
  disabled?: boolean;
  required?: boolean;
}

export function SignaturePad({
  label,
  signeeName,
  signeeRole,
  value,
  onChange,
  disabled = false,
  required = false,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (value && !hasDrawn) {
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setHasDrawn(true);
      };
      img.src = value;
    }
  }, [value, hasDrawn]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    setIsDrawing(true);
    setHasDrawn(true);

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1F1A24";
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = "touches" in e ? e.touches[0].clientX - rect.left : e.clientX - rect.left;
    const y = "touches" in e ? e.touches[0].clientY - rect.top : e.clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing || disabled) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    onChange(dataUrl);
  };

  const handleClear = () => {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    onChange("");
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs">
        <label className="font-semibold text-[#1F1A24] flex items-center gap-1">
          <PenTool className="w-3.5 h-3.5 text-[#C2187A]" />
          <span>{label}</span>
          {required && <span className="text-rose-500">*</span>}
        </label>
        {!disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="text-[11px] text-[#6B6275] hover:text-[#C2187A] flex items-center gap-1 font-medium"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Bersihkan</span>
          </button>
        )}
      </div>

      <div className="relative border-2 border-dashed border-[#EBE4EA] rounded-xl bg-white overflow-hidden hover:border-[#C2187A]/50 transition-colors">
        <canvas
          ref={canvasRef}
          width={360}
          height={120}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className={`w-full h-28 touch-none ${disabled ? "cursor-not-allowed bg-gray-50" : "cursor-crosshair"}`}
        />

        {!hasDrawn && !disabled && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none text-xs text-[#9E92A8]">
            Bubuhkan tanda tangan di sini
          </div>
        )}

        {hasDrawn && (
          <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold flex items-center gap-1 pointer-events-none">
            <Check className="w-3 h-3" />
            Terekam
          </div>
        )}
      </div>

      {(signeeName || signeeRole) && (
        <div className="text-[11px] text-[#6B6275] flex items-center justify-between pt-0.5">
          <span className="font-medium text-[#1F1A24]">{signeeName || "Nama Penandatangan"}</span>
          <span className="text-[#9E92A8]">{signeeRole || "Peran"}</span>
        </div>
      )}
    </div>
  );
}
