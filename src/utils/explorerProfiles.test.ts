import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKUP_CODE_PREFIX,
  MAX_LOCAL_PROFILES,
  addExplorerProfile,
  createInitialProfilesStore,
  createParentGateChallenge,
  deleteExplorerProfile,
  exportProfileBackupCode,
  generatePresetNickname,
  getActiveProfile,
  importProfileFromBackup,
  parseProfileBackupCode,
  parseStoredProfiles,
  resetActiveProfileProgress,
  setActiveProfile,
  toggleFavoriteSpeciesInStore,
  updateActiveProfilePassport,
  updateActiveProfilePreferences,
  updateProfileIdentity,
  verifyParentGateAnswer,
} from './explorerProfiles';
import { recordBuildRoundCompleted, recordDiscoveredSpecies } from './passport';

test('Lossless v1 passport migration preserves all legacy stamps, pairs, eras, and rounds', () => {
  const legacyV1 = JSON.stringify({
    discoveredSpeciesIds: ['african-lion', 'emperor-penguin', 'african-lion'],
    comparedPairs: ['african-lion|emperor-penguin'],
    exploredEras: [150, 360],
    usedCommonAncestors: true,
    buildRoundsCompleted: 2,
  });

  const migrated = parseStoredProfiles(null, legacyV1);
  assert.equal(migrated.version, 2);
  assert.equal(migrated.profiles.length, 1);

  const active = getActiveProfile(migrated);
  assert.deepEqual(active.passport.discoveredSpeciesIds, ['african-lion', 'emperor-penguin']);
  assert.deepEqual(active.passport.comparedPairs, ['african-lion|emperor-penguin']);
  assert.deepEqual(active.passport.exploredEras, [150, 360]);
  assert.equal(active.passport.usedCommonAncestors, true);
  assert.equal(active.passport.buildRoundsCompleted, 2);
  assert.deepEqual(active.favoriteSpeciesIds, []);
  assert.equal(active.preferences.learningMode, 'classification');
});

test('Multi-profile creation, switching, isolation, and max cap work reliably', () => {
  let store = createInitialProfilesStore();
  const firstId = getActiveProfile(store).id;

  // Stamp & favorite on Profile 1
  store = updateActiveProfilePassport(store, (p) => recordDiscoveredSpecies(p, 'african-lion'));
  store = toggleFavoriteSpeciesInStore(store, 'african-lion');
  store = updateActiveProfilePreferences(store, {
    soundEnabled: true,
    learningMode: 'evolution',
    orientation: 'vertical',
  });

  // Create Profile 2 -> automatically becomes active with fresh empty state
  const added = addExplorerProfile(store, { avatarId: 'owl', nickname: 'Swift Owl' });
  assert.ok(added.created);
  store = added.store;
  const secondId = added.created.id;

  assert.equal(store.activeProfileId, secondId);
  assert.equal(getActiveProfile(store).nickname, 'Swift Owl');
  assert.equal(getActiveProfile(store).passport.discoveredSpeciesIds.length, 0);
  assert.equal(getActiveProfile(store).favoriteSpeciesIds.length, 0);
  assert.equal(getActiveProfile(store).preferences.soundEnabled, false);
  assert.equal(getActiveProfile(store).preferences.learningMode, 'classification');

  // Switch back to Profile 1 -> all stamps, favorites, and preferences are intact
  store = setActiveProfile(store, firstId);
  const restoredFirst = getActiveProfile(store);
  assert.deepEqual(restoredFirst.passport.discoveredSpeciesIds, ['african-lion']);
  assert.deepEqual(restoredFirst.favoriteSpeciesIds, ['african-lion']);
  assert.equal(restoredFirst.preferences.soundEnabled, true);
  assert.equal(restoredFirst.preferences.learningMode, 'evolution');
  assert.equal(restoredFirst.preferences.orientation, 'vertical');

  // Toggle favorite off removes it cleanly
  store = toggleFavoriteSpeciesInStore(store, 'african-lion');
  assert.deepEqual(getActiveProfile(store).favoriteSpeciesIds, []);

  // Fill up to MAX_LOCAL_PROFILES and verify cap
  for (let i = store.profiles.length; i < MAX_LOCAL_PROFILES; i++) {
    const res = addExplorerProfile(store, { avatarId: 'fox' });
    assert.ok(res.created);
    store = res.store;
  }
  assert.equal(store.profiles.length, MAX_LOCAL_PROFILES);

  const overflow = addExplorerProfile(store, { avatarId: 'whale' });
  assert.equal(overflow.created, null);
  assert.ok(overflow.error);

  // Deleting active profile falls back to first remaining profile
  const activeBeforeDelete = store.activeProfileId;
  const delRes = deleteExplorerProfile(store, activeBeforeDelete);
  assert.equal(delRes.deleted, true);
  store = delRes.store;
  assert.equal(store.profiles.length, MAX_LOCAL_PROFILES - 1);
  assert.notEqual(store.activeProfileId, activeBeforeDelete);
});

