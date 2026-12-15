// Barcodes on game boxes are GTINs: EAN-13 (most of the world), UPC-A (12 digits, North America) or
// EAN-8 (small packs). The last digit is a check digit

function hasValidCheckDigit(digits: string) {
  // From the right, excluding the check digit, digits are weighted 3, 1, 3, 1…
  let sum = 0;
  for (let index = digits.length - 2, weight = 3; index >= 0; index--, weight = 4 - weight) {
    sum += Number(digits[index]) * weight;
  }

  return (10 - (sum % 10)) % 10 === Number(digits.at(-1));
}

/**
 * Returns the barcode in the form to look up, or undefined if it isn't a valid EAN-13, UPC-A or
 * EAN-8.
 *
 * A UPC-A code is also an EAN-13 with a leading 0, and some scanners (expo-camera on iOS) report it
 * that way. Lookups can treat the two forms differently (GameUPC only had a confirmed match for the
 * 12-digit form), so a 13-digit code starting with 0 becomes UPC-A.
 */
export function normalizeBarcode(barcode: string): string | undefined {
  const digits = barcode.replace(/[\s-]/g, "");

  if (!/^(\d{8}|\d{12}|\d{13})$/.test(digits) || !hasValidCheckDigit(digits)) {
    return undefined;
  }

  return digits.length === 13 && digits.startsWith("0") ? digits.slice(1) : digits;
}
