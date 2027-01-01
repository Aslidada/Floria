export interface TouchPoint {
  x: number;
  y: number;
}

export const MIN_TREE_ZOOM = 50;
export const MAX_TREE_ZOOM = 150;

/**
 * Picks a comfortable starting zoom so phones immediately see multiple tree
 * columns (Life -> Animal Kingdom -> Phyla) without clipping off the right edge.
 */
export function getDefaultInitialZoom(viewportWidth: number): number {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) return 100;
  if (viewportWidth < 640) return 75;
  if (viewportWidth < 1024) return 90;
  return 100;
}

/**
 * Euclidean distance between two touch points.
 */
export function getTouchDistance(a: TouchPoint, b: TouchPoint): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.hypot(dx, dy);
}

/**
 * Converts a two-finger pinch ratio into a clamped integer zoom percentage.
 */
export function computePinchZoom(
  initialZoom: number,
  startDistance: number,
  currentDistance: number,
  minZoom = MIN_TREE_ZOOM,
  maxZoom = MAX_TREE_ZOOM,
): number {
  if (
    !Number.isFinite(initialZoom) ||
    !Number.isFinite(startDistance) ||
    !Number.isFinite(currentDistance) ||
    startDistance <= 0 ||
    currentDistance <= 0
  ) {
    return clampZoom(initialZoom, minZoom, maxZoom);
  }
  const ratio = currentDistance / startDistance;
  const nextZoom = Math.round(initialZoom * ratio);
  return clampZoom(nextZoom, minZoom, maxZoom);
}

/**
 * Computes a zoom percentage that comfortably fits the rendered tree content
 * inside the visible scroll viewport with breathing room.
 */
export function computeFitZoom(
  contentWidth: number,
  contentHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  minZoom = MIN_TREE_ZOOM,
  maxZoom = 110,
): number {
  if (
    !Number.isFinite(contentWidth) ||
    !Number.isFinite(contentHeight) ||
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(viewportHeight) ||
    contentWidth <= 0 ||
    contentHeight <= 0 ||
    viewportWidth <= 0 ||
    viewportHeight <= 0
  ) {
    return 100;
  }

  const usableW = Math.max(120, viewportWidth - 32);
  const usableH = Math.max(120, viewportHeight - 32);
  const scaleX = usableW / contentWidth;
  const scaleY = usableH / contentHeight;
  const fitScale = Math.min(scaleX, scaleY);
  const pct = Math.round((fitScale * 100) / 5) * 5;
  return clampZoom(pct, minZoom, maxZoom);
}

export function clampZoom(
  value: number,
  minZoom = MIN_TREE_ZOOM,
  maxZoom = MAX_TREE_ZOOM,
): number {
  if (!Number.isFinite(value)) return 100;
  return Math.max(minZoom, Math.min(maxZoom, Math.round(value)));
}
