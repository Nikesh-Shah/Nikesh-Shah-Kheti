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

router.use(authenticate);

router.get('/', getLogs);

router.get('/stats', getLogStats);

router.get('/actions', getLogActions);

router.get('/export', exportLogs);

router.delete('/cleanup', cleanupLogs);

export default router;
