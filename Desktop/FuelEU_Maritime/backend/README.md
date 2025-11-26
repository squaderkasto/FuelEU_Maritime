# FuelEU Maritime - Backend API

## Overview

Backend API for the FuelEU Maritime compliance platform, implementing Fuel EU Regulation (EU) 2023/1805. Manages route data, compliance balance calculation, banking of surplus CB, and pooling mechanisms.

## Architecture

### Hexagonal (Ports & Adapters) Pattern

```
src/
  core/
    domain/          # Domain entities and interfaces
    application/     # Use-cases (business logic)
    ports/           # Port interfaces (abstraction layer)
  adapters/
    inbound/http/    # Express HTTP controllers
    outbound/postgres/ # Database repositories  
  infrastructure/
    db/              # Prisma client
    server/          # Express app setup
  shared/
    constants.ts     # FuelEU constants
    utils.ts         # Shared utilities
```

**Design Principle**: Core logic is framework-agnostic. Adapters handle HTTP, DB, and external concerns.

## Database Schema

| Table | Purpose |
|-------|---------|
| routes | Shipping route data with GHG intensity |
| ship_compliance | Computed compliance balance per ship/year |
| bank_entries | Banked surplus CB per ship |
| pools | Pool registrations |
| pool_members | Pool member allocations |

## API Endpoints

### Routes
- `GET /routes` - All routes
- `POST /routes/:routeId/baseline` - Set baseline for comparison
- `GET /routes/comparison?year=YYYY` - Compare routes to baseline

### Compliance
- `GET /compliance/cb?shipId=X&year=YYYY` - Calculate/get CB
- `GET /compliance/adjusted-cb?shipId=X&year=YYYY` - CB after banking

### Banking (Article 20)
- `GET /banking/records?shipId=X` - Bank entries
- `POST /banking/bank` - Bank positive CB
- `POST /banking/apply` - Apply banked surplus

### Pooling (Article 21)
- `POST /pools` - Create pool
- `GET /pools?year=YYYY` - Pool memberships

## Setup & Run

### Prerequisites
- Node.js 18+
- PostgreSQL 12+

### Installation

```bash
npm install
cp .env.example .env
# Edit .env with your DATABASE_URL
```

### Database Setup

```bash
npm run prisma:migrate   # Run migrations
npm run prisma:seed      # Seed with test data
```

### Development

```bash
npm run dev              # Start server on :3001
```

### Build & Production

```bash
npm run build
npm start
```

## Testing

```bash
npm test                 # Run all tests
npm run test:watch       # Watch mode
npm run test:coverage    # Coverage report
```

## Key Formulas

- **Target Intensity (2025)**: 89.3368 gCO₂e/MJ (2% reduction from 91.16)
- **Energy in Scope**: Fuel Consumption (t) × 41,000 MJ/t
- **Compliance Balance**: (Target - Actual) × Energy in Scope
- **Percent Difference**: ((Comparison / Baseline) - 1) × 100

## Constants

```typescript
TARGET_INTENSITY_2025 = 89.3368 gCO₂e/MJ
MJ_PER_TONNE_FUEL = 41,000
MIN_POOL_CB_SUM = 0 (aggregate CB must be non-negative)
```

## Compliance Rules

- **Banking (Article 20)**: Positive CB can be banked for multi-year use
- **Pooling (Article 21)**: 
  - Aggregate CB ≥ 0
  - Deficit ships cannot exit in worse position
  - Surplus ships cannot exit negative

## References

- [Fuel EU Maritime Regulation (EU) 2023/1805](https://eur-lex.europa.eu/eli/reg/2023/1805/oj)
- Articles 20-21 (Banking & Pooling)
- Annex IV (Technical specifications)
