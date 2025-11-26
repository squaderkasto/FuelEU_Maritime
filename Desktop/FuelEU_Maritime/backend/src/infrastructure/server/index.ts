
import express, { Request, Response } from 'express';
import cors from 'cors';
import 'dotenv/config';
import prisma from '../db/index';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req: Request, res: Response) => {
  res.json({ status: 'OK' });
});

app.get('/routes', async (req: Request, res: Response) => {
  try {
    const routes = await prisma.route.findMany();
    res.json(routes);
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

app.post('/routes/:routeId/baseline', async (req: Request, res: Response) => {
  try {
    const route = await prisma.route.findUnique({ where: { routeId: req.params.routeId } });
    if (!route) throw new Error('Route not found');
    
    const existing = await prisma.route.findFirst({ where: { year: route.year, isBaseline: true } });
    if (existing) {
      await prisma.route.update({ where: { id: existing.id }, data: { isBaseline: false } });
    }
    
    const updated = await prisma.route.update({ where: { routeId: req.params.routeId }, data: { isBaseline: true } });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.get('/routes/comparison', async (req: Request, res: Response) => {
  try {
    const year = parseInt((req.query.year as string) || String(new Date().getFullYear()));
    const routes = await prisma.route.findMany({ where: { year } });
    const baseline = routes.find((r: any) => r.isBaseline);
    
    if (!baseline) throw new Error('No baseline found');
    
    const comparison = routes
      .filter((r: any) => !r.isBaseline)
      .map((r: any) => ({
        baselineRoute: baseline,
        comparisonRoute: r,
        ghgIntensityDiff: r.ghgIntensity - baseline.ghgIntensity,
        percentDiff: ((r.ghgIntensity / baseline.ghgIntensity) - 1) * 100,
        compliant: r.ghgIntensity <= 89.3368,
      }));
    
    res.json(comparison);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.get('/compliance/cb', async (req: Request, res: Response) => {
  try {
    const shipId = (req.query.shipId as string) || 'ship_001';
    const year = parseInt((req.query.year as string) || String(new Date().getFullYear()));
    
    let compliance = await prisma.shipCompliance.findUnique({ where: { shipId_year: { shipId, year } } });
    
    if (!compliance) {
      const routes = await prisma.route.findMany({ where: { year } });
      let totalConsumption = 0;
      let weightedIntensity = 0;
      
      for (const r of routes) {
        totalConsumption += r.fuelConsumption;
        weightedIntensity += r.ghgIntensity * r.fuelConsumption;
      }
      
      const avgIntensity = totalConsumption > 0 ? weightedIntensity / totalConsumption : 0;
      const energy = totalConsumption * 41000;
      const cb = (89.3368 - avgIntensity) * energy;
      
      compliance = await prisma.shipCompliance.create({ data: { shipId, year, cbGco2eq: cb } });
    }
    
    res.json(compliance);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.get('/compliance/adjusted-cb', async (req: Request, res: Response) => {
  try {
    const shipId = (req.query.shipId as string) || 'ship_001';
    const year = parseInt((req.query.year as string) || String(new Date().getFullYear()));
    
    const compliance = await prisma.shipCompliance.findUnique({ where: { shipId_year: { shipId, year } } });
    const banked = await prisma.bankEntry.aggregate({ _sum: { amountGco2eq: true }, where: { shipId } });
    
    const adjustedCB = (compliance?.cbGco2eq || 0) + (banked._sum.amountGco2eq || 0);
    res.json({ shipId, year, adjustedCB });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.get('/banking/records', async (req: Request, res: Response) => {
  try {
    const shipId = (req.query.shipId as string) || 'ship_001';
    const records = await prisma.bankEntry.findMany({ where: { shipId } });
    res.json(records);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.post('/banking/bank', async (req: Request, res: Response) => {
  try {
    const { shipId, year, cbAmount } = req.body;
    
    if (cbAmount <= 0) return res.status(400).json({ error: 'CB must be positive' });
    
    const compliance = await prisma.shipCompliance.findUnique({ where: { shipId_year: { shipId, year } } });
    if (!compliance || compliance.cbGco2eq < cbAmount) {
      return res.status(400).json({ error: 'Insufficient CB' });
    }
    
    await prisma.bankEntry.create({ data: { shipId, year, amountGco2eq: cbAmount } });
    res.json({ success: true, message: `Banked ${cbAmount}`, cbAfter: compliance.cbGco2eq - cbAmount });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.post('/banking/apply', async (req: Request, res: Response) => {
  try {
    const { shipId, year, amount } = req.body;
    
    const banked = await prisma.bankEntry.aggregate({ _sum: { amountGco2eq: true }, where: { shipId } });
    const available = banked._sum.amountGco2eq || 0;
    
    if (amount > available) return res.status(400).json({ error: 'Insufficient banked amount' });
    
    const compliance = await prisma.shipCompliance.findUnique({ where: { shipId_year: { shipId, year } } });
    
    const entries = await prisma.bankEntry.findMany({ where: { shipId }, orderBy: { createdAt: 'asc' } });
    let remaining = amount;
    for (const e of entries) {
      if (remaining <= 0) break;
      const deduct = Math.min(remaining, e.amountGco2eq);
      remaining -= deduct;
      await prisma.bankEntry.update({ where: { id: e.id }, data: { amountGco2eq: e.amountGco2eq - deduct } });
    }
    
    res.json({
      success: true,
      message: `Applied ${amount}`,
      cbBefore: compliance?.cbGco2eq || 0,
      cbAfter: (compliance?.cbGco2eq || 0) + amount,
      availableBanked: available - amount,
    });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.post('/pools', async (req: Request, res: Response) => {
  try {
    const { year, members } = req.body;
    
    let totalCB = 0;
    for (const m of members) totalCB += m.cbBefore;
    
    if (totalCB < 0) return res.status(400).json({ error: 'Pool CB must be >= 0' });
    
    const pool = await prisma.pool.create({
      data: {
        year,
        members: { create: members.map((m: any) => ({ shipId: m.shipId, cbBefore: m.cbBefore, cbAfter: m.cbBefore })) }
      },
      include: { members: true }
    });
    
    res.json({ success: true, pool });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

app.get('/pools', async (req: Request, res: Response) => {
  try {
    const year = parseInt((req.query.year as string) || String(new Date().getFullYear()));
    const pools = await prisma.pool.findMany({ where: { year }, include: { members: true } });
    res.json(pools);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`FuelEU Maritime backend running on port ${PORT}`);
});

export default app;
