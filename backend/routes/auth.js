import express from 'express';
import { register, login, logout, googleAuth, googleCallback, completeOAuthProfile, getCurrentUser, forgotPassword, verifyOTP, resetPassword, updateProfile, changePassword } from '../controller/auth.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', authenticate, logout);

router.post('/forgot-password', forgotPassword);
router.post('/verify-otp', verifyOTP);
router.post('/reset-password', resetPassword);

router.get('/google', (req, res, next) => {
  const role = req.query.role; 
  googleAuth(role)(req, res, next);
});
router.get('/google/callback', googleCallback);
router.post('/complete-profile', completeOAuthProfile);

router.get('/me', authenticate, getCurrentUser);

router.put('/profile', authenticate, upload.single('profile_image'), updateProfile);
router.put('/change-password', authenticate, changePassword);

export default router;