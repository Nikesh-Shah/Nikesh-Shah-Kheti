import express from 'express';
import { register, login, googleAuth, googleCallback, completeOAuthProfile } from '../controller/auth.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);

router.get('/google', (req, res, next) => {
  const role = req.query.role; // Only registration will have a role
  googleAuth(role)(req, res, next);
});
router.get('/google/callback', googleCallback);
router.post('/complete-profile', completeOAuthProfile);

export default router;