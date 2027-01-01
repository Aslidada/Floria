import type { AnimationSpeed } from './taxonomy';
import type { TreeLearningMode } from './evolutionTree';
import {
  PASSPORT_STORAGE_KEY,
  createEmptyPassportState,
  type PassportState,
} from './passport';

export const PROFILES_STORAGE_KEY = 'taxonomy-explorer-profiles-v2';
export const MAX_LOCAL_PROFILES = 5;
export const BACKUP_CODE_PREFIX = 'TXE1-';

export type ExplorerAvatarId =
  | 'otter'
  | 'owl'
  | 'fox'
  | 'turtle'
  | 'whale'
  | 'butterfly'
  | 'penguin'
  | 'panda';

export type TreeOrientationPref = 'horizontal' | 'vertical';

export interface ExplorerPreferences {
  soundEnabled: boolean;
  voiceEnabled: boolean;
  learningMode: TreeLearningMode;
  orientation: TreeOrientationPref;
  animationSpeed: AnimationSpeed;
}

export interface ExplorerProfile {
  id: string;
  /** Safe preset explorer label (never real name / PII) */
  nickname: string;
  avatarId: ExplorerAvatarId;
  createdAt: number;
  passport: PassportState;
  favoriteSpeciesIds: string[];
  preferences: ExplorerPreferences;
}

export interface ExplorerProfilesStore {
  version: 2;
  activeProfileId: string;
  profiles: ExplorerProfile[];
}

export interface ExplorerAvatarOption {
  id: ExplorerAvatarId;
  label: string;
  /** Two-letter / crisp monogram fallback & friendly animal cue */
  badgeText: string;
  bg: string;
  border: string;
  ink: string;
}

export const EXPLORER_AVATARS: readonly ExplorerAvatarOption[] = [
  {
    id: 'otter',
    label: 'River Otter',
    badgeText: 'OT',
    bg: '#E8F7F2',
    border: '#99D5C3',
    ink: '#0F513D',
  },
  {
    id: 'owl',
    label: 'Barn Owl',
    badgeText: 'OW',
    bg: '#FEF3C7',
    border: '#FCD34D',
    ink: '#78350F',
  },
  {
    id: 'fox',
    label: 'Red Fox',
    badgeText: 'FX',
    bg: '#FFEDD5',
    border: '#FDBA74',
    ink: '#9A3412',
  },
  {
    id: 'turtle',
    label: 'Sea Turtle',
    badgeText: 'TU',
    bg: '#DCFCE7',
    border: '#86EFAC',
    ink: '#14532D',
  },
  {
    id: 'whale',
    label: 'Blue Whale',
    badgeText: 'WH',
    bg: '#E0F2FE',
    border: '#7DD3FC',
    ink: '#0C4A6E',
  },
  {
    id: 'butterfly',
    label: 'Monarch',
    badgeText: 'MN',
    bg: '#FCE7F3',
    border: '#F9A8D4',
    ink: '#831843',
  },
  {
    id: 'penguin',
    label: 'Penguin',
    badgeText: 'PG',
    bg: '#E0E7FF',
    border: '#A5B4FC',
    ink: '#312E81',
  },
  {
    id: 'panda',
    label: 'Giant Panda',
    badgeText: 'PD',
    bg: '#F1F5F9',
    border: '#CBD5E1',
    ink: '#1E293B',
  },
] as const;

const VALID_AVATAR_IDS = new Set<ExplorerAvatarId>(EXPLORER_AVATARS.map((a) => a.id));

export const NICKNAME_ADJECTIVES = [
  'Curious',
  'Swift',
  'Clever',
  'Gentle',
  'Brave',
  'Sunny',
  'Calm',
  'Bright',
  'Wild',
  'Meadow',
  'Coral',
  'Forest',
] as const;

export const NICKNAME_ANIMALS: Record<ExplorerAvatarId, readonly string[]> = {
  otter: ['Otter', 'River Scout'],
  owl: ['Owl', 'Night Watcher'],
  fox: ['Fox', 'Trail Runner'],
  turtle: ['Turtle', 'Reef Glider'],
  whale: ['Whale', 'Deep Diver'],
  butterfly: ['Monarch', 'Wing Tracker'],
  penguin: ['Penguin', 'Ice Explorer'],
  panda: ['Panda', 'Bamboo Scout'],
};

