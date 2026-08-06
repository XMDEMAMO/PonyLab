import { describe, expect, it } from 'vitest';

import {
  createPrescriptCharacterPlan,
  getPrescriptScrambleCharacter,
  PRESCRIPT_SCRAMBLE_CHARACTERS,
  selectInitialPrescriptIndex,
  selectNextPrescriptIndex,
} from '../../src/utils/prescript-terminal';

const message = 'Sleep for a total of 800 hours per day\n致……请每日睡足八百小时';

describe('prescript character plan', () => {
  it('preserves whitespace and produces the exact final message', () => {
    const plan = createPrescriptCharacterPlan(message, 2600);

    expect(plan.map(({ finalCharacter }) => finalCharacter).join('')).toBe(message);
    expect(plan).toHaveLength([...message].length);
    const preservedCharacters = plan
      .filter(({ preserved }) => preserved)
      .map(({ finalCharacter }) => finalCharacter);
    expect(preservedCharacters).toContain('\n');
    expect(preservedCharacters.every((character) => /\s/u.test(character))).toBe(true);
  });

  it('locks characters in a deterministic, non-left-to-right order', () => {
    const plan = createPrescriptCharacterPlan(message, 2600);
    const mutablePlan = plan.filter(({ preserved }) => !preserved);
    const lockTimes = mutablePlan.map(({ lockAtMs }) => lockAtMs);

    expect(lockTimes).not.toEqual([...lockTimes].sort((left, right) => left - right));
    expect(Math.min(...lockTimes)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...lockTimes)).toBeLessThanOrEqual(2600);
    expect(createPrescriptCharacterPlan(message, 2600)).toEqual(plan);
  });

  it('uses only the configured scramble characters before locking', () => {
    const character = createPrescriptCharacterPlan(message, 2600).find(({ preserved }) => !preserved);
    expect(character).toBeDefined();

    const frames = Array.from({ length: 12 }, (_, frame) =>
      getPrescriptScrambleCharacter(character!, frame));
    const glyphPool = new Set<string>(PRESCRIPT_SCRAMBLE_CHARACTERS);
    expect(frames.every((glyph) => glyphPool.has(glyph))).toBe(true);
    expect(new Set(frames).size).toBeGreaterThan(1);
  });

  it('rejects an invalid decode duration', () => {
    expect(() => createPrescriptCharacterPlan(message, 0)).toThrow(RangeError);
    expect(() => createPrescriptCharacterPlan(message, Number.NaN)).toThrow(RangeError);
  });
});

describe('prescript message selection', () => {
  it('can select any message for the initial prescript', () => {
    expect(selectInitialPrescriptIndex(8, () => 0)).toBe(0);
    expect(selectInitialPrescriptIndex(8, () => 0.5)).toBe(4);
    expect(selectInitialPrescriptIndex(8, () => 0.999)).toBe(7);
  });

  it('selects any other message without immediately repeating the current one', () => {
    expect(selectNextPrescriptIndex(0, 8, () => 0)).toBe(1);
    expect(selectNextPrescriptIndex(0, 8, () => 0.999)).toBe(7);
    expect(selectNextPrescriptIndex(4, 8, () => 0)).toBe(5);
    expect(selectNextPrescriptIndex(7, 8, () => 0)).toBe(0);
  });

  it('keeps a single message and rejects invalid selection inputs', () => {
    expect(selectInitialPrescriptIndex(1, () => 0.5)).toBe(0);
    expect(selectNextPrescriptIndex(0, 1, () => 0.5)).toBe(0);
    expect(() => selectInitialPrescriptIndex(0)).toThrow(RangeError);
    expect(() => selectInitialPrescriptIndex(2, () => Number.NaN)).toThrow(RangeError);
    expect(() => selectNextPrescriptIndex(0, 0)).toThrow(RangeError);
    expect(() => selectNextPrescriptIndex(2, 2)).toThrow(RangeError);
    expect(() => selectNextPrescriptIndex(0, 2, () => Number.NaN)).toThrow(RangeError);
  });
});
