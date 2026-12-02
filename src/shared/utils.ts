/**
 * Shared utility functions for the PanierClair extension
 */

const BARCODE_PATTERN = /^\d{8,14}$/;
const SCORE_PATTERN = /^(?:[a-e]|a\+|[1-4]|unknown|na|not-applicable)$/i;

/** Retail barcodes used by the supported stores are 8 to 14 digits. */
export function isValidBarcode(barcode: string): boolean {
  return typeof barcode === 'string' && BARCODE_PATTERN.test(barcode);
}

/** Keep only score tokens that the extension knows how to render. */
export function sanitizeScore(score: string): string {
  const value = (score ?? '').trim().toLowerCase();
  return SCORE_PATTERN.test(value) ? value : 'unknown';
}

/**
 * Function to extract the barcode from the URL (for simple cases)
 */
export function extractBarcodeFromURL(url: string): string | null {
  const match = url.match(/\/(\d+)$/);
  return match ? match[1] : null;
}

/**
 * Function to extract barcode from Carrefour-style URLs (ends with -<digits>)
 */
export function extractBarcodeFromCarrefourURL(url: string): string | null {
  const cleanUrl = url.split('?')[0].split('#')[0];
  const match = cleanUrl.match(/-(\d{8,14})$/);
  return match ? match[1] : null;
}

/**
 * Utility function for debouncing
 */
export function debounce<T extends (...args: unknown[]) => void>(func: T, delay: number): T {
  let timer: NodeJS.Timeout | null = null;
  return ((...args: Parameters<T>) => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  }) as T;
}

type Variant = 'full' | 'icon';

/**
 * Function to get Nutri-Score image path
 */
export function getNutriScoreImagePath(score: string, variant: Variant = 'full'): string {
  const normalizedScore = score.toUpperCase();

  if (normalizedScore === 'UNKNOWN' || normalizedScore === 'NA') {
    // Use same unknown asset for both variants if no icon exists
    return chrome.runtime.getURL('assets/nutriscore/nutriscore-unknown.svg');
  }
  if (normalizedScore === 'NOT-APPLICABLE') {
    return chrome.runtime.getURL('assets/nutriscore/nutriscore-not-applicable.svg');
  }

  // For icons, we append '-icon' before .svg (if such assets exist)
  const baseName = `nutriscore-${normalizedScore.toLowerCase()}`;
  const fileName = variant === 'icon' ? `${baseName}-icon.svg` : `${baseName}.svg`;
  return chrome.runtime.getURL(`assets/nutriscore/${fileName}`);
}

/**
 * Function to get Eco-Score image path
 */
export function getEcoScoreImagePath(score: string, variant: Variant = 'full'): string {
  const normalizedScore = score.toUpperCase();

  if (normalizedScore === 'UNKNOWN' || normalizedScore === 'NA') {
    return chrome.runtime.getURL('assets/ecoscore/green-score-unknown.svg');
  }
  if (normalizedScore === 'NOT-APPLICABLE') {
    return chrome.runtime.getURL('assets/ecoscore/green-score-not-applicable.svg');
  }

  // Special case for A+ (full: green-score-a-plus.svg, icon: green-score-a-icon.svg)
  if (normalizedScore === 'A+') {
    const fileName = variant === 'icon' ? 'green-score-a-icon.svg' : 'green-score-a-plus.svg';
    return chrome.runtime.getURL(`assets/ecoscore/${fileName}`);
  }

  // Normal cases: append '-icon' for icon variant
  const base = `green-score-${normalizedScore.toLowerCase()}`;
  const fileName = variant === 'icon' ? `${base}-icon.svg` : `${base}.svg`;
  return chrome.runtime.getURL(`assets/ecoscore/${fileName}`);
}

/**
 * Function to get NOVA group image path
 */
export function getNovaGroupImagePath(score: string, variant: Variant = 'full'): string {
  const normalizedScore = score.toUpperCase();

  if (normalizedScore === 'UNKNOWN' || normalizedScore === 'NA') {
    return chrome.runtime.getURL('assets/nova/nova-group-unknown.svg');
  }
  if (normalizedScore === 'NOT-APPLICABLE') {
    return chrome.runtime.getURL('assets/nova/nova-group-not-applicable.svg');
  }

  const baseName = `nova-group-${normalizedScore.toLowerCase()}`;
  const fileName = variant === 'icon' ? `${baseName}-icon.svg` : `${baseName}.svg`;
  return chrome.runtime.getURL(`assets/nova/${fileName}`);
}

/**
 * Function to get score display with image
 * Accepts optional variant to request icon-sized assets and adjusts height accordingly.
 */
export function getScoreDisplay(score: string, scoreType: 'nutri' | 'eco' | 'nova', variant: Variant = 'full'): string {
  const safeScore = sanitizeScore(score);
  let imagePath: string;
  switch (scoreType) {
    case 'eco':
      imagePath = getEcoScoreImagePath(safeScore, variant);
      break;
    case 'nova':
      imagePath = getNovaGroupImagePath(safeScore, variant);
      break;
    case 'nutri':
    default:
      imagePath = getNutriScoreImagePath(safeScore, variant);
  }

  const height = variant === 'icon' ? 24 : 50; // icon smaller by default
  return `<img src="${imagePath}" alt="${safeScore.toUpperCase()} Score" style="height: ${height}px; vertical-align: middle;" />`;
}

/**
 * Create OpenFoodFacts URL for a given barcode
 */
export function createOpenFoodFactsURL(barcode: string): string {
  if (!isValidBarcode(barcode)) {
    return 'https://fr.openfoodfacts.org/';
  }
  return `https://fr.openfoodfacts.org/produit/${barcode}`;
}
