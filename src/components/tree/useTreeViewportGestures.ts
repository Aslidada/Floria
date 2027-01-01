import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent, RefObject, TouchEvent } from 'react';
import type { SpeciesRecord, TreeNode } from '../../types/species';
import type { PathComparisonResult } from '../../utils/taxonomy';
import {
  computeFitZoom,
  computePinchZoom,
  getTouchDistance,
} from '../../utils/touchZoom';
import type { TreeMode, TreeOrientation } from './treeStyles';

interface UseTreeViewportGesturesOptions {
  scrollRef: RefObject<HTMLDivElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
  root: TreeNode;
  mode: TreeMode;
  orientation: TreeOrientation;
  expandedIds: Set<string>;
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  animPhase: 'lines' | 'cards';
  comparison: PathComparisonResult | null;
  focusedSpeciesId: string | null;
  placedBySlotId: Record<string, SpeciesRecord>;
}

export function useTreeViewportGestures({
  scrollRef,
  contentRef,
  root,
  mode,
  orientation,
  expandedIds,
  zoom,
  onZoomChange,
  animPhase,
  comparison,
  focusedSpeciesId,
  placedBySlotId,
}: UseTreeViewportGesturesOptions) {
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragOriginRef = useRef<{ x: number; y: number; scrollLeft: number; scrollTop: number } | null>(null);
  const pinchStateRef = useRef<{ startDistance: number; startZoom: number } | null>(null);

  // Measure unscaled tree content dimensions for zoomed scroll bounds and Fit calculation
  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const updateSize = () => {
      setContentSize({
        width: el.offsetWidth,
        height: el.offsetHeight,
      });
    };
    updateSize();

    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [contentRef, root, expandedIds, mode, orientation]);

  // Smoothly center the shared split node in view once full cards are shown
  useEffect(() => {
    if (!comparison || animPhase === 'lines') return;
    const container = scrollRef.current;
    if (!container) return;

    const frame = window.requestAnimationFrame(() => {
      const targetId = comparison.deepestSharedNode.id;
      const escapedId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(targetId) : targetId;
      const nodeEl = container.querySelector<HTMLElement>(`[data-node-id="${escapedId}"]`);
      if (!nodeEl) return;

      const containerRect = container.getBoundingClientRect();
      const nodeRect = nodeEl.getBoundingClientRect();
      const targetTop =
        container.scrollTop +
        (nodeRect.top - containerRect.top) -
        (orientation === 'vertical' ? containerRect.height * 0.3 : containerRect.height / 2) +
        nodeRect.height / 2;
      const targetLeft =
        container.scrollLeft +
        (nodeRect.left - containerRect.left) -
        (orientation === 'vertical' ? containerRect.width / 2 : containerRect.width * 0.25) +
        (orientation === 'vertical' ? nodeRect.width / 2 : 0);

      container.scrollTo({
        top: Math.max(0, targetTop),
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [scrollRef, comparison, orientation, root, animPhase]);

  // Smoothly center a single focused species in view when tracing from the Field Guide
  useEffect(() => {
    if (!focusedSpeciesId || comparison || animPhase === 'lines') return;
    const container = scrollRef.current;
    if (!container) return;

    const frame = window.requestAnimationFrame(() => {
      const targetId = `species:${focusedSpeciesId}`;
      const escapedId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(targetId) : targetId;
      const nodeEl = container.querySelector<HTMLElement>(`[data-node-id="${escapedId}"]`);
      if (!nodeEl) return;

      const containerRect = container.getBoundingClientRect();
      const nodeRect = nodeEl.getBoundingClientRect();
      const targetTop =
        container.scrollTop +
        (nodeRect.top - containerRect.top) -
        containerRect.height / 2 +
        nodeRect.height / 2;
      const targetLeft =
        container.scrollLeft +
        (nodeRect.left - containerRect.left) -
        containerRect.width * 0.65 +
        nodeRect.width / 2;

      container.scrollTo({
        top: Math.max(0, targetTop),
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [scrollRef, focusedSpeciesId, comparison, orientation, root, animPhase]);

  // Keep the root node cleanly centered in view on initial load / reset / new Build round / orientation switch
  const exploreResetSignal = mode === 'explore' ? expandedIds.size : 0;
  const isBuildEmpty = Object.keys(placedBySlotId).length === 0;

  useEffect(() => {
    if (comparison || focusedSpeciesId || animPhase === 'lines') return;
    if (mode === 'explore' && orientation === 'horizontal' && expandedIds.size > 2) return;
    if (mode === 'build' && !isBuildEmpty) return;
    const container = scrollRef.current;
    if (!container) return;

    const frame = window.requestAnimationFrame(() => {
      const rootEl = container.querySelector<HTMLElement>('[data-node-id="root"]');
      if (!rootEl) return;
      const containerRect = container.getBoundingClientRect();
      const rootRect = rootEl.getBoundingClientRect();

      if (orientation === 'vertical') {
        const targetLeft =
          container.scrollLeft +
          (rootRect.left - containerRect.left) -
          containerRect.width / 2 +
          rootRect.width / 2;

        container.scrollTo({
          top: 0,
          left: Math.max(0, targetLeft),
          behavior: 'auto',
        });
      } else {
        const targetTop =
          container.scrollTop +
          (rootRect.top - containerRect.top) -
          containerRect.height / 2 +
          rootRect.height / 2;

        container.scrollTo({
          top: Math.max(0, targetTop),
          left: 0,
          behavior: 'auto',
        });
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [
    scrollRef,
    mode,
    orientation,
    root,
    comparison,
    focusedSpeciesId,
    animPhase,
    exploreResetSignal,
    isBuildEmpty,
  ]);

  const focusAndScrollNode = useCallback(
    (nodeId: string) => {
      const container = scrollRef.current;
      if (!container) return;
      const escapedId = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(nodeId) : nodeId;
      const el = container.querySelector<HTMLElement>(`[data-node-id="${escapedId}"]`);
      if (!el) return;

      el.focus({ preventScroll: true });

      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const margin = 44;

      let nextLeft = container.scrollLeft;
      let nextTop = container.scrollTop;

      if (elRect.left < containerRect.left + margin) {
        nextLeft -= containerRect.left + margin - elRect.left;
      } else if (elRect.right > containerRect.right - margin) {
        nextLeft += elRect.right - (containerRect.right - margin);
      }

      if (elRect.top < containerRect.top + margin) {
        nextTop -= containerRect.top + margin - elRect.top;
      } else if (elRect.bottom > containerRect.bottom - margin) {
        nextTop += elRect.bottom - (containerRect.bottom - margin);
      }

      if (nextLeft !== container.scrollLeft || nextTop !== container.scrollTop) {
        container.scrollTo({
          left: Math.max(0, nextLeft),
          top: Math.max(0, nextTop),
          behavior: 'smooth',
        });
      }
    },
    [scrollRef],
  );

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, select, input, a, [draggable="true"]')) return;
    const container = scrollRef.current;
    if (!container) return;

    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      scrollLeft: container.scrollLeft,
      scrollTop: container.scrollTop,
    };
    setIsDragging(true);
    container.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOriginRef.current || !scrollRef.current) return;
    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    scrollRef.current.scrollLeft = dragOriginRef.current.scrollLeft - dx;
    scrollRef.current.scrollTop = dragOriginRef.current.scrollTop - dy;
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    setIsDragging(false);
    dragOriginRef.current = null;
    if (scrollRef.current?.hasPointerCapture(e.pointerId)) {
      scrollRef.current.releasePointerCapture(e.pointerId);
    }
  };

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && animPhase !== 'lines') {
      const dist = getTouchDistance(
        { x: e.touches[0].clientX, y: e.touches[0].clientY },
        { x: e.touches[1].clientX, y: e.touches[1].clientY },
      );
      if (dist > 0) {
        pinchStateRef.current = { startDistance: dist, startZoom: zoom };
      }
    }
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 2 || !pinchStateRef.current || animPhase === 'lines') return;
    const dist = getTouchDistance(
      { x: e.touches[0].clientX, y: e.touches[0].clientY },
      { x: e.touches[1].clientX, y: e.touches[1].clientY },
    );
    const nextZoom = computePinchZoom(
      pinchStateRef.current.startZoom,
      pinchStateRef.current.startDistance,
      dist,
    );
    if (nextZoom !== zoom) {
      onZoomChange(nextZoom);
    }
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      pinchStateRef.current = null;
    }
  };

  const handleZoomOut = () => onZoomChange(Math.max(50, zoom - 10));
  const handleZoomIn = () => onZoomChange(Math.min(150, zoom + 10));
  const handleZoomReset = () => onZoomChange(100);
  const handleZoomFit = () => {
    const container = scrollRef.current;
    if (!container || contentSize.width <= 0 || contentSize.height <= 0) {
      onZoomChange(100);
      return;
    }
    const fitPct = computeFitZoom(
      contentSize.width,
      contentSize.height,
      container.clientWidth,
      container.clientHeight,
    );
    onZoomChange(fitPct);
    window.requestAnimationFrame(() => {
      const rootEl = container.querySelector<HTMLElement>('[data-node-id="root"]');
      if (!rootEl) return;
      const cRect = container.getBoundingClientRect();
      const rRect = rootEl.getBoundingClientRect();
      const targetTop =
        container.scrollTop + (rRect.top - cRect.top) - cRect.height / 2 + rRect.height / 2;
      container.scrollTo({
        top: Math.max(0, targetTop),
        left: 0,
        behavior: 'smooth',
      });
    });
  };

  return {
    contentSize,
    isDragging,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    handleZoomOut,
    handleZoomIn,
    handleZoomReset,
    handleZoomFit,
    focusAndScrollNode,
  };
}
