import type { RefObject } from 'react';
import type { MeasuredEdge } from './treeStyles';

interface TreeAnimationLinesOverlayProps {
  svgRef: RefObject<SVGSVGElement | null>;
  measuredEdges: MeasuredEdge[];
  contentWidth: number;
  contentHeight: number;
  animDepth: number;
  animStage: 'idle' | 'intro' | 'travel' | 'station' | 'zoomout';
  stationReached: boolean;
}

export function TreeAnimationLinesOverlay({
  svgRef,
  measuredEdges,
  contentWidth,
  contentHeight,
  animDepth,
  animStage,
  stationReached,
}: TreeAnimationLinesOverlayProps) {
  if (measuredEdges.length === 0) return null;

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute inset-0 z-0 overflow-visible"
      width={Math.max(1, contentWidth)}
      height={Math.max(1, contentHeight)}
      aria-hidden="true"
    >
      {measuredEdges.map((edge) => {
        const isCompleted =
          edge.depth < animDepth || (edge.depth === animDepth && stationReached);
        if (isCompleted) {
          return (
            <path
              key={edge.id}
              d={edge.fullPathD}
              fill="none"
              stroke={edge.color}
              strokeWidth={3.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={edge.dimmed ? 0.25 : 1}
            />
          );
        }
        if (animStage === 'travel' && edge.depth === animDepth) {
          const startPt = edge.waypoints[0];
          return (
            <path
              key={edge.id}
              data-travel-edge={edge.id}
              d={`M ${startPt.x.toFixed(1)} ${startPt.y.toFixed(1)}`}
              fill="none"
              stroke={edge.color}
              strokeWidth={4}
              strokeLinecap="round"
              strokeLinejoin="round"
              opacity={edge.dimmed ? 0.25 : 1}
            />
          );
        }
        return null;
      })}

      {/* Preserve shared parent trunk color cleanly up to branch split junctions */}
      {measuredEdges.map((edge) => {
        if (!edge.trunkPathD || edge.dimmed) return null;
        const isCompleted =
          edge.depth < animDepth || (edge.depth === animDepth && stationReached);
        if (!isCompleted) return null;
        return (
          <path
            key={`${edge.id}__trunk`}
            d={edge.trunkPathD}
            fill="none"
            stroke={edge.parentColor}
            strokeWidth={3.8}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

interface TreeAnimationDotsOverlayProps {
  svgRef: RefObject<SVGSVGElement | null>;
  measuredEdges: MeasuredEdge[];
  contentWidth: number;
  contentHeight: number;
  animDepth: number;
  animStage: 'idle' | 'intro' | 'travel' | 'station' | 'zoomout';
}

export function TreeAnimationDotsOverlay({
  svgRef,
  measuredEdges,
  contentWidth,
  contentHeight,
  animDepth,
  animStage,
}: TreeAnimationDotsOverlayProps) {
  if ((animStage !== 'travel' && animStage !== 'station') || measuredEdges.length === 0) {
    return null;
  }

  return (
    <svg
      ref={svgRef}
      className="pointer-events-none absolute inset-0 z-20 overflow-visible"
      width={Math.max(1, contentWidth)}
      height={Math.max(1, contentHeight)}
      aria-hidden="true"
    >
      {measuredEdges
        .filter((edge) => edge.depth === animDepth && !edge.dimmed)
        .map((edge) => {
          const anchorPt =
            animStage === 'station'
              ? edge.waypoints[edge.waypoints.length - 1]
              : edge.waypoints[0];
          return (
            <g
              key={edge.id}
              data-travel-dot={edge.id}
              transform={`translate(${anchorPt.x.toFixed(1)}, ${anchorPt.y.toFixed(1)})`}
            >
              <circle r={18} fill={edge.color} opacity={0.18} />
              <circle r={11} fill={edge.color} opacity={0.36} />
              <circle r={6.5} fill={edge.color} stroke="#FFFFFF" strokeWidth={2.4} />
            </g>
          );
        })}
    </svg>
  );
}
