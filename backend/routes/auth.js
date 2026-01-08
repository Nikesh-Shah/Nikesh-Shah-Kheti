import express from 'express';
import { register, login, googleAuth, googleCallback, completeOAuthProfile } from '../controller/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

// Google OAuth routes
router.get('/google', (req, res, next) => {
  const role = req.query.role || 'BUYER'; // Pass ?role=FARMER for farmer signup
  googleAuth(role)(req, res, next);
});
router.get('/google/callback', googleCallback);
router.post('/complete-profile', completeOAuthProfile);

export default router;