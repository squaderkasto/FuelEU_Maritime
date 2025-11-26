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
  createdAt: string;
  updatedAt: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface BankEntry {
  id: string;
  shipId: string;
  year: number;
  amountGco2eq: number;
  createdAt: string;
  updatedAt: string;
}

export interface PoolMember {
  id: string;
  poolId: string;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
  createdAt: string;
  updatedAt: string;
}

export interface Pool {
  id: string;
  year: number;
  members: PoolMember[];
  createdAt: string;
  updatedAt: string;
}
