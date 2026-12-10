// Incident variants that bring in something new beside the idea they recall: a service, a setting or a rule
// the level itself did not teach. Each one is served from the idea's second showing on, framed as new,
// and a miss on its first showing does not count against the idea (it was never taught).
export const teaching = new Set<string>([
  'fanout-deadletter', 'fanout-order', 'fanout-replay',
  'look-spanner', 'look-firestore', 'look-memorystore', 'look-alloydb', 'look-acid',
  'life-lock',
  'sec-biglake', 'ml-rag',
  'orch-cicd', 'orch-fusion',
  'enc-residency', 'mig-kafka', 'mig-hadoop',
]);

/** First showing of a teaching variant for this memory. */
export const isFresh = (variantId: string, seen: string[]) => teaching.has(variantId) && !seen.includes(variantId);
