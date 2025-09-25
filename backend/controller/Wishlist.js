import prisma from '../config/prismaClient.js';

const mapVendorAsFarmer = (vendor) => {
  if (!vendor) return null;
  return {
    farmer_id: vendor.vendor_id,
    first_name: vendor.first_name,
    last_name: vendor.last_name,
    province: vendor.province,
    district: vendor.district,
    municipality: vendor.municipality,
    profile_image: vendor.profile_image || null,
    is_verified: vendor.is_verified,
  };
};

const mapProductForResponse = (product) => {
  if (!product) return null;
  return {
    ...product,
    farmer_id: product.farmer_id ?? product.vendor_id ?? null,
    farmer: product.farmer || mapVendorAsFarmer(product.vendor),
  };
};

const mapWishlistItem = (item) => ({
  ...item,
  product: mapProductForResponse(item.product),
});

export const getWishlist = async (req, res) => {
  try {
    const { userId } = req.params;

    const wishlist = await prisma.wishlist.findMany({
      where: {
        user_id: parseInt(userId),
      },
      include: {
        product: {
          include: {
            category: true,
            farmer: {
              select: {
                farmer_id: true,
                first_name: true,
                last_name: true,
                province: true,
                district: true,
              },
            },
            vendor: {
              select: {
                vendor_id: true,
                first_name: true,
                last_name: true,
                province: true,
                district: true,
                municipality: true,
                profile_image: true,
                is_verified: true,
              },
            },
          },
        },
      },
      orderBy: {
        added_at: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      message: 'Wishlist retrieved successfully',
      data: wishlist.map(mapWishlistItem),
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wishlist',
      error: error.message,
    });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    const product = await prisma.product.findUnique({
      where: { product_id: parseInt(productId) },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const existingItem = await prisma.wishlist.findUnique({
      where: {
        user_id_product_id: {
          user_id: parseInt(userId),
          product_id: parseInt(productId),
        },
      },
    });

    if (existingItem) {
      return res.status(400).json({
        success: false,
        message: 'Product already in wishlist',
      });
    }

    const wishlistItem = await prisma.wishlist.create({
      data: {
        user_id: parseInt(userId),
        product_id: parseInt(productId),
      },
      include: {
        product: {
          include: {
            category: true,
            farmer: {
              select: {
                farmer_id: true,
                first_name: true,
                last_name: true,
              },
            },
            vendor: {
              select: {
                vendor_id: true,
                first_name: true,
                last_name: true,
                province: true,
                district: true,
                municipality: true,
                profile_image: true,
                is_verified: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Product added to wishlist',
      data: mapWishlistItem(wishlistItem),
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add to wishlist',
      error: error.message,
    });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const { id } = req.params;

    const wishlistItem = await prisma.wishlist.findUnique({
      where: { wishlist_id: parseInt(id) },
    });

    if (!wishlistItem) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist item not found',
      });
    }

    await prisma.wishlist.delete({
      where: { wishlist_id: parseInt(id) },
    });

    res.status(200).json({
      success: true,
      message: 'Product removed from wishlist',
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove from wishlist',
      error: error.message,
    });
  }
};

export const checkWishlist = async (req, res) => {
  try {
    const { userId, productId } = req.query;

    const wishlistItem = await prisma.wishlist.findUnique({
      where: {
        user_id_product_id: {
          user_id: parseInt(userId),
          product_id: parseInt(productId),
        },
      },
    });

    res.status(200).json({
      success: true,
      data: {
        inWishlist: !!wishlistItem,
        wishlistId: wishlistItem?.wishlist_id || null,
      },
    });
  } catch (error) {
    console.error('Error checking wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check wishlist',
      error: error.message,
    });
  }
};

export const clearWishlist = async (req, res) => {
  try {
    const { userId } = req.params;

    await prisma.wishlist.deleteMany({
      where: { user_id: parseInt(userId) },
    });

    res.status(200).json({
      success: true,
      message: 'Wishlist cleared successfully',
    });
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to clear wishlist',
      error: error.message,
    });
  }
};
