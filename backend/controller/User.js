import prisma from '../config/prismaClient.js';
import cloudinary from '../config/cloudinary.js';
import { logCRUD, LogActions } from '../services/loggingService.js';
import { notifyVendorVerified } from '../services/notificationService.js';

const mapVendorAsFarmer = (vendor) => {
  if (!vendor) return null;
  return {
    farmer_id: vendor.vendor_id,
    user_id: vendor.user_id,
    first_name: vendor.first_name,
    last_name: vendor.last_name,
    phone: vendor.phone,
    province: vendor.province,
    district: vendor.district,
    municipality: vendor.municipality,
    profile_image: vendor.profile_image || null,
    is_verified: vendor.is_verified,
    pan_image: vendor.pan_image || null,
    license_image: vendor.license_image || null,
    created_at: vendor.created_at,
    updated_at: vendor.updated_at,
  };
};

const getProfileByRole = (user) => {
  if (user.role === 'FARMER') return user.farmer;
  if (user.role === 'VENDOR') return user.vendor;
  return user.buyer;
};

const transformUser = (user) => {
  const profile = getProfileByRole(user);
  const farmerAlias = user.role === 'VENDOR' ? mapVendorAsFarmer(user.vendor) : user.farmer;

  return {
    user_id: user.user_id,
    email: user.email,
    role: user.role,
    created_at: user.created_at,
    updated_at: user.updated_at,
    first_name: profile?.first_name || null,
    last_name: profile?.last_name || null,
    phone: profile?.phone || null,
    province: user.farmer?.province || user.vendor?.province || null,
    district: user.farmer?.district || user.vendor?.district || user.buyer?.district || null,
    municipality: user.farmer?.municipality || user.vendor?.municipality || null,
    city: user.buyer?.city || null,
    address: user.buyer?.address || null,
    profile_image: profile?.profile_image || null,
    is_verified: user.role === 'VENDOR' ? Boolean(user.vendor?.is_verified) : null,
    farmer: farmerAlias || null,
    vendor: user.vendor || null,
    buyer: user.buyer || null,
  };
};

const uploadFileToCloudinary = async (file, folder = 'kheti/profiles') => {
  if (!file) return null;
  const b64 = Buffer.from(file.buffer).toString('base64');
  const dataURI = `data:${file.mimetype};base64,${b64}`;
  const uploadResult = await cloudinary.uploader.upload(dataURI, {
    folder,
    resource_type: 'auto',
  });
  return uploadResult.secure_url;
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        farmer: true,
        vendor: true,
        buyer: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    res.status(200).json(users.map(transformUser));
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch users',
      error: error.message,
    });
  }
};

export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await prisma.user.findUnique({
      where: { user_id: Number(id) },
      include: {
        farmer: true,
        vendor: true,
        buyer: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.status(200).json(transformUser(user));
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user',
      error: error.message,
    });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body };

    delete updateData.password;
    delete updateData.googleId;

    const userId = Number(id);
    const existingUser = await prisma.user.findUnique({
      where: { user_id: userId },
      include: {
        farmer: true,
        vendor: true,
        buyer: true,
      },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    const userUpdate = {};
    if (updateData.email !== undefined) userUpdate.email = updateData.email;
    if (updateData.role !== undefined) userUpdate.role = updateData.role;

    const profileUpdate = {
      first_name: updateData.first_name,
      last_name: updateData.last_name,
      phone: updateData.phone,
      province: updateData.province,
      district: updateData.district,
      municipality: updateData.municipality,
      city: updateData.city,
      address: updateData.address,
    };

    const hasProfileUpdates = Object.values(profileUpdate).some((value) => value !== undefined);

    if (Object.keys(userUpdate).length > 0) {
      await prisma.user.update({
        where: { user_id: userId },
        data: userUpdate,
      });
    }

    if (hasProfileUpdates) {
      if (existingUser.role === 'FARMER' && existingUser.farmer) {
        await prisma.farmer.update({
          where: { farmer_id: existingUser.farmer.farmer_id },
          data: {
            first_name: profileUpdate.first_name,
            last_name: profileUpdate.last_name,
            phone: profileUpdate.phone,
            province: profileUpdate.province,
            district: profileUpdate.district,
            municipality: profileUpdate.municipality,
          },
        });
      }

      if (existingUser.role === 'VENDOR' && existingUser.vendor) {
        await prisma.vendor.update({
          where: { vendor_id: existingUser.vendor.vendor_id },
          data: {
            first_name: profileUpdate.first_name,
            last_name: profileUpdate.last_name,
            phone: profileUpdate.phone,
            province: profileUpdate.province,
            district: profileUpdate.district,
            municipality: profileUpdate.municipality,
          },
        });
      }

      if (existingUser.role === 'BUYER' && existingUser.buyer) {
        await prisma.buyer.update({
          where: { buyer_id: existingUser.buyer.buyer_id },
          data: {
            first_name: profileUpdate.first_name,
            last_name: profileUpdate.last_name,
            phone: profileUpdate.phone,
            city: profileUpdate.city,
            address: profileUpdate.address,
          },
        });
      }
    }

    const user = await prisma.user.findUnique({
      where: { user_id: userId },
      include: {
        farmer: true,
        vendor: true,
        buyer: true,
      },
    });

    await logCRUD(req.userId, LogActions.USER_UPDATE, 'User', userId, `Updated user: ${user?.email || existingUser.email}`);

    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: transformUser(user),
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

export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const userId = Number(id);
    const user = await prisma.user.findUnique({ where: { user_id: userId } });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    await prisma.user.delete({
      where: { user_id: userId },
    });

    await logCRUD(req.userId, LogActions.USER_DELETE, 'User', userId, `Deleted user: ${user?.email || 'Unknown'}`);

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
    const user = await prisma.user.findUnique({
      where: { user_id: Number(userId) },
      include: {
        farmer: true,
        vendor: true,
      },
    });

    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.role === 'FARMER' && user.farmer) {
      return res.json(user.farmer);
    }
    if (user.role === 'VENDOR' && user.vendor) {
      return res.json(mapVendorAsFarmer(user.vendor));
    }

    return res.status(404).json({ error: 'Seller profile not found' });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
};

