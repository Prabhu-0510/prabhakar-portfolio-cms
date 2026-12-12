export type ViewerFitMode = 'fit-page' | 'fit-width';

export const VIEWER_MIN_ZOOM = 0.6;
export const VIEWER_MAX_ZOOM = 2.4;
export const VIEWER_ZOOM_STEP = 0.2;

export interface PageScaleInput {
  naturalWidth: number;
  naturalHeight: number;
  containerWidth: number;
  containerHeight: number;
  fitMode: ViewerFitMode;
  zoom: number;
  paddingX?: number;
  paddingY?: number;
}

export interface ComputedPageDimensions {
  baseScale: number;
  effectiveScale: number;
  drawWidth: number;
  drawHeight: number;
}

const MIN_CONTENT_DIM = 140;
const MIN_SCALE = 0.2;
const MAX_SCALE = 4.0;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes responsive scale and CSS pixel dimensions for a PDF page or image
 * while preserving the original aspect ratio and avoiding clipping in fit-page mode.
 */
export function computeResponsivePageDimensions({
  naturalWidth,
  naturalHeight,
  containerWidth,
  containerHeight,
  fitMode,
  zoom,
  paddingX = 32,
  paddingY = 32,
}: PageScaleInput): ComputedPageDimensions {
  const safeNatW = Math.max(1, naturalWidth);
  const safeNatH = Math.max(1, naturalHeight);
  const availW = Math.max(MIN_CONTENT_DIM, containerWidth - paddingX);
  const availH = Math.max(MIN_CONTENT_DIM, containerHeight - paddingY);

  const widthScale = availW / safeNatW;
  const heightScale = availH / safeNatH;

  const rawBaseScale =
    fitMode === 'fit-width' ? widthScale : Math.min(widthScale, heightScale);
  const baseScale = clamp(rawBaseScale, MIN_SCALE, MAX_SCALE);
  const effectiveScale = clamp(baseScale * zoom, MIN_SCALE, MAX_SCALE * 1.5);

  return {
    baseScale,
    effectiveScale,
    drawWidth: Math.max(1, Math.floor(safeNatW * effectiveScale)),
    drawHeight: Math.max(1, Math.floor(safeNatH * effectiveScale)),
  };
}

/**
 * Dynamically measures the bottom edge of any visible fixed/sticky top header
 * so the document viewer never overlaps or renders behind navigation bars.
 */
export function measureTopHeaderOffset(isFullscreen: boolean): number {
  if (isFullscreen || typeof document === 'undefined' || typeof window === 'undefined') {
    return 0;
  }

  const header = document.querySelector('header');
  if (!header) return 0;

  const styles = window.getComputedStyle(header);
  if (styles.display === 'none' || styles.visibility === 'hidden') {
    return 0;
  }

  const isPinnedTop = styles.position === 'fixed' || styles.position === 'sticky';
  if (!isPinnedTop) return 0;

  const rect = header.getBoundingClientRect();
  if (rect.height <= 0 || rect.bottom <= 0 || rect.top > 8) {
    return 0;
  }

  return Math.ceil(rect.bottom);
}
