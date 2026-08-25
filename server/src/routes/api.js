import { Router } from 'express';
import {
  getDashboard,
  getRoute,
  getRoutes,
  getRiders,
  getRouteStats,
  getSegmentLeaderboard
} from '../services/graphService.js';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'climbconnect-api' });
});

router.get('/riders', async (_req, res, next) => {
  try { res.json({ data: await getRiders() }); } catch (error) { next(error); }
});

router.get('/riders/:id/dashboard', async (req, res, next) => {
  try {
    const data = await getDashboard(req.params.id);
    if (!data) return res.status(404).json({ error: 'Rider not found' });
    res.json({ data });
  } catch (error) { next(error); }
});

router.get('/routes', async (_req, res, next) => {
  try { res.json({ data: await getRoutes() }); } catch (error) { next(error); }
});

router.get('/routes/:id', async (req, res, next) => {
  try {
    const data = await getRoute(req.params.id);
    if (!data) return res.status(404).json({ error: 'Route not found' });
    res.json({ data });
  } catch (error) { next(error); }
});

router.get('/segments/:id/leaderboard', async (req, res, next) => {
  try { res.json({ data: await getSegmentLeaderboard(req.params.id) }); } catch (error) { next(error); }
});

router.get('/stats', async (_req, res, next) => {
  try { res.json({ data: await getRouteStats() }); } catch (error) { next(error); }
});

export default router;
