import express from 'express';
import { getAllUsers, getUserById, updateUser, deleteUser, getFarmerByUserId, updateFarmer } from '../controller/User.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Get all users (Admin only)
router.get('/', getAllUsers);

// Get user by ID
router.get('/:id', getUserById);

// Update user
router.put('/:id', updateUser);

// Delete user
router.delete('/:id', deleteUser);

// Get farmer profile by user ID
router.get('/farmer/:userId', getFarmerByUserId);

// Update farmer profile (with optional image upload)
router.put('/farmers/:farmerId', upload.single('profile_image'), updateFarmer);

export default router;
