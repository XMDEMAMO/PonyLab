export type PrescriptStage =
  | 'idle'
  | 'signal'
  | 'receiving'
  | 'decoding'
  | 'delivered'
  | 'complete';

export const PRESCRIPT_SCRAMBLE_CHARACTERS = [
  '@', '#', '%', '&', '?', '/', '\\', '[', ']', '{', '}', '<', '>', '_', '-',
  '+', '=', '0', '1', '3', '7', 'A', 'E', 'N', 'R', 'X',
] as const;

export interface PrescriptCharacterPlan {
  finalCharacter: string;
  lockAtMs: number;
  scrambleSeed: number;
  preserved: boolean;
}

function createSeed(value: string): number {
  return [...value].reduce(
    (seed, character) => Math.imul(seed ^ (character.codePointAt(0) ?? 0), 16777619) >>> 0,
    2166136261,
  );
}

function createRandom(seed: number): () => number {
  let state = seed || 0x6d2b79f5;

  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x1_0000_0000;
  };
}

export function createPrescriptCharacterPlan(
  message: string,
  decodeDurationMs: number,
): PrescriptCharacterPlan[] {
  if (!Number.isFinite(decodeDurationMs) || decodeDurationMs <= 0) {
    throw new RangeError('decodeDurationMs must be a positive finite number.');
  }

  const characters = [...message];
  const mutableIndices = characters
    .map((character, index) => (/\s/u.test(character) ? -1 : index))
    .filter((index) => index >= 0);
  const random = createRandom(createSeed(message));

  for (let index = mutableIndices.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [mutableIndices[index], mutableIndices[swapIndex]] = [
      mutableIndices[swapIndex],
      mutableIndices[index],
    ];
  }

  const lockTimes = new Map<number, number>();
  const lockStartMs = Math.min(220, decodeDurationMs * 0.12);
  const lockEndMs = Math.max(lockStartMs, decodeDurationMs - 100);
  const denominator = Math.max(1, mutableIndices.length - 1);

  mutableIndices.forEach((characterIndex, rank) => {
    const progress = rank / denominator;
    const jitter = (random() - 0.5) * Math.min(140, decodeDurationMs * 0.06);
    lockTimes.set(
      characterIndex,
      Math.min(lockEndMs, Math.max(lockStartMs, lockStartMs + ((lockEndMs - lockStartMs) * progress) + jitter)),
    );
  });

  return characters.map((finalCharacter, index) => ({
    finalCharacter,
    lockAtMs: lockTimes.get(index) ?? 0,
    scrambleSeed: Math.floor(random() * 0x7fff_ffff),
    preserved: /\s/u.test(finalCharacter),
  }));
}

export function getPrescriptScrambleCharacter(
  character: PrescriptCharacterPlan,
  frame: number,
): string {
  if (character.preserved) return character.finalCharacter;

  const mixed = (
    character.scrambleSeed
    ^ Math.imul(frame + 1, 0x45d9f3b)
    ^ Math.imul(frame + 7, frame + 11)
  ) >>> 0;

  return PRESCRIPT_SCRAMBLE_CHARACTERS[
    mixed % PRESCRIPT_SCRAMBLE_CHARACTERS.length
  ];
}

function getClampedRandomValue(random: () => number): number {
  const randomValue = random();
  if (!Number.isFinite(randomValue)) {
    throw new RangeError('random must return a finite number.');
  }

  return Math.min(1 - Number.EPSILON, Math.max(0, randomValue));
}

export function selectInitialPrescriptIndex(
  messageCount: number,
  random: () => number = Math.random,
): number {
  if (!Number.isInteger(messageCount) || messageCount <= 0) {
    throw new RangeError('messageCount must be a positive integer.');
  }

  return Math.floor(getClampedRandomValue(random) * messageCount);
}

export function selectNextPrescriptIndex(
  currentIndex: number,
  messageCount: number,
  random: () => number = Math.random,
): number {
  if (!Number.isInteger(messageCount) || messageCount <= 0) {
    throw new RangeError('messageCount must be a positive integer.');
  }
  if (!Number.isInteger(currentIndex) || currentIndex < 0 || currentIndex >= messageCount) {
    throw new RangeError('currentIndex must reference an available message.');
  }
  if (messageCount === 1) return currentIndex;

  const clampedRandomValue = getClampedRandomValue(random);
  const offset = 1 + Math.floor(clampedRandomValue * (messageCount - 1));
  return (currentIndex + offset) % messageCount;
}
