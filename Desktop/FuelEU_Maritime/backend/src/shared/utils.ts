import { MJ_PER_TONNE_FUEL, TARGET_INTENSITY_2025 } from './constants';

export function calculateEnergyInScope(fuelConsumption: number): number {
  return fuelConsumption * MJ_PER_TONNE_FUEL;
}

export function calculateComplianceBalance(
  actualIntensity: number,
  targetIntensity: number,
  distance: number
): number {
  const percentDifference = (actualIntensity - targetIntensity) / targetIntensity;
  return percentDifference * distance;
}

export function calculatePercentDifference(actual: number, target: number): number {
  if (target === 0) return 0;
  return ((actual - target) / target) * 100;
}

export function isCompliant(complianceBalance: number): boolean {
  return complianceBalance >= 0;
}
