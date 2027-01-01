import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { RefObject } from 'react';
import type { SpeciesRecord, TreeNode } from '../../types/species';
import {
  getAnimationTimings,
  getDepthStepSummary,
  getMaxVisibleDepth,
} from '../../utils/taxonomy';
import type { AnimationSpeed, PathComparisonResult } from '../../utils/taxonomy';
import {
  buildOrthogonalWaypoints,
  computeStageCameraFrame,
  evaluateAnimationTimeline,
  interpolateCameraFrame,
  lerp,
  samplePolylineAt,
} from '../../utils/cameraAnimation';
import type { CameraFrame, Point } from '../../utils/cameraAnimation';
import { resolveActiveStagePresentation } from '../../utils/stageCatalog';
import type { StageCatalogMap } from '../../utils/stageCatalog';
import {
  playStageChime,
  speakText,
  stopSpeaking,
} from '../../utils/soundAndSpeech';
import {
  formatPresentationNarration,
  PRIMARY_LINE,
} from './treeStyles';
import type { MeasuredEdge, TreeMode, TreeOrientation } from './treeStyles';

interface UseTreeGrowthAnimationOptions {
  scrollRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  svgLinesRef: RefObject<SVGSVGElement | null>;
  svgDotsRef: RefObject<SVGSVGElement | null>;
  root: TreeNode;
  mode: TreeMode;
  orientation: TreeOrientation;
  expandedIds: Set<string>;
  stageCatalog: StageCatalogMap;
  animationSpeed: AnimationSpeed;
  animateTrigger: number;
  userScale: number;
  comparison: PathComparisonResult | null;
  placedBySlotId: Record<string, SpeciesRecord>;
  soundEnabled: boolean;
  voiceEnabled: boolean;
}

