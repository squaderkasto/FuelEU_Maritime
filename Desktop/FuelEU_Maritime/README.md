# FuelEU Maritime Platform - Complete Setup & Deployment

## Project Overview

Full-stack implementation of Fuel EU Maritime compliance platform (EU Regulation 2023/1805) with:
- **Frontend**: React 19 + TypeScript + Tailwind CSS  
- **Backend**: Node.js 20 + Express + TypeScript + PostgreSQL + Prisma
- **Architecture**: Hexagonal (Clean Architecture) pattern
- **API-First**: RESTful API with compliance calculations

**Version**: 1.0.0  
**Status**: MVP with core features (Routes, Compliance Balance, Banking, Pooling)

---

## Quick Start

### Prerequisites
- Node.js 20.17+
- npm 10.8+
- PostgreSQL 12+ (local or cloud)
- Git

### Backend Setup

```bash
cd backend
npm install
cp .env.example .env

# Configure .env
# DATABASE_URL="postgresql://user:pass@localhost:5432/fueleu_maritime"
# PORT=3001
# NODE_ENV="development"

# Run migrations and seed
npm run prisma:migrate
npm run prisma:seed

# Start development server
npm run dev
# Server runs on http://localhost:3001
```

### Frontend Setup

```bash
cd frontend
npm install

# Update vite.config.ts with backend URL if different

# Start dev server
npm run dev
# Frontend runs on http://localhost:5173
```

---

## API Documentation

### Base URL
```
http://localhost:3001
```

### Routes Endpoints

#### Get All Routes
```
GET /routes
Response: Route[]
```

#### Set Route as Baseline  
```
POST /routes/:routeId/baseline
Response: Route
```

#### Compare Routes to Baseline
```
GET /routes/comparison?year=2024
Response: RouteComparison[]
  {
    baselineRoute: Route,
    comparisonRoute: Route,
    ghgIntensityDiff: number,
    percentDiff: number,
    compliant: boolean
  }
```

### Compliance Endpoints

#### Get Compliance Balance
```
GET /compliance/cb?shipId=ship_001&year=2024
Response: ShipCompliance
  {
    shipId: string,
    year: number,
    cbGco2eq: number  // Compliance Balance
  }
```

#### Get Adjusted CB (with banking)
```
GET /compliance/adjusted-cb?shipId=ship_001&year=2024
Response: { shipId, year, adjustedCB }
```

### Banking Endpoints (Article 20)

#### Get Banking Records
```
GET /banking/records?shipId=ship_001
Response: BankEntry[]
```

#### Bank Surplus CB
```
POST /banking/bank
Body: { shipId: string, year: number, cbAmount: number }
Response: { success: boolean, cbAfter: number }
```

#### Apply Banked Surplus
```
POST /banking/apply
Body: { shipId: string, year: number, amount: number }
Response: { cbBefore, applied, cbAfter, availableBanked }
```

### Pooling Endpoints (Article 21)

#### Create Pool
```
POST /pools
Body: {
  year: number,
  members: [{ shipId: string, cbBefore: number }]
}
Response: { success, pool: Pool }
Validation:
  - Aggregate CB >= 0
  - Deficit ships don't exit worse
  - Surplus ships don't exit negative
```

#### List Pools
```
GET /pools?year=2024
Response: Pool[]
```

---

## Database Schema

### Routes Table
```sql
CREATE TABLE routes (
  id SERIAL PRIMARY KEY,
  routeId VARCHAR UNIQUE NOT NULL,
  vesselType VARCHAR NOT NULL,
  fuelType VARCHAR NOT NULL,
  year INT NOT NULL,
  ghgIntensity FLOAT NOT NULL,
  fuelConsumption FLOAT NOT NULL,
  distance FLOAT NOT NULL,
  totalEmissions FLOAT NOT NULL,
  isBaseline BOOLEAN DEFAULT false,
  createdAt TIMESTAMP DEFAULT NOW(),
  updatedAt TIMESTAMP DEFAULT NOW()
);
```

### Ship Compliance Table
```sql
CREATE TABLE ship_compliance (
  shipId VARCHAR NOT NULL,
  year INT NOT NULL,
  cbGco2eq FLOAT NOT NULL,
  PRIMARY KEY (shipId, year)
);
```

### Bank Entries Table
```sql
CREATE TABLE bank_entries (
  id SERIAL PRIMARY KEY,
  shipId VARCHAR NOT NULL,
  year INT NOT NULL,
  amountGco2eq FLOAT NOT NULL,
  createdAt TIMESTAMP DEFAULT NOW()
);
```

