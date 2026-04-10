import * as assert from 'assert';
import { findTargetIndex } from '../../selection';

function createCandidates(dirtyIndices: number[], total = 5): Array<{ isDirty: boolean }> {
  return Array.from({ length: total }, (_, index) => ({
    isDirty: dirtyIndices.includes(index)
  }));
}

suite('navigation unit', () => {
  test('finds the next dirty tab forward', () => {
    const candidates = createCandidates([2, 4]);

    const target = findTargetIndex(candidates, 0, 'forward');

    assert.strictEqual(target, 2);
  });

  test('finds the previous dirty tab backward', () => {
    const candidates = createCandidates([0, 2]);

    const target = findTargetIndex(candidates, 3, 'backward');

    assert.strictEqual(target, 2);
  });

  test('wraps forward to the first dirty tab', () => {
    const candidates = createCandidates([1, 3]);

    const target = findTargetIndex(candidates, 4, 'forward');

    assert.strictEqual(target, 1);
  });

  test('wraps backward to the last dirty tab', () => {
    const candidates = createCandidates([2, 4]);

    const target = findTargetIndex(candidates, 0, 'backward');

    assert.strictEqual(target, 4);
  });

  test('returns undefined when nothing is dirty', () => {
    const candidates = createCandidates([]);

    const target = findTargetIndex(candidates, 2, 'forward');

    assert.strictEqual(target, -1);
  });

  test('returns undefined when there is no active tab', () => {
    const candidates = createCandidates([1, 3]);

    const target = findTargetIndex(candidates, -1, 'forward');

    assert.strictEqual(target, -1);
  });

  test('returns the current dirty tab when it is the only dirty tab after a full wrap', () => {
    const candidates = createCandidates([2]);

    const target = findTargetIndex(candidates, 2, 'forward');

    assert.strictEqual(target, 2);
  });
});