/** How much fits in a checklist. The contract has the same numbers. */
export const LIMITS = {
  /** Letters */
  id: 50,
  name: 80,
  title: 100,
  question: 200,
  help: 300,
  option: 100,
  unit: 20,
  /** Counts */
  sections: 50,
  questions: 300,
  options: 20,
} as const
