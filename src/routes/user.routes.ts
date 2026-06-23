import { Router } from 'express';
import { userController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createUserSchema,
  updateUserSchema,
  userIdSchema,
  listUsersSchema,
} from '../validators/user.validator';

const router = Router();

// All user routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/v1/users
 * @desc    List users with pagination & search
 * @access  Admin only
 */
router.get('/', authorize('admin'), validate(listUsersSchema), userController.list.bind(userController));

/**
 * @route   GET /api/v1/users/:id
 * @desc    Get user by ID
 * @access  Admin only
 */
router.get('/:id', authorize('admin'), validate(userIdSchema), userController.getById.bind(userController));

/**
 * @route   POST /api/v1/users
 * @desc    Create a new user (admin creates users directly)
 * @access  Admin only
 */
router.post('/', authorize('admin'), validate(createUserSchema), userController.create.bind(userController));

/**
 * @route   PUT /api/v1/users/:id
 * @desc    Update user by ID
 * @access  Admin only
 */
router.put('/:id', authorize('admin'), validate(updateUserSchema), userController.update.bind(userController));

/**
 * @route   DELETE /api/v1/users/:id
 * @desc    Delete user by ID
 * @access  Admin only
 */
router.delete('/:id', authorize('admin'), validate(userIdSchema), userController.remove.bind(userController));

export default router;