export function getAvatarOption(avatarId: ExplorerAvatarId): ExplorerAvatarOption {
  return EXPLORER_AVATARS.find((a) => a.id === avatarId) ?? EXPLORER_AVATARS[0];
}

export function getPresetNicknamesForAvatar(avatarId: ExplorerAvatarId): string[] {
  const animalWord = NICKNAME_ANIMALS[avatarId]?.[0] ?? 'Explorer';
  return NICKNAME_ADJECTIVES.slice(0, 6).map((adj) => `${adj} ${animalWord}`);
}

export function generatePresetNickname(
  avatarId: ExplorerAvatarId,
  existingNicknames: string[] = [],
  seed?: number,
): string {
  const animalWord = NICKNAME_ANIMALS[avatarId]?.[0] ?? 'Explorer';
  const taken = new Set(existingNicknames.map((n) => n.toLowerCase()));
  const startIdx =
    typeof seed === 'number'
      ? Math.abs(Math.floor(seed)) % NICKNAME_ADJECTIVES.length
      : Math.floor(Math.random() * NICKNAME_ADJECTIVES.length);

  for (let offset = 0; offset < NICKNAME_ADJECTIVES.length; offset++) {
    const candidate = `${NICKNAME_ADJECTIVES[(startIdx + offset) % NICKNAME_ADJECTIVES.length]} ${animalWord}`;
    if (!taken.has(candidate.toLowerCase())) {
      return candidate;
    }
  }
  return `${NICKNAME_ADJECTIVES[startIdx]} ${animalWord}`;
}

export function createDefaultPreferences(): ExplorerPreferences {
  return {
    soundEnabled: false,
    voiceEnabled: false,
    learningMode: 'classification',
    orientation: 'horizontal',
    animationSpeed: 1,
  };
}

function generateProfileId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `exp-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `exp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function sanitizePassportState(input: unknown): PassportState {
  if (!input || typeof input !== 'object') return createEmptyPassportState();
  const raw = input as Partial<PassportState>;
  const seenSpecies = new Set<string>();
  const discoveredSpeciesIds: string[] = [];
  if (Array.isArray(raw.discoveredSpeciesIds)) {
    for (const item of raw.discoveredSpeciesIds) {
      if (typeof item === 'string' && item.trim() && !seenSpecies.has(item)) {
        seenSpecies.add(item);
        discoveredSpeciesIds.push(item);
      }
    }
  }

  const seenPairs = new Set<string>();
  const comparedPairs: string[] = [];
  if (Array.isArray(raw.comparedPairs)) {
    for (const item of raw.comparedPairs) {
      if (typeof item === 'string' && item.trim() && !seenPairs.has(item)) {
        seenPairs.add(item);
        comparedPairs.push(item);
      }
    }
  }

  const seenEras = new Set<number>();
  const exploredEras: number[] = [];
  if (Array.isArray(raw.exploredEras)) {
    for (const item of raw.exploredEras) {
      if (typeof item === 'number' && Number.isFinite(item) && item > 0 && !seenEras.has(item)) {
        seenEras.add(item);
        exploredEras.push(item);
      }
    }
  }

  return {
    discoveredSpeciesIds,
    comparedPairs,
    exploredEras,
    usedCommonAncestors: Boolean(raw.usedCommonAncestors),
    buildRoundsCompleted:
      typeof raw.buildRoundsCompleted === 'number' &&
      Number.isFinite(raw.buildRoundsCompleted) &&
      raw.buildRoundsCompleted > 0
        ? Math.floor(raw.buildRoundsCompleted)
        : 0,
  };
}

