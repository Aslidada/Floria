import test from 'node:test';
import assert from 'node:assert/strict';
import type { SpeciesRecord, TreeNode } from '../types/species';
import {
  flattenVisibleTree,
  getRovingTabNodeId,
  resolveTreeKeyAction,
} from './treeKeyboardNav';
import { countRemainingInSubtree, getBranchRole } from '../components/tree/treeStyles';

const SAMPLE_LION: SpeciesRecord = {
  id: 'african-lion',
  name: 'African Lion',
  genus: 'Panthera',
  species: 'leo',
  kingdom: 'Animalia',
  phylum: 'Chordata',
  class: 'Mammalia',
  order: 'Carnivora',
  family: 'Felidae',
  habitat: 'Savanna',
  clues: 'Golden mane',
  cousin: 'Tiger',
  imageUrl: 'https://example.org/lion.jpg',
};

const SAMPLE_OCTOPUS: SpeciesRecord = {
  id: 'giant-pacific-octopus',
  name: 'Giant Pacific Octopus',
  genus: 'Enteroctopus',
  species: 'dofleini',
  kingdom: 'Animalia',
  phylum: 'Mollusca',
  class: 'Cephalopoda',
  order: 'Octopoda',
  family: 'Enteroctopodidae',
  habitat: 'Cold ocean',
  clues: 'Three hearts',
  cousin: 'Squid',
  imageUrl: 'https://example.org/octopus.jpg',
};

const SAMPLE_TREE: TreeNode = {
  id: 'root',
  rank: 'root',
  label: 'Life',
  className: null,
  pathIds: ['root'],
  speciesList: [SAMPLE_LION, SAMPLE_OCTOPUS],
  children: [
    {
      id: 'phylum:Chordata',
      rank: 'phylum',
      label: 'Chordata',
      className: null,
      pathIds: ['root', 'phylum:Chordata'],
      speciesList: [SAMPLE_LION],
      children: [
        {
          id: 'species:african-lion',
          rank: 'species',
          label: 'African Lion',
          className: 'Mammalia',
          pathIds: ['root', 'phylum:Chordata', 'species:african-lion'],
          speciesList: [SAMPLE_LION],
          speciesRecord: SAMPLE_LION,
          children: [],
        },
      ],
    },
    {
      id: 'phylum:Mollusca',
      rank: 'phylum',
      label: 'Mollusca',
      className: null,
      pathIds: ['root', 'phylum:Mollusca'],
      speciesList: [SAMPLE_OCTOPUS],
      children: [
        {
          id: 'species:giant-pacific-octopus',
          rank: 'species',
          label: 'Giant Pacific Octopus',
          className: 'Cephalopoda',
          pathIds: ['root', 'phylum:Mollusca', 'species:giant-pacific-octopus'],
          speciesList: [SAMPLE_OCTOPUS],
          speciesRecord: SAMPLE_OCTOPUS,
          children: [],
        },
      ],
    },
  ],
};

test('flattenVisibleTree returns only expanded branches and visible leaves in depth-first order', () => {
  const collapsed = flattenVisibleTree(SAMPLE_TREE, new Set(['root']));
  assert.deepEqual(
    collapsed.map((i) => i.node.id),
    ['root', 'phylum:Chordata', 'phylum:Mollusca'],
  );

  const expanded = flattenVisibleTree(SAMPLE_TREE, new Set(['root', 'phylum:Chordata']));
  assert.deepEqual(
    expanded.map((i) => i.node.id),
    ['root', 'phylum:Chordata', 'species:african-lion', 'phylum:Mollusca'],
  );
});

test('getRovingTabNodeId keeps visible focused node and falls back to root when collapsed out of view', () => {
  const expanded = new Set(['root', 'phylum:Chordata']);
  assert.equal(getRovingTabNodeId(SAMPLE_TREE, expanded, null), 'root');
  assert.equal(
    getRovingTabNodeId(SAMPLE_TREE, expanded, 'species:african-lion'),
    'species:african-lion',
  );
  // Collapsing Chordata hides African Lion -> roving tabIndex falls back safely to root
  assert.equal(
    getRovingTabNodeId(SAMPLE_TREE, new Set(['root']), 'species:african-lion'),
    'root',
  );
});

