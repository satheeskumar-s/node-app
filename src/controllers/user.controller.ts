import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service';
import { sendSuccess, sendCreated, sendPaginated } from '../utils/response';

export class UserController {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const page = parseInt(String(req.query.page ?? '1'), 10);
      const limit = parseInt(String(req.query.limit ?? '10'), 10);
      const { search, sortBy, sortOrder } = req.query as Record<string, string | undefined>;

      const result = await userService.list(page, limit, search, sortBy, sortOrder as 'asc' | 'desc' | undefined);
      sendPaginated(res, result.data, result.total, result.page, result.limit, 'Users fetched');
    } catch (err) {
      next(err);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.getById(String(req.params.id));
      sendSuccess(res, user, 'User fetched');
    } catch (err) {
      next(err);
    }
  }

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.create(req.body);
      sendCreated(res, user, 'User created');
    } catch (err) {
      next(err);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await userService.update(String(req.params.id), req.body);
      sendSuccess(res, user, 'User updated');
    } catch (err) {
      next(err);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await userService.remove(String(req.params.id));
      sendSuccess(res, null, 'User deleted');
    } catch (err) {
      next(err);
    }
  }
}

export const userController = new UserController();
