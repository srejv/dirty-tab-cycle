export type Direction = 'forward' | 'backward';

export interface DirtyCandidate {
  isDirty: boolean;
}

export function findTargetIndex(
  candidates: readonly DirtyCandidate[],
  activeIndex: number,
  direction: Direction
): number {
  if (candidates.length === 0 || activeIndex < 0) {
    return -1;
  }

  const step = direction === 'forward' ? 1 : -1;

  for (let offset = 1; offset <= candidates.length; offset += 1) {
    const nextIndex = (activeIndex + step * offset + candidates.length) % candidates.length;

    if (candidates[nextIndex].isDirty) {
      return nextIndex;
    }
  }

  return -1;
}