test('Cannot delete the last remaining explorer profile and reset clears only active progress', () => {
  let store = createInitialProfilesStore();
  const onlyId = getActiveProfile(store).id;

  const delAttempt = deleteExplorerProfile(store, onlyId);
  assert.equal(delAttempt.deleted, false);
  assert.ok(delAttempt.error);

  store = updateActiveProfilePassport(store, (p) =>
    recordBuildRoundCompleted(recordDiscoveredSpecies(p, 'red-panda')),
  );
  store = toggleFavoriteSpeciesInStore(store, 'red-panda');
  store = updateProfileIdentity(store, onlyId, { avatarId: 'panda', nickname: 'Calm Panda' });

  store = resetActiveProfileProgress(store);
  const afterReset = getActiveProfile(store);
  assert.equal(afterReset.nickname, 'Calm Panda');
  assert.equal(afterReset.avatarId, 'panda');
  assert.deepEqual(afterReset.passport.discoveredSpeciesIds, []);
  assert.equal(afterReset.passport.buildRoundsCompleted, 0);
  assert.deepEqual(afterReset.favoriteSpeciesIds, []);
});

test('Portable zero-PII backup code round-trips cleanly and rejects corrupted input', () => {
  let store = createInitialProfilesStore();
  store = updateProfileIdentity(store, getActiveProfile(store).id, {
    avatarId: 'whale',
    nickname: 'Brave Whale',
  });
  store = updateActiveProfilePassport(store, (p) =>
    recordDiscoveredSpecies(recordDiscoveredSpecies(p, 'humpback-whale'), 'hippopotamus'),
  );
  store = toggleFavoriteSpeciesInStore(store, 'humpback-whale');
  store = updateActiveProfilePreferences(store, {
    voiceEnabled: true,
    animationSpeed: 1.25,
  });

  const code = exportProfileBackupCode(getActiveProfile(store));
  assert.ok(code.startsWith(BACKUP_CODE_PREFIX));

  const parsed = parseProfileBackupCode(code);
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.payload.nickname, 'Brave Whale');
    assert.equal(parsed.payload.avatarId, 'whale');
    assert.deepEqual(parsed.payload.passport.discoveredSpeciesIds, [
      'humpback-whale',
      'hippopotamus',
    ]);
    assert.deepEqual(parsed.payload.favoriteSpeciesIds, ['humpback-whale']);
    assert.equal(parsed.payload.preferences.voiceEnabled, true);
    assert.equal(parsed.payload.preferences.animationSpeed, 1.25);
  }

  // Import onto a fresh device store
  const freshStore = createInitialProfilesStore();
  const imported = importProfileFromBackup(freshStore, code, 'new-profile');
  assert.equal(imported.ok, true);
  assert.equal(imported.store.profiles.length, 2);
  const importedActive = getActiveProfile(imported.store);
  assert.equal(importedActive.nickname, 'Brave Whale');
  assert.deepEqual(importedActive.favoriteSpeciesIds, ['humpback-whale']);
  assert.deepEqual(importedActive.passport.discoveredSpeciesIds, [
    'humpback-whale',
    'hippopotamus',
  ]);

  // Corrupted / invalid codes fail gracefully
  assert.equal(parseProfileBackupCode('').ok, false);
  assert.equal(parseProfileBackupCode('TXE1-not-valid-base64!!!').ok, false);
  assert.equal(parseProfileBackupCode('{"hello":"world"}').ok, false);
});

test('Preset nickname generator avoids duplicates and Parent Gate verifies exact math', () => {
  const first = generatePresetNickname('otter', [], 0);
  const second = generatePresetNickname('otter', [first], 0);
  assert.notEqual(first, second);

  const challenge = createParentGateChallenge(2);
  assert.equal(verifyParentGateAnswer(challenge, String(challenge.expected)), true);
  assert.equal(verifyParentGateAnswer(challenge, String(challenge.expected + 1)), false);
  assert.equal(verifyParentGateAnswer(challenge, 'abc'), false);
  assert.equal(verifyParentGateAnswer(challenge, ''), false);
});
