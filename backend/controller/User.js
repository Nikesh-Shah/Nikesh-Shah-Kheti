import prisma from '../config/prismaClient.js';
import cloudinary from '../config/cloudinary.js';
import { logCRUD, LogActions, getRequestMetadata } from '../services/loggingService.js';

// Get all users (Admin only)
export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        farmer: true,
        buyer: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    // Transform data to a flatter structure for easier frontend consumption
    const transformedUsers = users.map(user => {
      const profile = user.farmer || user.buyer;
      return {
        user_id: user.user_id,
        email: user.email,
        role: user.role,
        created_at: user.created_at,
        updated_at: user.updated_at,
        first_name: profile?.first_name || null,
        last_name: profile?.last_name || null,
        phone: profile?.phone || null,
        province: user.farmer?.province || null,
        district: user.farmer?.district || user.buyer?.district || null,
        municipality: user.farmer?.municipality || null,
        city: user.buyer?.city || null,
        address: user.buyer?.address || null,
        profile_image: profile?.profile_image || null,
      };
    });

    res.status(200).json(transformedUsers);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message,
    });
  }
};

// Get user by ID
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { user_id: Number(id) },
      include: {
        farmer: true,
        buyer: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const profile = user.farmer || user.buyer;
    const transformedUser = {
      user_id: user.user_id,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
      updated_at: user.updated_at,
      first_name: profile?.first_name || null,
      last_name: profile?.last_name || null,
      phone: profile?.phone || null,
      province: user.farmer?.province || null,
      district: user.farmer?.district || user.buyer?.district || null,
      municipality: user.farmer?.municipality || null,
      city: user.buyer?.city || null,
      address: user.buyer?.address || null,
      profile_image: profile?.profile_image || null,
    };

    res.status(200).json(transformedUser);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message,
    });
  }
};

// Update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Remove fields that shouldn't be updated directly
    delete updateData.password;
    delete updateData.googleId;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        address: true,
        province: true,
        district: true,
        municipality: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Log user update
    const { ipAddress } = getRequestMetadata(req);
    await logCRUD(req.userId, LogActions.USER_UPDATE, 'User', user.user_id, `Updated user: ${user.email}`);

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: user,
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update user',
      error: error.message,
    });
  }
};

// Delete user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({ where: { user_id: Number(id) } });
    await prisma.user.delete({
      where: { user_id: Number(id) },
    });

    // Log user deletion
    const { ipAddress } = getRequestMetadata(req);
    await logCRUD(req.userId, LogActions.USER_DELETE, 'User', Number(id), `Deleted user: ${user?.email || 'Unknown'}`);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete user',
      error: error.message,
    });
  }
};

export const getFarmerByUserId = async (req, res) => {
  const { userId } = req.params;
    try {
    const farmer = await prisma.farmer.findUnique({
        where: { user_id: Number(userId) }
    });
    if (!farmer) return res.status(404).json({ error: 'Farmer not found' });
    res.json(farmer);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

// Update farmer profile
export const updateFarmer = async (req, res) => {
  try {
    const { farmerId } = req.params;
    const { first_name, last_name, phone, province, district, municipality } = req.body;

    // Check if farmer exists
    const existingFarmer = await prisma.farmer.findUnique({
      where: { farmer_id: Number(farmerId) },
    });

    if (!existingFarmer) {
      return res.status(404).json({
        success: false,
        message: 'Farmer not found',
      });
    }

    let profile_image_url = existingFarmer.profile_image;

    // Upload profile image to Cloudinary if provided
    if (req.file) {
      try {
        // Convert buffer to base64
        const b64 = Buffer.from(req.file.buffer).toString('base64');
        const dataURI = `data:${req.file.mimetype};base64,${b64}`;

        // Upload to Cloudinary
        const uploadResult = await cloudinary.uploader.upload(dataURI, {
          folder: 'kheti/profiles',
          resource_type: 'auto',
        });

        profile_image_url = uploadResult.secure_url;
      } catch (uploadError) {
        console.error('Cloudinary upload error:', uploadError);
        return res.status(500).json({
          success: false,
          message: 'Failed to upload profile image',
          error: uploadError.message,
        });
      }
    }

    // Update farmer profile
    const updatedFarmer = await prisma.farmer.update({
      where: { farmer_id: Number(farmerId) },
      data: {
        first_name,
        last_name,
        phone,
        province,
        district,
        municipality,
        profile_image: profile_image_url,
      },
    });

    // Log farmer profile update
    const { ipAddress, userAgent } = getRequestMetadata(req);
    await logCRUD(
      req.userId,
      LogActions.PROFILE_UPDATE,
      'Farmer',
      updatedFarmer.farmer_id,
      `Updated farmer profile: ${first_name} ${last_name}`,
      ipAddress,
      userAgent
    );

    res.status(200).json({
      success: true,
      message: 'Farmer profile updated successfully',
      data: updatedFarmer,
    });
  } catch (error) {
    console.error('Error updating farmer:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update farmer profile',
      error: error.message,
    });
  }
};
