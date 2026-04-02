import express from 'express';
import { getAllUsers, getUserById, updateUser, deleteUser, getFarmerByUserId, updateFarmer } from '../controller/User.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getAllUsers);

router.get('/:id', getUserById);

router.put('/:id', updateUser);

router.delete('/:id', deleteUser);

router.get('/farmer/:userId', getFarmerByUserId);

router.put('/farmers/:farmerId', upload.single('profile_image'), updateFarmer);

export default router;