export function sanitizePreferences(input: unknown): ExplorerPreferences {
  const defaults = createDefaultPreferences();
  if (!input || typeof input !== 'object') return defaults;
  const raw = input as Partial<ExplorerPreferences>;
  const learningMode: TreeLearningMode =
    raw.learningMode === 'evolution' ? 'evolution' : 'classification';
  const orientation: TreeOrientationPref =
    raw.orientation === 'vertical' ? 'vertical' : 'horizontal';
  const animationSpeed: AnimationSpeed =
    raw.animationSpeed === 0.25 ||
    raw.animationSpeed === 0.5 ||
    raw.animationSpeed === 0.75 ||
    raw.animationSpeed === 1 ||
    raw.animationSpeed === 1.25
      ? raw.animationSpeed
      : 1;

  return {
    soundEnabled: Boolean(raw.soundEnabled),
    voiceEnabled: Boolean(raw.voiceEnabled),
    learningMode,
    orientation,
    animationSpeed,
  };
}

function sanitizeFavoriteIds(input: unknown): string[] {
  if (!Array.isArray(input)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of input) {
    if (typeof item === 'string' && item.trim() && !seen.has(item)) {
      seen.add(item);
      result.push(item);
    }
  }
  return result;
}

function sanitizeNickname(input: unknown, avatarId: ExplorerAvatarId): string {
  if (typeof input === 'string') {
    const cleaned = input.replace(/\s+/g, ' ').trim().slice(0, 28);
    if (cleaned.length >= 2) return cleaned;
  }
  return generatePresetNickname(avatarId, [], 0);
}

function sanitizeAvatarId(input: unknown): ExplorerAvatarId {
  if (typeof input === 'string' && VALID_AVATAR_IDS.has(input as ExplorerAvatarId)) {
    return input as ExplorerAvatarId;
  }
  return 'otter';
}

export function createExplorerProfile(options?: {
  id?: string;
  nickname?: string;
  avatarId?: ExplorerAvatarId;
  passport?: PassportState;
  favoriteSpeciesIds?: string[];
  preferences?: Partial<ExplorerPreferences>;
  createdAt?: number;
}): ExplorerProfile {
  const avatarId = sanitizeAvatarId(options?.avatarId ?? 'otter');
  return {
    id: options?.id?.trim() || generateProfileId(),
    nickname: sanitizeNickname(options?.nickname, avatarId),
    avatarId,
    createdAt:
      typeof options?.createdAt === 'number' && Number.isFinite(options.createdAt)
        ? options.createdAt
        : Date.now(),
    passport: sanitizePassportState(options?.passport),
    favoriteSpeciesIds: sanitizeFavoriteIds(options?.favoriteSpeciesIds),
    preferences: sanitizePreferences(options?.preferences),
  };
}

export function createInitialProfilesStore(legacyPassport?: PassportState): ExplorerProfilesStore {
  const starter = createExplorerProfile({
    id: 'exp-default',
    avatarId: 'otter',
    nickname: 'Curious Otter',
    passport: legacyPassport ?? createEmptyPassportState(),
  });
  return {
    version: 2,
    activeProfileId: starter.id,
    profiles: [starter],
  };
}

export function getActiveProfile(store: ExplorerProfilesStore): ExplorerProfile {
  return (
    store.profiles.find((p) => p.id === store.activeProfileId) ??
    store.profiles[0] ??
    createExplorerProfile({ id: 'exp-default', avatarId: 'otter', nickname: 'Curious Otter' })
  );
}

export function setActiveProfile(
  store: ExplorerProfilesStore,
  profileId: string,
): ExplorerProfilesStore {
  if (store.activeProfileId === profileId) return store;
  if (!store.profiles.some((p) => p.id === profileId)) return store;
  return {
    ...store,
    activeProfileId: profileId,
  };
}

export function addExplorerProfile(
  store: ExplorerProfilesStore,
  options: { avatarId: ExplorerAvatarId; nickname?: string },
): { store: ExplorerProfilesStore; created: ExplorerProfile | null; error?: string } {
  if (store.profiles.length >= MAX_LOCAL_PROFILES) {
    return {
      store,
      created: null,
      error: `Up to ${MAX_LOCAL_PROFILES} explorer profiles can be saved on this device.`,
    };
  }
  const existingNames = store.profiles.map((p) => p.nickname);
  const nickname =
    options.nickname?.trim() || generatePresetNickname(options.avatarId, existingNames);
  const created = createExplorerProfile({
    avatarId: options.avatarId,
    nickname,
  });
  return {
    store: {
      ...store,
      activeProfileId: created.id,
      profiles: [...store.profiles, created],
    },
    created,
  };
}

