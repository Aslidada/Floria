import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { SpeciesRecord } from '../types/species';
import {
  buildMysterySpecimenRound,
  evaluateMysteryGuess,
  EVOLUTION_FORK_JOURNEYS,
  EVOLUTION_PLOT_TWISTS,
  resolveForkJourneyState,
  resolvePlotTwist,
  sanitizeMysteryObservation,
} from './discoveryLab';

const allSpecies: SpeciesRecord[] = JSON.parse(
  readFileSync(new URL('../../public/species.json', import.meta.url), 'utf8'),
);
const byId = new Map(allSpecies.map((s) => [s.id, s]));

test('buildMysterySpecimenRound produces 4 unique candidates, 4 scanner clues, and zero name leaks', () => {
  const seenTargets = new Set<string>();
  for (let seed = 1; seed <= 12; seed++) {
    const round = buildMysterySpecimenRound(allSpecies, seenTargets, seed * 17);
    assert.ok(round, `round ${seed} should build`);
    seenTargets.add(round.target.id);

    assert.equal(round.candidates.length, 4);
    assert.equal(new Set(round.candidates.map((c) => c.id)).size, 4);
    assert.ok(round.candidates.some((c) => c.id === round.target.id));

    assert.ok(round.clues.skeleton.headline.length > 5);
    assert.ok(round.clues.habitat.headline.length > 5);
    assert.ok(round.clues.superpower.headline.length > 5);
    assert.ok(round.clues.fossil.detail.length > 5);

    // Ensure target name is not leaked verbatim in sanitized fossil clue
    const scrubbed = sanitizeMysteryObservation(round.target).toLowerCase();
    assert.ok(
      !scrubbed.includes(round.target.name.toLowerCase()),
      `mystery observation should not contain target name "${round.target.name}": ${scrubbed}`,
    );

    // Evaluate correct and wrong guesses
    const right = evaluateMysteryGuess(round.target, round.target);
    assert.equal(right.isCorrect, true);

    const distractor = round.candidates.find((c) => c.id !== round.target.id)!;
    const wrong = evaluateMysteryGuess(round.target, distractor);
    assert.equal(wrong.isCorrect, false);
    assert.ok(wrong.detail.length > 10);
  }
});

test('all 8 Evolution Plot-Twists resolve to real species with accurate closer-cousin ages', () => {
  assert.equal(EVOLUTION_PLOT_TWISTS.length, 8);

  for (const twist of EVOLUTION_PLOT_TWISTS) {
    const resolved = resolvePlotTwist(twist, byId);
    assert.ok(resolved, `plot twist ${twist.id} should resolve`);
    assert.ok(
      resolved.closerAgeMya < resolved.fartherAgeMya,
      `plot twist ${twist.id} closer (${resolved.closerAgeMya} MYA) should be more recent than farther (${resolved.fartherAgeMya} MYA)`,
    );
    assert.notEqual(resolved.target.id, resolved.optionA.id);
    assert.notEqual(resolved.target.id, resolved.optionB.id);
    assert.notEqual(resolved.optionA.id, resolved.optionB.id);
  }
});

test('all 3 Evolution Fork Journeys have valid branches and every leaf resolves to real species', () => {
  assert.equal(EVOLUTION_FORK_JOURNEYS.length, 3);

  for (const journey of EVOLUTION_FORK_JOURNEYS) {
    const initial = resolveForkJourneyState(journey, [], byId);
    assert.ok(initial.currentStep, `${journey.id} should have a valid start step`);
    assert.equal(initial.outcome, null);

    // Exhaustively walk every path to verify zero dead ends and valid species IDs
    let leafCount = 0;
    const walkPath = (chosen: string[]) => {
      const state = resolveForkJourneyState(journey, chosen, byId);
      if (state.outcome) {
        leafCount += 1;
        assert.ok(
          state.outcome.species.length >= 2,
          `${journey.id} path ${chosen.join(' -> ')} should resolve at least 2 real species`,
        );
        return;
      }
      assert.ok(state.currentStep, `${journey.id} path ${chosen.join(' -> ')} hit dead end`);
      for (const opt of state.currentStep.options) {
        walkPath([...chosen, opt.id]);
      }
    };

    walkPath([]);
    assert.ok(leafCount >= 4, `${journey.id} should have at least 4 distinct evolutionary outcomes`);
  }
});
