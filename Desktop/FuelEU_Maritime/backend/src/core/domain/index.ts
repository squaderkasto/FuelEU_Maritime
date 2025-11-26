// Domain Models

export interface Route {
  id: string;
  routeId: string;
  vesselType: string;
  fuelType: string;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RouteComparison {
  baselineRoute: Route;
  comparisonRoute: Route;
  ghgIntensityDiff: number;
  percentDiff: number;
  compliant: boolean;
}

export interface ShipCompliance {
  id: string;
  shipId: string;
  year: number;
  cbGco2eq: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ComplianceBalanceCalculation {
  shipId: string;
  year: number;
  targetIntensity: number;
  actualIntensity: number;
  energyInScope: number;
  complianceBalance: number;
  isSurplus: boolean;
}

export interface BankEntry {
  id: string;
  shipId: string;
  year: number;
  amountGco2eq: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BankingResult {
  shipId: string;
  year: number;
  cbBefore: number;
  bankedAmount: number;
  cbAfter: number;
  success: boolean;
  message: string;
}

export interface ApplyBankedResult {
  shipId: string;
  year: number;
  cbBefore: number;
  appliedAmount: number;
  cbAfter: number;
  availableBanked: number;
  success: boolean;
  message: string;
}

export interface PoolMember {
  id: string;
  poolId: string;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Pool {
  id: string;
  year: number;
  members: PoolMember[];
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePoolRequest {
  year: number;
  members: Array<{ shipId: string; cbBefore: number }>;
}

export interface PoolCreationResult {
  success: boolean;
  message: string;
  pool?: Pool;
  errors?: { member?: string; constraint?: string }[];
}

export interface PoolValidationResult {
  isValid: boolean;
  totalCB: number;
  deficitShips: Array<{ shipId: string; cb: number }>;
  surplusShips: Array<{ shipId: string; cb: number }>;
  errors: string[];
}