export function updateProfileIdentity(
  store: ExplorerProfilesStore,
  profileId: string,
  updates: { avatarId?: ExplorerAvatarId; nickname?: string },
): ExplorerProfilesStore {
  return {
    ...store,
    profiles: store.profiles.map((profile) => {
      if (profile.id !== profileId) return profile;
      const nextAvatar = updates.avatarId ? sanitizeAvatarId(updates.avatarId) : profile.avatarId;
      const nextNickname =
        updates.nickname !== undefined
          ? sanitizeNickname(updates.nickname, nextAvatar)
          : profile.nickname;
      return {
        ...profile,
        avatarId: nextAvatar,
        nickname: nextNickname,
      };
    }),
  };
}

export function deleteExplorerProfile(
  store: ExplorerProfilesStore,
  profileId: string,
): { store: ExplorerProfilesStore; deleted: boolean; error?: string } {
  if (store.profiles.length <= 1) {
    return {
      store,
      deleted: false,
      error: 'Keep at least one explorer profile on this device.',
    };
  }
  const nextProfiles = store.profiles.filter((p) => p.id !== profileId);
  if (nextProfiles.length === store.profiles.length) {
    return { store, deleted: false };
  }
  const nextActiveId =
    store.activeProfileId === profileId ? nextProfiles[0].id : store.activeProfileId;
  return {
    store: {
      ...store,
      activeProfileId: nextActiveId,
      profiles: nextProfiles,
    },
    deleted: true,
  };
}

export function updateActiveProfilePassport(
  store: ExplorerProfilesStore,
  updater: (prev: PassportState) => PassportState,
): ExplorerProfilesStore {
  const active = getActiveProfile(store);
  const nextPassport = updater(active.passport);
  if (nextPassport === active.passport) return store;
  return {
    ...store,
    profiles: store.profiles.map((profile) =>
      profile.id === active.id ? { ...profile, passport: nextPassport } : profile,
    ),
  };
}

export function toggleFavoriteSpeciesInStore(
  store: ExplorerProfilesStore,
  speciesId: string,
): ExplorerProfilesStore {
  if (!speciesId.trim()) return store;
  const active = getActiveProfile(store);
  const exists = active.favoriteSpeciesIds.includes(speciesId);
  const nextFavorites = exists
    ? active.favoriteSpeciesIds.filter((id) => id !== speciesId)
    : [speciesId, ...active.favoriteSpeciesIds];
  return {
    ...store,
    profiles: store.profiles.map((profile) =>
      profile.id === active.id ? { ...profile, favoriteSpeciesIds: nextFavorites } : profile,
    ),
  };
}

export function updateActiveProfilePreferences(
  store: ExplorerProfilesStore,
  patch: Partial<ExplorerPreferences>,
): ExplorerProfilesStore {
  const active = getActiveProfile(store);
  const nextPrefs = sanitizePreferences({ ...active.preferences, ...patch });
  if (
    nextPrefs.soundEnabled === active.preferences.soundEnabled &&
    nextPrefs.voiceEnabled === active.preferences.voiceEnabled &&
    nextPrefs.learningMode === active.preferences.learningMode &&
    nextPrefs.orientation === active.preferences.orientation &&
    nextPrefs.animationSpeed === active.preferences.animationSpeed
  ) {
    return store;
  }
  return {
    ...store,
    profiles: store.profiles.map((profile) =>
      profile.id === active.id ? { ...profile, preferences: nextPrefs } : profile,
    ),
  };
}

export function resetActiveProfileProgress(store: ExplorerProfilesStore): ExplorerProfilesStore {
  const active = getActiveProfile(store);
  return {
    ...store,
    profiles: store.profiles.map((profile) =>
      profile.id === active.id
        ? {
            ...profile,
            passport: createEmptyPassportState(),
            favoriteSpeciesIds: [],
          }
        : profile,
    ),
  };
}

// ---------------------------------------------------------------------------
// Portable Zero-PII Transfer Backup (Export / Import between devices)
// ---------------------------------------------------------------------------

