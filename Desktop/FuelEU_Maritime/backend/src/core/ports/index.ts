// Port Interfaces

import {
  Route, RouteComparison, ShipCompliance, ComplianceBalanceCalculation,
  BankEntry, BankingResult, ApplyBankedResult, Pool, PoolMember,
  CreatePoolRequest, PoolCreationResult, PoolValidationResult
} from '../domain/index';

// Route Ports
export interface IRouteRepository {
  findAll(): Promise<Route[]>;
  findById(id: string): Promise<Route | null>;
  findByYear(year: number): Promise<Route[]>;
  findBaseline(year: number): Promise<Route | null>;
  create(route: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>): Promise<Route>;
  updateBaseline(routeId: string, isBaseline: boolean): Promise<Route>;
  update(id: string, data: Partial<Route>): Promise<Route>;
}

export interface IRouteUseCase {
  getAllRoutes(): Promise<Route[]>;
  setBaseline(routeId: string): Promise<Route>;
  getComparison(year: number): Promise<RouteComparison[]>;
}

// Compliance Ports
export interface IComplianceRepository {
  getComplianceBalance(shipId: string, year: number): Promise<ShipCompliance | null>;
  createComplianceBalance(shipId: string, year: number, cbGco2eq: number): Promise<ShipCompliance>;
  getAdjustedCB(shipId: string, year: number): Promise<number>;
}

export interface IComplianceUseCase {
  calculateCB(shipId: string, year: number): Promise<ComplianceBalanceCalculation>;
  getComplianceBalance(shipId: string, year: number): Promise<ShipCompliance>;
  getAdjustedCB(shipId: string, year: number): Promise<number>;
}

export interface IRouteAggregator {
  aggregateByShip(shipId: string, year: number): Promise<{ ghgIntensity: number; fuelConsumption: number } | null>;
}

// Banking Ports
export interface IBankingRepository {
  findByShipAndYear(shipId: string, year: number): Promise<BankEntry | null>;
  findAllByShip(shipId: string): Promise<BankEntry[]>;
  create(shipId: string, year: number, amount: number): Promise<BankEntry>;
  getAvailableBanked(shipId: string): Promise<number>;
  deductBanked(shipId: string, amount: number): Promise<void>;
}

export interface IBankingUseCase {
  bankSurplus(shipId: string, year: number, cbAmount: number): Promise<BankingResult>;
  applyBanked(shipId: string, year: number, amount: number): Promise<ApplyBankedResult>;
  getRecords(shipId: string, year: number): Promise<BankEntry[]>;
}

// Pooling Ports
export interface IPoolRepository {
  create(pool: Omit<Pool, 'id' | 'createdAt' | 'updatedAt'>): Promise<Pool>;
  findById(poolId: string): Promise<Pool | null>;
  findByYear(year: number): Promise<Pool[]>;
}

export interface IPoolingUseCase {
  createPool(request: CreatePoolRequest): Promise<PoolCreationResult>;
  validatePool(members: Array<{ shipId: string; cbBefore: number }>): Promise<PoolValidationResult>;
  getPools(year: number): Promise<Pool[]>;
}

export interface IPoolingAllocator {
  allocate(members: Array<{ shipId: string; cbBefore: number }>): Promise<Map<string, number>>;
}
