import { Router } from 'express';
import { marketService } from '../services/marketService.js';

export const marketsRouter = Router();

// Server-Sent Events stream for real-time market updates
marketsRouter.get('/stream', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  if (!marketService.registerSseClient(res)) {
    res.write(`event: error\ndata: ${JSON.stringify({ message: 'Stream capacity reached; please use REST polling.' })}\n\n`);
    return res.end();
  }

  // Send immediate snapshot on connect
  try {
    const snap = await marketService.getSnapshot();
    res.write(`event: snapshot\ndata: ${JSON.stringify(snap)}\n\n`);
  } catch {
    res.write(`event: error\ndata: ${JSON.stringify({ message: 'Unable to load initial market snapshot.' })}\n\n`);
  }

  // Periodic keep-alive ping to prevent proxy timeouts
  const heartbeat = setInterval(() => {
    try {
      res.write(`: ping ${Date.now()}\n\n`);
    } catch {
      clearInterval(heartbeat);
      marketService.removeSseClient(res);
    }
  }, 20_000);
  heartbeat.unref?.();

  req.on('close', () => {
    clearInterval(heartbeat);
    marketService.removeSseClient(res);
  });
});

// Provider & system status metadata (never exposes secrets)
marketsRouter.get('/status', (req, res) => {
  res.json({
    timestamp: new Date().toISOString(),
    providers: marketService.providerHealth,
    sseClients: marketService.sseClients.size
  });
});

// List instruments with optional ?category= & ?search=
marketsRouter.get('/', async (req, res, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const search = typeof req.query.search === 'string' ? req.query.search.slice(0, 64) : undefined;
    const snapshot = await marketService.getSnapshot({ category, search });
    res.setHeader('Cache-Control', 'public, max-age=5');
    res.json(snapshot);
  } catch (err) {
    next(err);
  }
});

// Historical chart data for an instrument
marketsRouter.get('/:symbol/history', async (req, res, next) => {
  try {
    const range = typeof req.query.range === 'string' ? req.query.range : '7d';
    const result = await marketService.getHistory(req.params.symbol, range);
    if (!result.found) {
      return res.status(404).json({ error: 'Not Found', message: 'Instrument not found.' });
    }
    res.setHeader('Cache-Control', 'public, max-age=30');
    res.json({
      symbol: result.instrument.symbol,
      slug: result.instrument.slug,
      displayName: result.instrument.displayName,
      digits: result.instrument.digits,
      unit: result.instrument.unit,
      ...result.history
    });
  } catch (err) {
    next(err);
  }
});

// Single instrument detail
marketsRouter.get('/:symbol', async (req, res, next) => {
  try {
    const inst = await marketService.getInstrument(req.params.symbol);
    if (!inst) {
      return res.status(404).json({ error: 'Not Found', message: 'Instrument not found.' });
    }
    res.json(inst);
  } catch (err) {
    next(err);
  }
});