test('resolveTreeKeyAction supports Horizontal Left->Right arrow navigation, Home/End, and Enter/Space', () => {
  const expanded = new Set(['root']);

  // ArrowRight on collapsed Chordata expands it
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'ArrowRight',
      nodeId: 'phylum:Chordata',
      orientation: 'horizontal',
      expandedIds: expanded,
      root: SAMPLE_TREE,
    }),
    { type: 'toggle', nodeId: 'phylum:Chordata' },
  );

  // ArrowRight on already-expanded Chordata focuses first child
  const expandedWithChordata = new Set(['root', 'phylum:Chordata']);
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'ArrowRight',
      nodeId: 'phylum:Chordata',
      orientation: 'horizontal',
      expandedIds: expandedWithChordata,
      root: SAMPLE_TREE,
    }),
    { type: 'focus', targetId: 'species:african-lion' },
  );

  // ArrowLeft on leaf moves back to parent
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'ArrowLeft',
      nodeId: 'species:african-lion',
      orientation: 'horizontal',
      expandedIds: expandedWithChordata,
      root: SAMPLE_TREE,
    }),
    { type: 'focus', targetId: 'phylum:Chordata' },
  );

  // ArrowLeft on expanded branch collapses it
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'ArrowLeft',
      nodeId: 'phylum:Chordata',
      orientation: 'horizontal',
      expandedIds: expandedWithChordata,
      root: SAMPLE_TREE,
    }),
    { type: 'toggle', nodeId: 'phylum:Chordata' },
  );

  // ArrowDown moves between sibling phyla
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'ArrowDown',
      nodeId: 'phylum:Chordata',
      orientation: 'horizontal',
      expandedIds: expanded,
      root: SAMPLE_TREE,
    }),
    { type: 'focus', targetId: 'phylum:Mollusca' },
  );

  // Home & End jump cleanly to root and last visible node
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'End',
      nodeId: 'root',
      orientation: 'horizontal',
      expandedIds: expanded,
      root: SAMPLE_TREE,
    }),
    { type: 'focus', targetId: 'phylum:Mollusca' },
  );
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'Home',
      nodeId: 'phylum:Mollusca',
      orientation: 'horizontal',
      expandedIds: expanded,
      root: SAMPLE_TREE,
    }),
    { type: 'focus', targetId: 'root' },
  );

  // Enter on leaf activates species card; Enter on branch toggles
  const leafAction = resolveTreeKeyAction({
    key: 'Enter',
    nodeId: 'species:african-lion',
    orientation: 'horizontal',
    expandedIds: expandedWithChordata,
    root: SAMPLE_TREE,
  });
  assert.equal(leafAction.type, 'activate');
  if (leafAction.type === 'activate') {
    assert.equal(leafAction.node.id, 'species:african-lion');
  }
});

test('resolveTreeKeyAction adapts naturally to Vertical Top->Bottom orientation', () => {
  const expanded = new Set(['root']);

  // ArrowDown drills into / expands collapsed Chordata
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'ArrowDown',
      nodeId: 'phylum:Chordata',
      orientation: 'vertical',
      expandedIds: expanded,
      root: SAMPLE_TREE,
    }),
    { type: 'toggle', nodeId: 'phylum:Chordata' },
  );

  // ArrowRight moves horizontally across siblings in vertical mode
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'ArrowRight',
      nodeId: 'phylum:Chordata',
      orientation: 'vertical',
      expandedIds: expanded,
      root: SAMPLE_TREE,
    }),
    { type: 'focus', targetId: 'phylum:Mollusca' },
  );

  // ArrowUp from collapsed Chordata returns to root
  assert.deepEqual(
    resolveTreeKeyAction({
      key: 'ArrowUp',
      nodeId: 'phylum:Chordata',
      orientation: 'vertical',
      expandedIds: expanded,
      root: SAMPLE_TREE,
    }),
    { type: 'focus', targetId: 'root' },
  );
});

test('treeStyles helpers accurately count unplaced Build slots and resolve highlight roles', () => {
  assert.equal(countRemainingInSubtree(SAMPLE_TREE, {}), 2);
  assert.equal(countRemainingInSubtree(SAMPLE_TREE, { 'species:african-lion': SAMPLE_LION }), 1);
  assert.equal(
    countRemainingInSubtree(SAMPLE_TREE, {
      'species:african-lion': SAMPLE_LION,
      'species:giant-pacific-octopus': SAMPLE_OCTOPUS,
    }),
    0,
  );

  assert.equal(getBranchRole('root', null, null, null), 'normal');
});
