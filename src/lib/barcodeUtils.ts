/**
 * Utility functions for GS1 Barcodes (EAN-13, ITF-14) and FMCG Physical Calculations
 */

export function calculateEAN13Checksum(first12Digits: string): string {
  if (first12Digits.length !== 12 || !/^\d+$/.test(first12Digits)) {
    return "";
  }

  let oddSum = 0;
  let evenSum = 0;

  for (let i = 0; i < 12; i++) {
    const digit = parseInt(first12Digits[i], 10);
    if (i % 2 === 0) {
      oddSum += digit;
    } else {
      evenSum += digit;
    }
  }

  const total = oddSum * 1 + evenSum * 3;
  const remainder = total % 10;
  const checksum = remainder === 0 ? 0 : 10 - remainder;

  return checksum.toString();
}

export function validateGS1EAN13(barcode: string): {
  isValid: boolean;
  expectedChecksum?: string;
  actualChecksum?: string;
  message?: string;
} {
  const cleanBarcode = barcode.replace(/\s+/g, "");

  if (!/^\d+$/.test(cleanBarcode)) {
    return {
      isValid: false,
      message: "Barcode hanya boleh berisi karakter numerik angka (0-9).",
    };
  }

  if (cleanBarcode.length !== 13) {
    return {
      isValid: false,
      message: `Panjang barcode wajib tepat 13 digit (saat ini ${cleanBarcode.length} digit).`,
    };
  }

  const first12 = cleanBarcode.slice(0, 12);
  const actualChecksum = cleanBarcode.slice(12, 13);
  const expectedChecksum = calculateEAN13Checksum(first12);

  if (actualChecksum !== expectedChecksum) {
    return {
      isValid: false,
      expectedChecksum,
      actualChecksum,
      message: `Barcode GS1 EAN-13 tidak valid: digit checksum tidak cocok (seharusnya ${expectedChecksum}, terbaca ${actualChecksum}).`,
    };
  }

  return {
    isValid: true,
    expectedChecksum,
    actualChecksum,
    message: "Barcode GS1 EAN-13 valid sesuai standar Modulo-10.",
  };
}

export function calculateCubicVolumeM3(
  lengthCm: number,
  widthCm: number,
  heightCm: number
): number {
  if (lengthCm <= 0 || widthCm <= 0 || heightCm <= 0) return 0;
  const volume = (lengthCm * widthCm * heightCm) / 1000000;
  return parseFloat(volume.toFixed(4));
}

export function calculatePalletGrossWeightKg(
  cartonsPerPallet: number,
  grossWeightKg: number,
  tarePalletWeightKg: number = 20
): number {
  if (cartonsPerPallet <= 0 || grossWeightKg <= 0) return 0;
  const total = cartonsPerPallet * grossWeightKg + tarePalletWeightKg;
  return parseFloat(total.toFixed(2));
}
