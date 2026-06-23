import { Request, Response, NextFunction } from 'express';
import { ZodTypeAny, ZodError } from 'zod';
import { sendError } from '../utils/response';

export function validate(schema: ZodTypeAny) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const errors: Record<string, string[]> = {};
        for (const issue of err.issues) {
          const field = issue.path.slice(1).join('.') || issue.path.join('.');
          errors[field] = [...(errors[field] ?? []), issue.message];
        }
        sendError(res, 'Validation failed', 422, errors);
        return;
      }
      next(err);
    }
  };
}
