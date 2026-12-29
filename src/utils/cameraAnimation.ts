export interface Point {
  x: number;
  y: number;
}

export interface CameraFrame {
  focusX: number;
  focusY: number;
  scale: number;
}

export interface PolylineSample {
  point: Point;
  partialPathD: string;
  fullPathD: string;
}

export type AnimationTimelineStage = 'intro' | 'travel' | 'station' | 'zoomout' | 'done';

export interface TimelineSnapshot {
  stage: AnimationTimelineStage;
  activeDepth: number;
  /** 0..1 eased progress along the edge entering activeDepth */
  travelProgress: number;
  /** True once the glowing dot has landed on activeDepth's station */
  stationReached: boolean;
  /** 0..1 eased progress of the final panoramic zoom-out */
  zoomOutProgress: number;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Builds the exact orthogonal connector polyline between a parent dot and child dot
 * via the shared spine coordinate (X in horizontal layout, Y in vertical layout).
 */
export function buildOrthogonalWaypoints(
  from: Point,
  to: Point,
  spineCoord: number,
  orientation: 'horizontal' | 'vertical',
): Point[] {
  if (orientation === 'horizontal') {
    if (Math.abs(from.y - to.y) < 0.5) {
      return [from, to];
    }
    return [
      from,
      { x: spineCoord, y: from.y },
      { x: spineCoord, y: to.y },
      to,
    ];
  }

  if (Math.abs(from.x - to.x) < 0.5) {
    return [from, to];
  }
  return [
    from,
    { x: from.x, y: spineCoord },
    { x: to.x, y: spineCoord },
    to,
  ];
}

function pointsToSvgPath(points: Point[]): string {
  if (points.length === 0) return '';
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 1; i < points.length; i += 1) {
    d += ` L ${points[i].x.toFixed(1)} ${points[i].y.toFixed(1)}`;
  }
  return d;
}

/**
 * Samples a polyline at normalized arc-length progress t in [0, 1],
 * returning the exact point for the traveling dot plus the partial SVG path drawn behind it.
 */
