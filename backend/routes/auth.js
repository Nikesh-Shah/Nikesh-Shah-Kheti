import express from 'express';
import { register, login, googleAuth, googleCallback, completeOAuthProfile, getCurrentUser } from '../controller/auth.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/google', (req, res, next) => {
  const role = req.query.role; // Only registration will have a role
  googleAuth(role)(req, res, next);
});
router.get('/google/callback', googleCallback);
router.post('/complete-profile', completeOAuthProfile);

// Protected route to get current user
router.get('/me', authenticate, getCurrentUser);

export default router;