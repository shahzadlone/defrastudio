export const densityValues = [5, 6, 7, 8, 9] as const;
export const themeValues = ["dark", "light"] as const;

export type Density = (typeof densityValues)[number];
export type Theme = (typeof themeValues)[number];
export type MotionPreference = "purposeful" | "reduced";

export interface DensityContext {
  readonly global: Density;
  readonly pane?: Density;
  readonly workspace?: Density;
}

export function isDensity(value: unknown): value is Density {
  return (
    typeof value === "number" &&
    densityValues.some((candidate) => candidate === value)
  );
}

export function normalizeDensity(value: unknown): Density {
  return isDensity(value) ? value : 7;
}

export function resolveDensity(context: DensityContext): Density {
  return context.pane ?? context.workspace ?? context.global;
}

export function resolveMotionPreference(
  systemRequestsReduction: boolean,
  explicitPreference: MotionPreference = "purposeful",
): MotionPreference {
  return systemRequestsReduction || explicitPreference === "reduced"
    ? "reduced"
    : "purposeful";
}

export function nextReplayRevision(current: number): number {
  return Number.isSafeInteger(current) &&
    current >= 0 &&
    current < Number.MAX_SAFE_INTEGER
    ? current + 1
    : 1;
}