export function samplePolylineAt(waypoints: Point[], progress: number): PolylineSample {
  if (waypoints.length === 0) {
    return { point: { x: 0, y: 0 }, partialPathD: '', fullPathD: '' };
  }
  const fullPathD = pointsToSvgPath(waypoints);
  if (waypoints.length === 1) {
    return { point: waypoints[0], partialPathD: fullPathD, fullPathD };
  }

  const clampedT = clamp(progress, 0, 1);
  if (clampedT <= 0) {
    const start = waypoints[0];
    return {
      point: start,
      partialPathD: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)}`,
      fullPathD,
    };
  }
  if (clampedT >= 1) {
    return {
      point: waypoints[waypoints.length - 1],
      partialPathD: fullPathD,
      fullPathD,
    };
  }

  const segmentLengths: number[] = [];
  let totalLength = 0;
  for (let i = 1; i < waypoints.length; i += 1) {
    const dx = waypoints[i].x - waypoints[i - 1].x;
    const dy = waypoints[i].y - waypoints[i - 1].y;
    const len = Math.hypot(dx, dy);
    segmentLengths.push(len);
    totalLength += len;
  }

  if (totalLength < 0.001) {
    return { point: waypoints[waypoints.length - 1], partialPathD: fullPathD, fullPathD };
  }

  const targetDist = totalLength * clampedT;
  let traversed = 0;
  const partialPoints: Point[] = [waypoints[0]];

  for (let i = 0; i < segmentLengths.length; i += 1) {
    const segLen = segmentLengths[i];
    const start = waypoints[i];
    const end = waypoints[i + 1];

    if (traversed + segLen >= targetDist) {
      const localT = segLen > 0 ? (targetDist - traversed) / segLen : 1;
      const point = {
        x: lerp(start.x, end.x, localT),
        y: lerp(start.y, end.y, localT),
      };
      partialPoints.push(point);
      return {
        point,
        partialPathD: pointsToSvgPath(partialPoints),
        fullPathD,
      };
    }

    partialPoints.push(end);
    traversed += segLen;
  }

  return {
    point: waypoints[waypoints.length - 1],
    partialPathD: fullPathD,
    fullPathD,
  };
}

/**
 * Computes a zoomed-in camera target (focusX, focusY, scale) that centers the given
 * active points while guaranteeing all of them plus their rank/name badge padding
 * remain clearly visible inside the viewport.
 */
export function computeStageCameraFrame(
  points: Point[],
  viewportW: number,
  viewportH: number,
  options?: {
    padX?: number;
    padY?: number;
    maxCloseZoom?: number;
    minScale?: number;
  },
): CameraFrame {
  const padX = options?.padX ?? 145;
  const padY = options?.padY ?? 90;
  const maxCloseZoom = options?.maxCloseZoom ?? (viewportW < 640 ? 1.4 : 1.72);
  const minScale = options?.minScale ?? 0.52;

  if (points.length === 0) {
    return { focusX: viewportW / 2, focusY: viewportH / 2, scale: 1 };
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const focusX = (minX + maxX) / 2;
  const focusY = (minY + maxY) / 2;
  const spanW = Math.max(1, maxX - minX + padX * 2);
  const spanH = Math.max(1, maxY - minY + padY * 2);

  const availW = Math.max(200, viewportW - 32);
  const availH = Math.max(180, viewportH - 32);
  const fitScale = Math.min(availW / spanW, availH / spanH);

  return {
    focusX,
    focusY,
    scale: Number(clamp(fitScale, minScale, maxCloseZoom).toFixed(3)),
  };
}

export function interpolateCameraFrame(a: CameraFrame, b: CameraFrame, t: number): CameraFrame {
  const k = clamp(t, 0, 1);
  return {
    focusX: lerp(a.focusX, b.focusX, k),
    focusY: lerp(a.focusY, b.focusY, k),
    scale: lerp(a.scale, b.scale, k),
  };
}

/**
 * Evaluates the continuous animation timeline (measured in "step units" where 1.0 = one rank step).
 * Separating step units from wall-clock ms lets speed changes apply smoothly live mid-animation.
 */
export function evaluateAnimationTimeline(
  elapsedStepUnits: number,
  maxDepth: number,
  ratios?: {
    introUnits?: number;
    travelFraction?: number;
    preZoomHoldUnits?: number;
    zoomOutMoveUnits?: number;
    zoomOutHoldUnits?: number;
  },
): TimelineSnapshot {
  const introUnits = ratios?.introUnits ?? 0.55;
  const travelFraction = ratios?.travelFraction ?? 0.64;
  const preZoomHoldUnits = ratios?.preZoomHoldUnits ?? 0.72;
  const zoomOutMoveUnits = ratios?.zoomOutMoveUnits ?? 0.85;
  const zoomOutHoldUnits = ratios?.zoomOutHoldUnits ?? 0.68;

  if (maxDepth <= 0) {
    return {
      stage: 'done',
      activeDepth: 0,
      travelProgress: 1,
      stationReached: true,
      zoomOutProgress: 1,
    };
  }

  const t = Math.max(0, elapsedStepUnits);

  if (t < introUnits) {
    return {
      stage: 'intro',
      activeDepth: 0,
      travelProgress: 1,
      stationReached: true,
      zoomOutProgress: 0,
    };
  }

  const stepsEnd = introUnits + maxDepth;
  if (t < stepsEnd) {
    const stepOffset = t - introUnits;
    const stepIdx = Math.min(maxDepth - 1, Math.floor(stepOffset));
    const localU = stepOffset - stepIdx;
    const targetDepth = stepIdx + 1;

    if (localU < travelFraction) {
      return {
        stage: 'travel',
        activeDepth: targetDepth,
        travelProgress: easeInOutCubic(localU / travelFraction),
        stationReached: false,
        zoomOutProgress: 0,
      };
    }

    return {
      stage: 'station',
      activeDepth: targetDepth,
      travelProgress: 1,
      stationReached: true,
      zoomOutProgress: 0,
    };
  }

  const preZoomEnd = stepsEnd + preZoomHoldUnits;
  if (t < preZoomEnd) {
    return {
      stage: 'station',
      activeDepth: maxDepth,
      travelProgress: 1,
      stationReached: true,
      zoomOutProgress: 0,
    };
  }

  const zoomOutMoveEnd = preZoomEnd + zoomOutMoveUnits;
  if (t < zoomOutMoveEnd) {
    const u = (t - preZoomEnd) / Math.max(0.01, zoomOutMoveUnits);
    return {
      stage: 'zoomout',
      activeDepth: maxDepth,
      travelProgress: 1,
      stationReached: true,
      zoomOutProgress: easeInOutCubic(u),
    };
  }

  const zoomOutHoldEnd = zoomOutMoveEnd + zoomOutHoldUnits;
  if (t < zoomOutHoldEnd) {
    return {
      stage: 'zoomout',
      activeDepth: maxDepth,
      travelProgress: 1,
      stationReached: true,
      zoomOutProgress: 1,
    };
  }

  return {
    stage: 'done',
    activeDepth: maxDepth,
    travelProgress: 1,
    stationReached: true,
    zoomOutProgress: 1,
  };
}
