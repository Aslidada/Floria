import type { TreeNode } from '../types/species';

export type NavOrientation = 'horizontal' | 'vertical';

export interface VisibleTreeItem {
  node: TreeNode;
  parentId: string | null;
  depth: number;
  siblingIds: string[];
  indexInSiblings: number;
}

export type TreeKeyAction =
  | { type: 'focus'; targetId: string }
  | { type: 'toggle'; nodeId: string }
  | { type: 'activate'; node: TreeNode }
  | { type: 'none' };

/**
 * Depth-first list of all currently rendered/visible nodes in the tree.
 * Includes root, expanded branches, collapsed branch headers, and visible species leaves.
 */
export function flattenVisibleTree(
  root: TreeNode,
  expandedIds: Set<string>,
): VisibleTreeItem[] {
  const items: VisibleTreeItem[] = [];

  const visit = (
    node: TreeNode,
    parentId: string | null,
    depth: number,
    siblingIds: string[],
    indexInSiblings: number,
  ) => {
    items.push({ node, parentId, depth, siblingIds, indexInSiblings });
    const isLeaf = node.rank === 'species';
    if (!isLeaf && expandedIds.has(node.id) && node.children.length > 0) {
      const childIds = node.children.map((c) => c.id);
      node.children.forEach((child, idx) => {
        visit(child, node.id, depth + 1, childIds, idx);
      });
    }
  };

  visit(root, null, 0, [root.id], 0);
  return items;
}

/**
 * Ensures roving tabIndex always resolves to a currently visible node ID
 * so keyboard users have exactly one predictable tab-stop inside the tree canvas.
 */
export function getRovingTabNodeId(
  root: TreeNode,
  expandedIds: Set<string>,
  focusedNodeId: string | null,
): string {
  if (!focusedNodeId) return root.id;
  const visible = flattenVisibleTree(root, expandedIds);
  const exists = visible.some((item) => item.node.id === focusedNodeId);
  return exists ? focusedNodeId : root.id;
}

/**
 * Resolves WAI-ARIA TreeView keyboard navigation adapted to either
 * Horizontal (Left -> Right) or Vertical (Top -> Bottom) visual tree orientation.
 *
 * Horizontal (`Left -> Right`):
 * - ArrowRight: expand collapsed branch, or move into first child if already open
 * - ArrowLeft: collapse open branch, or move to parent
 * - ArrowDown / ArrowUp: move to next / previous visible node in tree order
 *
 * Vertical (`Top -> Bottom`):
 * - ArrowDown: expand collapsed branch, or move into first child if already open
 * - ArrowUp: collapse open branch, or move to parent
 * - ArrowRight / ArrowLeft: move to next / previous sibling (or next / previous visible node)
 *
 * Both orientations:
 * - Home: jump to root (`Life`)
 * - End: jump to last visible node
 * - Enter / Space: toggle branch OR activate species / open slot
 */
export function resolveTreeKeyAction(params: {
  key: string;
  nodeId: string;
  orientation: NavOrientation;
  expandedIds: Set<string>;
  root: TreeNode;
}): TreeKeyAction {
  const { key, nodeId, orientation, expandedIds, root } = params;
  const visible = flattenVisibleTree(root, expandedIds);
  const currentIdx = visible.findIndex((item) => item.node.id === nodeId);
  if (currentIdx === -1) return { type: 'none' };

  const current = visible[currentIdx];
  const isLeaf = current.node.rank === 'species';
  const hasChildren = !isLeaf && current.node.children.length > 0;
  const isExpanded = !isLeaf && expandedIds.has(current.node.id);

  const drillInKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown';
  const drillOutKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp';
  const nextSiblingKey = orientation === 'horizontal' ? 'ArrowDown' : 'ArrowRight';
  const prevSiblingKey = orientation === 'horizontal' ? 'ArrowUp' : 'ArrowLeft';

  if (key === drillInKey) {
    if (!hasChildren) return { type: 'none' };
    if (!isExpanded) {
      return { type: 'toggle', nodeId: current.node.id };
    }
    return { type: 'focus', targetId: current.node.children[0].id };
  }

  if (key === drillOutKey) {
    if (hasChildren && isExpanded) {
      return { type: 'toggle', nodeId: current.node.id };
    }
    if (current.parentId) {
      return { type: 'focus', targetId: current.parentId };
    }
    return { type: 'none' };
  }

  if (key === nextSiblingKey) {
    if (current.indexInSiblings < current.siblingIds.length - 1) {
      return { type: 'focus', targetId: current.siblingIds[current.indexInSiblings + 1] };
    }
    if (currentIdx < visible.length - 1) {
      return { type: 'focus', targetId: visible[currentIdx + 1].node.id };
    }
    return { type: 'none' };
  }

  if (key === prevSiblingKey) {
    if (current.indexInSiblings > 0) {
      return { type: 'focus', targetId: current.siblingIds[current.indexInSiblings - 1] };
    }
    if (currentIdx > 0) {
      return { type: 'focus', targetId: visible[currentIdx - 1].node.id };
    }
    return { type: 'none' };
  }

  if (key === 'Home') {
    return { type: 'focus', targetId: visible[0].node.id };
  }

  if (key === 'End') {
    return { type: 'focus', targetId: visible[visible.length - 1].node.id };
  }

  if (key === 'Enter' || key === ' ') {
    if (isLeaf) {
      return { type: 'activate', node: current.node };
    }
    return { type: 'toggle', nodeId: current.node.id };
  }

  return { type: 'none' };
}