### Pools & Pool Members Tables
```sql
CREATE TABLE pools (
  id SERIAL PRIMARY KEY,
  year INT NOT NULL
);

CREATE TABLE pool_members (
  poolId INT NOT NULL REFERENCES pools(id),
  shipId VARCHAR NOT NULL,
  cbBefore FLOAT NOT NULL,
  cbAfter FLOAT NOT NULL,
  PRIMARY KEY (poolId, shipId)
);
```

---

## Key Formulas

### Compliance Balance Calculation
```
Target Intensity (2025) = 89.3368 gCO₂e/MJ (2% reduction from 91.16)
Energy in Scope (MJ) = Fuel Consumption (tonnes) × 41,000 MJ/tonne
Compliance Balance (CB) = (Target Intensity - Actual Intensity) × Energy in Scope

If CB > 0: Surplus (can be banked)
If CB < 0: Deficit (must be covered)
```

### Route Comparison
```
Percent Difference = ((Comparison Intensity / Baseline Intensity) - 1) × 100
Compliant = Route Intensity <= 89.3368 gCO₂e/MJ
```

---

## Test Routes (Seed Data)

| routeId | Vessel Type | Fuel Type | Year | GHG Intensity | Fuel Consumption | Baseline |
|---------|------------|-----------|------|--------------|------------------|----------|
| R001 | Container | HFO | 2024 | 91.0 | 5000 | ✓ |
| R002 | BulkCarrier | LNG | 2024 | 88.0 | 4800 | |
| R003 | Tanker | MGO | 2024 | 93.5 | 5100 | |
| R004 | RoRo | HFO | 2025 | 89.2 | 4900 | ✓ |
| R005 | Container | LNG | 2025 | 90.5 | 4950 | |

---

## Development Commands

### Backend
```bash
npm run dev              # Start dev server
npm run build            # Compile TypeScript
npm start                # Run compiled code
npm test                 # Run tests
npm run prisma:migrate   # Run DB migrations
npm run prisma:seed      # Seed test data
npm run prisma:studio    # Open Prisma Studio GUI
```

### Frontend
```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm run preview          # Preview production build
npm test                 # Run tests
```

---

## Architecture Overview

### Hexagonal (Clean) Architecture

```
┌─────────────────────────────────────────┐
│         HTTP Layer (Express)            │
│  Controllers → Request/Response Mapping │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│       Application Layer (Use Cases)     │
│  RouteUC, ComplianceUC, BankingUC      │
│  PoolingUC - Business Logic             │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│         Ports (Interfaces)              │
│  IRouteRepository, IComplianceRepository│
│  IBankingRepository, IPoolRepository    │
└────────────────┬────────────────────────┘
                 │
┌────────────────▼────────────────────────┐
│       Adapters (Implementations)        │
│  Prisma ORM, PostgreSQL Database        │
│  Express Routes                         │
└─────────────────────────────────────────┘
```

**Benefit**: Domain logic independent of frameworks. Easy to test, extend, or migrate databases.

---

## Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Configure `.env` with production `DATABASE_URL`
- [ ] Run `npm run build` successfully
- [ ] Run tests: `npm test`
- [ ] Seed production database: `npm run prisma:seed`
- [ ] Test endpoints with sample requests
- [ ] Configure CORS for frontend domain
- [ ] Set up monitoring/logging
- [ ] Configure database backups
- [ ] Set up CI/CD pipeline

---

## Regulatory Compliance

**Conforms to**: EU Regulation 2023/1805 (Fuel EU Maritime)
- **Article 20**: Banking of surplus compliance balance
- **Article 21**: Pooling of compliance balance among multiple ships
- **Annex IV**: Technical specifications for GHG intensity calculations

**Constraints Implemented**:
- ✓ Aggregate pool CB must be ≥ 0
- ✓ Deficit ships cannot exit pool in worse position
- ✓ Surplus ships cannot exit pool negative
- ✓ CB banking persists across multiple years
- ✓ Target intensity: 89.3368 gCO₂e/MJ (2025)

---

## Support & Resources

- **Backend README**: `backend/README.md`
- **Frontend Guide**: `frontend/README.md`
- **AI Agent Workflow**: `AGENT_WORKFLOW.md`
- **Reflection Essay**: `REFLECTION.md`
- **Regulation**: https://eur-lex.europa.eu/eli/reg/2023/1805/oj

---

## License
ISC

## Author
FuelEU Maritime Platform Team
