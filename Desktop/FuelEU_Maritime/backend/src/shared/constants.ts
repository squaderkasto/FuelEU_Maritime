export const TARGET_INTENSITY_2025: number = 89.3368;
export const TARGET_INTENSITY_2026: number = 89.3368;
export const TARGET_INTENSITY_2030: number = 80;
export const TARGET_INTENSITY_2040: number = 70;
export const TARGET_INTENSITY_2050: number = 0;

export const DEFAULT_TARGET_INTENSITY: number = TARGET_INTENSITY_2025;

export const MJ_PER_TONNE_FUEL: number = 41000;

export const CB_SURPLUS_THRESHOLD: number = 0;
export const CB_DEFICIT_THRESHOLD: number = 0;

export const MAX_BANK_YEARS: number = 5;

export const MIN_POOL_SIZE: number = 2;
export const MIN_POOL_CB_SUM: number = 0;

export function getTargetIntensityForYear(year: number): number {
  if (year <= 2025) return TARGET_INTENSITY_2025;
  if (year <= 2030) return TARGET_INTENSITY_2030;
  if (year <= 2040) return TARGET_INTENSITY_2040;
  return TARGET_INTENSITY_2050;
}
