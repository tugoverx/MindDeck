// apps/server/src/services/sm2Service.ts

export type Sm2State = {
  reps: number; // number of successful reviews
  interval: number; // days
  ease: number; // SM-2 ease factor, usually starts at 2.5
  due: Date; // next due date
};

export function advanceSm2(state: Sm2State, quality: number, now = new Date()): Sm2State {
  const q = Math.max(0, Math.min(5, Math.floor(quality)));

  const prevEase = state.ease ?? 2.5;
  const prevReps = state.reps ?? 0;
  const prevInterval = state.interval ?? 0;

  const ease = Math.max(1.3, prevEase + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  const reps = q < 3 ? 0 : prevReps + 1;
  const interval =
    q < 3 ? 1 : reps === 1 ? 1 : reps === 2 ? 6 : Math.max(1, Math.round(prevInterval * ease));
  const due = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

  return { reps, interval, ease, due };
}
