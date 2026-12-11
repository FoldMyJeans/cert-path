// Levels over the new term budget in teachorder.test.ts, with the count each had when this file was last cut.
// Lower only. The test fails if a level here meets more terms than its number, or fewer (then lower the number, or
// drop the level once it fits the budget). Adding a level or raising a number is a content regression: cut terms instead.
export const TERM_BASELINE: Record<string, number> = {
  'lowcode-5': 20,
  'lowcode-1': 16,
  'lowcode-2': 15,
  'lowcode-4': 15,
  'data-3': 14,
  'data-5': 14,
  'train-4': 13,
  'lowcode-3': 11,
  'data-2': 10,
  'train-2': 10,
};
