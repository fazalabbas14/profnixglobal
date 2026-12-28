import { Router } from 'express';
import { marketService } from '../services/marketService.js';

export const healthRouter = Router();

healthRouter.get('/', (req, res) => {
  res.json({
    status: 'ok',
    service: 'profnix-global-api',
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    providers: Object.fromEntries(
      Object.entries(marketService.providerHealth).map(([name, info]) => [
        name,
        { enabled: info.enabled, configured: info.configured, status: info.status, lastSuccessAt: info.lastSuccessAt }
      ])
    )
  });
});
