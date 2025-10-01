import express from 'express';
import { getAllUsers, getUserById, updateUser, deleteUser, getFarmerByUserId, updateFarmer, verifyVendor } from '../controller/User.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authenticate);

router.get('/', getAllUsers);

router.get('/:id', getUserById);

router.put('/:id', updateUser);

router.delete('/:id', deleteUser);

router.get('/farmer/:userId', getFarmerByUserId);

router.put(
  '/farmers/:farmerId',
  upload.fields([
    { name: 'profile_image', maxCount: 1 },
    { name: 'pan_image', maxCount: 1 },
    { name: 'license_image', maxCount: 1 },
  ]),
  updateFarmer
);

router.put('/vendors/:userId/verify', authorize(['ADMIN']), verifyVendor);

export default router;
