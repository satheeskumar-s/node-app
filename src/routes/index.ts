import { Router, Request, Response } from 'express';
import logger from '../utils/logger';

const router = Router();

/**
 * ─── LAZY LOADING ────────────────────────────────────────────────────────────
 *
 * Route modules are loaded on first request to that path segment.
 * This keeps startup time fast — only the routes actually hit are initialised.
 *
 * In Node.js (CommonJS) `require()` caches after the first load, so subsequent
 * requests reuse the cached module with zero overhead.
 *
 * For a real code-splitting example see the `lazyLoad` helper below.
 */

type RouteModule = { default: Router };

/** Lazily loads a route module and mounts it. Cached by Node require cache. */
function lazyLoad(modulePath: string) {
  return async (req: Request, res: Response, next: () => void) => {
    try {
      // Dynamic import — module is loaded only when this handler is first called
      const mod: RouteModule = await import(modulePath);
      // After the module is loaded, let Express handle routing normally
      mod.default(req, res, next);
    } catch (err) {
      logger.error(`Failed to lazy-load route module: ${modulePath}`, err);
      next();
    }
  };
}

// ─── Health check (always loaded eagerly) ─────────────────────────────────────
router.get('/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// ─── Lazy-loaded route modules ────────────────────────────────────────────────
router.use('/auth', lazyLoad('./auth.routes'));
router.use('/users', lazyLoad('./user.routes'));
router.use('/bookings', lazyLoad('./booking.routes'));

export default router;