export const updateFarmer = async (req, res) => {
  try {
    const { farmerId } = req.params;
    const { first_name, last_name, phone, province, district, municipality } = req.body;

    const profileImageFile = req.files?.profile_image?.[0] || req.file;
    const panImageFile = req.files?.pan_image?.[0];
    const licenseImageFile = req.files?.license_image?.[0];

    const existingFarmer = await prisma.farmer.findUnique({
      where: { farmer_id: Number(farmerId) },
    });

    if (existingFarmer) {
      const profileImageUrl = (await uploadFileToCloudinary(profileImageFile, 'kheti/profiles')) || existingFarmer.profile_image;

      const updatedFarmer = await prisma.farmer.update({
        where: { farmer_id: Number(farmerId) },
        data: {
          first_name,
          last_name,
          phone,
          province,
          district,
          municipality,
          profile_image: profileImageUrl,
        },
      });

      await logCRUD(
        req.userId,
        LogActions.PROFILE_UPDATE,
        'Farmer',
        updatedFarmer.farmer_id,
        `Updated farmer profile: ${first_name} ${last_name}`
      );

      return res.status(200).json({
        success: true,
        message: 'Farmer profile updated successfully',
        data: updatedFarmer,
      });
    }

    const existingVendor = await prisma.vendor.findUnique({
      where: { vendor_id: Number(farmerId) },
    });

    if (!existingVendor) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    const profileImageUrl = (await uploadFileToCloudinary(profileImageFile, 'kheti/profiles')) || existingVendor.profile_image;
    const panImageUrl = (await uploadFileToCloudinary(panImageFile, 'kheti/vendor-documents')) || existingVendor.pan_image;
    const licenseImageUrl = (await uploadFileToCloudinary(licenseImageFile, 'kheti/vendor-documents')) || existingVendor.license_image;

    const updatedVendor = await prisma.vendor.update({
      where: { vendor_id: Number(farmerId) },
      data: {
        first_name,
        last_name,
        phone,
        province,
        district,
        municipality,
        profile_image: profileImageUrl,
        pan_image: panImageUrl,
        license_image: licenseImageUrl,
      },
    });

    await logCRUD(
      req.userId,
      LogActions.PROFILE_UPDATE,
      'Vendor',
      updatedVendor.vendor_id,
      `Updated vendor profile: ${first_name} ${last_name}`
    );

    return res.status(200).json({
      success: true,
      message: 'Vendor profile updated successfully',
      data: mapVendorAsFarmer(updatedVendor),
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
      error: error.message,
    });
  }
};

export const verifyVendor = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await prisma.user.findUnique({
      where: { user_id: Number(userId) },
      include: { vendor: true },
    });

    if (!user || user.role !== 'VENDOR' || !user.vendor) {
      return res.status(404).json({
        success: false,
        message: 'Vendor not found',
      });
    }

    const verifiedVendor = await prisma.vendor.update({
      where: { vendor_id: user.vendor.vendor_id },
      data: { is_verified: true },
    });

    await notifyVendorVerified({ user_id: user.user_id });

    await logCRUD(
      req.userId,
      LogActions.USER_UPDATE,
      'Vendor',
      verifiedVendor.vendor_id,
      `Vendor verified: ${user.email}`
    );

    res.status(200).json({
      success: true,
      message: 'Vendor verified successfully',
      data: mapVendorAsFarmer(verifiedVendor),
    });
  } catch (error) {
    console.error('Error verifying vendor:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify vendor',
      error: error.message,
    });
  }
};
