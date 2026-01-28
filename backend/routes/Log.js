import express from 'express';
import {
  getLogs,
  getLogStats,
  getLogActions,
  exportLogs,
  cleanupLogs,
} from '../controller/Log.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get activity logs with filtering and pagination
router.get('/', getLogs);

// Get log statistics
router.get('/stats', getLogStats);

// Get available log action types
router.get('/actions', getLogActions);

// Export logs to JSON
router.get('/export', exportLogs);

// Cleanup old logs (admin only - add role check in production)
router.delete('/cleanup', cleanupLogs);

export default router;