export function useTreeGrowthAnimation({
  scrollRef,
  contentRef,
  svgLinesRef,
  svgDotsRef,
  root,
  mode,
  orientation,
  expandedIds,
  stageCatalog,
  animationSpeed,
  animateTrigger,
  userScale,
  comparison,
  placedBySlotId,
  soundEnabled,
  voiceEnabled,
}: UseTreeGrowthAnimationOptions) {
  const [localReplayCount, setLocalReplayCount] = useState(0);
  const [animPhase, setAnimPhase] = useState<'lines' | 'cards'>('cards');
  const [animStage, setAnimStage] = useState<'idle' | 'intro' | 'travel' | 'station' | 'zoomout'>('idle');
  const [animDepth, setAnimDepth] = useState(16);
  const [stationReached, setStationReached] = useState(true);
  const [justBloomed, setJustBloomed] = useState(false);
  const [viewerCollapsed, setViewerCollapsed] = useState(false);
  const [measuredEdges, setMeasuredEdges] = useState<MeasuredEdge[]>([]);

  const viewerCollapsedRef = useRef(viewerCollapsed);
  viewerCollapsedRef.current = viewerCollapsed;

  const rafRef = useRef<number | null>(null);
  const bloomTimerRef = useRef<number | null>(null);
  const elapsedUnitsRef = useRef(0);
  const animRunIdRef = useRef(0);
  const lastAnnouncedStageRef = useRef<string>('');

  const timings = useMemo(() => getAnimationTimings(animationSpeed), [animationSpeed]);
  const timingsRef = useRef(timings);
  timingsRef.current = timings;

  const maxVisibleDepth = useMemo(
    () => getMaxVisibleDepth(root, expandedIds),
    [root, expandedIds],
  );

  const stepSummary = useMemo(() => {
    if (animPhase !== 'lines') return null;
    if (animStage === 'zoomout') {
      return 'Pulling back to reveal the whole tree…';
    }
    return getDepthStepSummary(root, expandedIds, animDepth, maxVisibleDepth, mode === 'build');
  }, [animPhase, animStage, root, expandedIds, animDepth, maxVisibleDepth, mode]);

  const activeStagePresentation = useMemo(() => {
    if (animPhase !== 'lines') return null;
    return resolveActiveStagePresentation(root, expandedIds, animDepth, stageCatalog, {
      comparison,
      isBuildMode: mode === 'build',
      placedBySlotId,
    });
  }, [animPhase, root, expandedIds, animDepth, stageCatalog, comparison, mode, placedBySlotId]);

  const isSplitViewerRef = useRef(false);
  isSplitViewerRef.current = activeStagePresentation?.mode === 'split';

  // Play gentle pentatonic chime and optional voice narration on each stage arrival
  useEffect(() => {
    if (animPhase !== 'lines' || !stationReached || animStage === 'zoomout') return;
    const stageKey = `${animRunIdRef.current}:${animDepth}`;
    if (lastAnnouncedStageRef.current === stageKey) return;
    lastAnnouncedStageRef.current = stageKey;

    if (soundEnabled) {
      playStageChime(animDepth);
    }
    if (voiceEnabled && activeStagePresentation) {
      speakText(formatPresentationNarration(activeStagePresentation));
    }
  }, [animPhase, stationReached, animStage, animDepth, soundEnabled, voiceEnabled, activeStagePresentation]);

  const stopAnimLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (bloomTimerRef.current !== null) {
      window.clearTimeout(bloomTimerRef.current);
      bloomTimerRef.current = null;
    }
  }, []);

  const resetContentTransform = useCallback(
    (scale: number) => {
      const contentEl = contentRef.current;
      if (contentEl) {
        contentEl.style.transform = `scale(${scale})`;
      }
      if (scrollRef.current) {
        delete scrollRef.current.dataset.cameraScale;
      }
    },
    [contentRef, scrollRef],
  );

  const finishAnimationNow = useCallback(() => {
    stopAnimLoop();
    stopSpeaking();
    setAnimPhase('cards');
    setAnimStage('idle');
    setAnimDepth(16);
    setStationReached(true);
    setMeasuredEdges([]);
    resetContentTransform(userScale);
    setJustBloomed(true);
    bloomTimerRef.current = window.setTimeout(() => {
      setJustBloomed(false);
      bloomTimerRef.current = null;
    }, Math.min(900, timingsRef.current.bloomMs + 60));
  }, [stopAnimLoop, resetContentTransform, userScale]);

  const startLinesAnimation = useCallback(
    (targetMaxDepth: number) => {
      stopAnimLoop();
      stopSpeaking();

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || targetMaxDepth <= 0) {
        setAnimPhase('cards');
        setAnimStage('idle');
        setAnimDepth(16);
        setStationReached(true);
        setMeasuredEdges([]);
        return;
      }

      elapsedUnitsRef.current = 0;
      animRunIdRef.current += 1;
      lastAnnouncedStageRef.current = '';
      setViewerCollapsed(false);
      setJustBloomed(false);
      setAnimPhase('lines');
      setAnimStage('intro');
      setAnimDepth(0);
      setStationReached(true);
    },
    [stopAnimLoop],
  );

  const combinedTrigger = animateTrigger + localReplayCount;
  const prevTriggerRef = useRef(0);
  useEffect(() => {
    if (combinedTrigger > 0 && combinedTrigger !== prevTriggerRef.current) {
      prevTriggerRef.current = combinedTrigger;
      startLinesAnimation(maxVisibleDepth);
    }
  }, [combinedTrigger, maxVisibleDepth, startLinesAnimation]);

  useEffect(() => {
    return () => {
      stopAnimLoop();
      stopSpeaking();
    };
  }, [stopAnimLoop]);

  // Continuous 60fps zoomed-in dot-following camera + SVG line/dot animator
  useEffect(() => {
    if (animPhase !== 'lines') return;

    const scrollEl = scrollRef.current;
    const contentEl = contentRef.current;
    if (!scrollEl || !contentEl) return;

    scrollEl.scrollLeft = 0;
    scrollEl.scrollTop = 0;

    let cancelled = false;

    const measureGraph = () => {
      const contentRect = contentEl.getBoundingClientRect();
      const rawScale = contentEl.offsetWidth > 0 ? contentRect.width / contentEl.offsetWidth : 1;
      const safeScale = rawScale > 0.01 ? rawScale : 1;

      const slotEls = Array.from(contentEl.querySelectorAll<HTMLElement>('[data-dot-slot="true"]'));
      const slotMap = new Map<
        string,
        {
          id: string;
          parentId: string;
          depth: number;
          color: string;
          dimmed: boolean;
          center: Point;
          left: number;
          right: number;
          top: number;
          bottom: number;
        }
      >();
      const nodesByDepth = new Map<number, Array<{ center: Point; dimmed: boolean }>>();

      for (const el of slotEls) {
        const id = el.dataset.nodeId ?? '';
        const parentId = el.dataset.parentId ?? '';
        const depth = Number(el.dataset.animDepth ?? '0');
        const color = el.dataset.lineColor ?? PRIMARY_LINE;
        const dimmed = el.dataset.animDimmed === 'true';
        const r = el.getBoundingClientRect();
        const left = (r.left - contentRect.left) / safeScale;
        const right = (r.right - contentRect.left) / safeScale;
        const top = (r.top - contentRect.top) / safeScale;
        const bottom = (r.bottom - contentRect.top) / safeScale;
        const center = { x: (left + right) / 2, y: (top + bottom) / 2 };

        slotMap.set(id, { id, parentId, depth, color, dimmed, center, left, right, top, bottom });
        const list = nodesByDepth.get(depth) ?? [];
        list.push({ center, dimmed });
        nodesByDepth.set(depth, list);
      }

      const edges: MeasuredEdge[] = [];
      const edgesByDepth = new Map<number, MeasuredEdge[]>();

      for (const slot of slotMap.values()) {
        if (!slot.parentId) continue;
        const parent = slotMap.get(slot.parentId);
        if (!parent) continue;

        const spineCoord =
          orientation === 'horizontal'
            ? (parent.right + slot.left) / 2
            : (parent.bottom + slot.top) / 2;
        const waypoints = buildOrthogonalWaypoints(parent.center, slot.center, spineCoord, orientation);
        const fullPathD = samplePolylineAt(waypoints, 1).fullPathD;
        const trunkPathD =
          waypoints.length >= 4 && parent.color !== slot.color
            ? `M ${waypoints[0].x.toFixed(1)} ${waypoints[0].y.toFixed(1)} L ${waypoints[1].x.toFixed(1)} ${waypoints[1].y.toFixed(1)}`
            : null;
        const edge: MeasuredEdge = {
          id: `${parent.id}__${slot.id}`,
          depth: slot.depth,
          color: slot.color,
          parentColor: parent.color,
          dimmed: slot.dimmed,
          waypoints,
          fullPathD,
          trunkPathD,
        };
        edges.push(edge);
        const bucket = edgesByDepth.get(slot.depth) ?? [];
        bucket.push(edge);
        edgesByDepth.set(slot.depth, bucket);
      }

      const computedStyle = window.getComputedStyle(scrollEl);
      const padLeft = parseFloat(computedStyle.paddingLeft) || 24;
      const padTop = parseFloat(computedStyle.paddingTop) || 24;
      const vw = scrollEl.clientWidth || 800;
      const vh = scrollEl.clientHeight || 400;
      const isDesktopFloating = typeof window !== 'undefined' && window.innerWidth >= 1024;
      const fitVw = isDesktopFloating ? Math.max(360, vw - 392) : vw;

      const depthFrames = new Map<number, CameraFrame>();
      for (let d = 0; d <= maxVisibleDepth; d += 1) {
        const list = nodesByDepth.get(d) ?? [];
        const focusNodes = list.filter((n) => !n.dimmed);
        const pts = (focusNodes.length > 0 ? focusNodes : list).map((n) => n.center);
        depthFrames.set(
          d,
          computeStageCameraFrame(pts, fitVw, vh, {
            padX: 135,
            padY: 92,
            maxCloseZoom: vw < 640 ? 1.42 : 1.72,
            minScale: 0.52,
          }),
        );
      }

      const allSlots = Array.from(slotMap.values());
      const nonDimmedAll = allSlots.filter((s) => !s.dimmed);
      const overviewPts = (nonDimmedAll.length > 0 ? nonDimmedAll : allSlots).map((s) => s.center);
      const overviewFrame = computeStageCameraFrame(overviewPts, fitVw, vh, {
        padX: 110,
        padY: 64,
        maxCloseZoom: 1.0,
        minScale: 0.44,
      });

      return { edges, edgesByDepth, depthFrames, overviewFrame, padLeft, padTop, vw, vh, fitVw };
    };

    const graph = measureGraph();
    setMeasuredEdges(graph.edges);

    const applyCameraFrame = (frame: CameraFrame) => {
      const desktopFloating =
        typeof window !== 'undefined' && window.innerWidth >= 1024 && !viewerCollapsedRef.current;
      const rightReserve = desktopFloating ? (isSplitViewerRef.current ? 392 : 328) : 0;
      const unobstructedCenterX = (graph.vw - rightReserve) / 2;
      const camX = unobstructedCenterX - graph.padLeft - frame.focusX * frame.scale;
      const camY = graph.vh / 2 - graph.padTop - frame.focusY * frame.scale;
      contentEl.style.transform = `translate3d(${camX.toFixed(2)}px, ${camY.toFixed(2)}px, 0) scale(${frame.scale.toFixed(4)})`;
      scrollEl.dataset.cameraScale = frame.scale.toFixed(2);
    };

    const initialFrame = graph.depthFrames.get(0) ?? graph.overviewFrame;
    applyCameraFrame(initialFrame);

    let lastTime = performance.now();
    let lastStage: 'intro' | 'travel' | 'station' | 'zoomout' = 'intro';
    let lastDepth = 0;
    let lastStationReached = true;

    const tick = (now: number) => {
      if (cancelled) return;
      const dtMs = Math.min(64, Math.max(0, now - lastTime));
      lastTime = now;

      const stepMs = Math.max(120, timingsRef.current.stepMs);
      elapsedUnitsRef.current += dtMs / stepMs;

      const snap = evaluateAnimationTimeline(elapsedUnitsRef.current, maxVisibleDepth);

      if (snap.stage === 'done') {
        finishAnimationNow();
        return;
      }

      if (snap.activeDepth !== lastDepth) {
        lastDepth = snap.activeDepth;
        setAnimDepth(snap.activeDepth);
      }
      if (snap.stationReached !== lastStationReached) {
        lastStationReached = snap.stationReached;
        setStationReached(snap.stationReached);
      }
      if (snap.stage !== lastStage) {
        lastStage = snap.stage;
        setAnimStage(snap.stage);
      }

      if (snap.stage === 'intro') {
        applyCameraFrame(graph.depthFrames.get(0) ?? graph.overviewFrame);
      } else if (snap.stage === 'travel') {
        const activeEdges = graph.edgesByDepth.get(snap.activeDepth) ?? [];
        const focusDotPoints: Point[] = [];
        const fallbackDotPoints: Point[] = [];

        const linesSvg = svgLinesRef.current;
        const dotsSvg = svgDotsRef.current;

        for (const edge of activeEdges) {
          const sample = samplePolylineAt(edge.waypoints, snap.travelProgress);

          if (linesSvg) {
            const pathEl = linesSvg.querySelector<SVGPathElement>(
              `[data-travel-edge="${CSS.escape(edge.id)}"]`,
            );
            if (pathEl) {
              pathEl.setAttribute('d', sample.partialPathD);
            }
          }

          if (dotsSvg) {
            const dotEl = dotsSvg.querySelector<SVGGElement>(
              `[data-travel-dot="${CSS.escape(edge.id)}"]`,
            );
            if (dotEl) {
              dotEl.setAttribute(
                'transform',
                `translate(${sample.point.x.toFixed(1)}, ${sample.point.y.toFixed(1)})`,
              );
            }
          }

          fallbackDotPoints.push(sample.point);
          if (!edge.dimmed) {
            focusDotPoints.push(sample.point);
          }
        }

        const trackedPoints = focusDotPoints.length > 0 ? focusDotPoints : fallbackDotPoints;
        const prevFrame = graph.depthFrames.get(Math.max(0, snap.activeDepth - 1)) ?? initialFrame;
        const nextFrame = graph.depthFrames.get(snap.activeDepth) ?? prevFrame;

        if (trackedPoints.length > 0) {
          const liveFit = computeStageCameraFrame(trackedPoints, graph.fitVw, graph.vh, {
            padX: 135,
            padY: 92,
            maxCloseZoom: graph.vw < 640 ? 1.42 : 1.72,
            minScale: 0.52,
          });
          const blendedScale = Math.min(
            liveFit.scale,
            lerp(prevFrame.scale, nextFrame.scale, snap.travelProgress),
          );
          applyCameraFrame({
            focusX: liveFit.focusX,
            focusY: liveFit.focusY,
            scale: blendedScale,
          });
        } else {
          applyCameraFrame(interpolateCameraFrame(prevFrame, nextFrame, snap.travelProgress));
        }
      } else if (snap.stage === 'station') {
        applyCameraFrame(graph.depthFrames.get(snap.activeDepth) ?? graph.overviewFrame);
      } else if (snap.stage === 'zoomout') {
        const finalStageFrame = graph.depthFrames.get(maxVisibleDepth) ?? graph.overviewFrame;
        applyCameraFrame(
          interpolateCameraFrame(finalStageFrame, graph.overviewFrame, snap.zoomOutProgress),
        );
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [
    scrollRef,
    contentRef,
    svgLinesRef,
    svgDotsRef,
    animPhase,
    orientation,
    root,
    expandedIds,
    comparison,
    mode,
    maxVisibleDepth,
    finishAnimationNow,
  ]);

  const replayJourney = useCallback(() => {
    setLocalReplayCount((c) => c + 1);
  }, []);

  const toggleViewerCollapsed = useCallback(() => {
    setViewerCollapsed((prev) => !prev);
  }, []);

  return {
    animPhase,
    animStage,
    animDepth,
    stationReached,
    justBloomed,
    viewerCollapsed,
    toggleViewerCollapsed,
    measuredEdges,
    maxVisibleDepth,
    stepSummary,
    activeStagePresentation,
    replayJourney,
    finishAnimationNow,
  };
}