export interface ExplorerProfileBackupPayload {
  schema: 'taxonomy-explorer-backup';
  v: 1;
  nickname: string;
  avatarId: ExplorerAvatarId;
  passport: PassportState;
  favoriteSpeciesIds: string[];
  preferences: ExplorerPreferences;
}

function encodeBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(encoded: string): string {
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const binary = atob(padded + '='.repeat(padLen));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function exportProfileBackupCode(profile: ExplorerProfile): string {
  const payload: ExplorerProfileBackupPayload = {
    schema: 'taxonomy-explorer-backup',
    v: 1,
    nickname: profile.nickname,
    avatarId: profile.avatarId,
    passport: sanitizePassportState(profile.passport),
    favoriteSpeciesIds: sanitizeFavoriteIds(profile.favoriteSpeciesIds),
    preferences: sanitizePreferences(profile.preferences),
  };
  return `${BACKUP_CODE_PREFIX}${encodeBase64Url(JSON.stringify(payload))}`;
}

export function parseProfileBackupCode(
  input: string,
): { ok: true; payload: ExplorerProfileBackupPayload } | { ok: false; error: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste an Explorer transfer code first.' };
  }

  let jsonText = trimmed;
  if (trimmed.startsWith(BACKUP_CODE_PREFIX)) {
    try {
      jsonText = decodeBase64Url(trimmed.slice(BACKUP_CODE_PREFIX.length));
    } catch {
      return {
        ok: false,
        error: 'That transfer code looks incomplete or damaged. Please copy the full code.',
      };
    }
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      error: 'Could not read that transfer code. Check that it starts with TXE1-.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Transfer code format was not recognized.' };
  }

  const record = parsed as Partial<ExplorerProfileBackupPayload>;
  if (record.schema !== 'taxonomy-explorer-backup' || record.v !== 1) {
    return {
      ok: false,
      error: "This code is not a valid David's Wild World backup.",
    };
  }

  const avatarId = sanitizeAvatarId(record.avatarId);
  return {
    ok: true,
    payload: {
      schema: 'taxonomy-explorer-backup',
      v: 1,
      nickname: sanitizeNickname(record.nickname, avatarId),
      avatarId,
      passport: sanitizePassportState(record.passport),
      favoriteSpeciesIds: sanitizeFavoriteIds(record.favoriteSpeciesIds),
      preferences: sanitizePreferences(record.preferences),
    },
  };
}

export function importProfileFromBackup(
  store: ExplorerProfilesStore,
  backupInput: string,
  mode: 'new-profile' | 'merge-active' = 'new-profile',
): {
  ok: boolean;
  store: ExplorerProfilesStore;
  importedProfile?: ExplorerProfile;
  error?: string;
} {
  const parsed = parseProfileBackupCode(backupInput);
  if (!parsed.ok) {
    return { ok: false, store, error: parsed.error };
  }

  const { payload } = parsed;

  if (mode === 'merge-active' || store.profiles.length >= MAX_LOCAL_PROFILES) {
    const active = getActiveProfile(store);
    const mergedSpecies = Array.from(
      new Set([...active.passport.discoveredSpeciesIds, ...payload.passport.discoveredSpeciesIds]),
    );
    const mergedPairs = Array.from(
      new Set([...active.passport.comparedPairs, ...payload.passport.comparedPairs]),
    );
    const mergedEras = Array.from(
      new Set([...active.passport.exploredEras, ...payload.passport.exploredEras]),
    );
    const mergedFavorites = Array.from(
      new Set([...payload.favoriteSpeciesIds, ...active.favoriteSpeciesIds]),
    );

    const updatedProfile: ExplorerProfile = {
      ...active,
      passport: {
        discoveredSpeciesIds: mergedSpecies,
        comparedPairs: mergedPairs,
        exploredEras: mergedEras,
        usedCommonAncestors:
          active.passport.usedCommonAncestors || payload.passport.usedCommonAncestors,
        buildRoundsCompleted: Math.max(
          active.passport.buildRoundsCompleted,
          payload.passport.buildRoundsCompleted,
        ),
      },
      favoriteSpeciesIds: mergedFavorites,
    };

    return {
      ok: true,
      importedProfile: updatedProfile,
      store: {
        ...store,
        profiles: store.profiles.map((p) => (p.id === active.id ? updatedProfile : p)),
      },
    };
  }

  const importedProfile = createExplorerProfile({
    avatarId: payload.avatarId,
    nickname: payload.nickname,
    passport: payload.passport,
    favoriteSpeciesIds: payload.favoriteSpeciesIds,
    preferences: payload.preferences,
  });

  return {
    ok: true,
    importedProfile,
    store: {
      ...store,
      activeProfileId: importedProfile.id,
      profiles: [...store.profiles, importedProfile],
    },
  };
}

// ---------------------------------------------------------------------------
// Parent Gate Challenge (protects reset / delete / backup from accidental taps)
// ---------------------------------------------------------------------------

export interface ParentGateChallenge {
  a: number;
  b: number;
  prompt: string;
  expected: number;
}

const PARENT_GATE_PAIRS: ReadonlyArray<readonly [number, number]> = [
  [6, 7],
  [7, 8],
  [8, 6],
  [9, 4],
  [9, 6],
  [7, 9],
  [8, 9],
  [12, 3],
  [14, 3],
  [11, 4],
];

export function createParentGateChallenge(seed?: number): ParentGateChallenge {
  const idx =
    typeof seed === 'number'
      ? Math.abs(Math.floor(seed)) % PARENT_GATE_PAIRS.length
      : Math.floor(Math.random() * PARENT_GATE_PAIRS.length);
  const [a, b] = PARENT_GATE_PAIRS[idx];
  return {
    a,
    b,
    prompt: `What is ${a} × ${b}?`,
    expected: a * b,
  };
}

export function verifyParentGateAnswer(challenge: ParentGateChallenge, rawInput: string): boolean {
  const trimmed = rawInput.trim();
  if (!/^\d+$/.test(trimmed)) return false;
  return Number.parseInt(trimmed, 10) === challenge.expected;
}

// ---------------------------------------------------------------------------
// Storage Persistence + Automatic Lossless v1 -> v2 Migration
// ---------------------------------------------------------------------------

export function parseStoredProfiles(
  rawV2: string | null,
  rawLegacyV1: string | null,
): ExplorerProfilesStore {
  if (rawV2) {
    try {
      const parsed = JSON.parse(rawV2) as Partial<ExplorerProfilesStore>;
      if (parsed && parsed.version === 2 && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const sanitizedProfiles = parsed.profiles
          .slice(0, MAX_LOCAL_PROFILES)
          .map((item) => createExplorerProfile(item));
        const activeId =
          typeof parsed.activeProfileId === 'string' &&
          sanitizedProfiles.some((p) => p.id === parsed.activeProfileId)
            ? parsed.activeProfileId
            : sanitizedProfiles[0].id;
        return {
          version: 2,
          activeProfileId: activeId,
          profiles: sanitizedProfiles,
        };
      }
    } catch {
      // Fall through to legacy migration or fresh store
    }
  }

  if (rawLegacyV1) {
    try {
      const parsedLegacy = JSON.parse(rawLegacyV1) as unknown;
      return createInitialProfilesStore(sanitizePassportState(parsedLegacy));
    } catch {
      // Fall through to fresh store
    }
  }

  return createInitialProfilesStore();
}

export function loadExplorerProfilesStore(): ExplorerProfilesStore {
  if (typeof window === 'undefined') return createInitialProfilesStore();
  try {
    const rawV2 = window.localStorage.getItem(PROFILES_STORAGE_KEY);
    const rawV1 = window.localStorage.getItem(PASSPORT_STORAGE_KEY);
    const store = parseStoredProfiles(rawV2, rawV1);
    // Persist immediately after v1 -> v2 migration so subsequent reads hit v2 directly
    if (!rawV2 && rawV1) {
      saveExplorerProfilesStore(store);
    }
    return store;
  } catch {
    return createInitialProfilesStore();
  }
}

export function saveExplorerProfilesStore(store: ExplorerProfilesStore): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or private-mode restrictions gracefully
  }
}
