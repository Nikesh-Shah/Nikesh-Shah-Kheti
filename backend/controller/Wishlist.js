import prisma from '../config/prismaClient.js';

// Get user's wishlist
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
      data: wishlist,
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

// Add product to wishlist
export const addToWishlist = async (req, res) => {
  try {
    const { userId, productId } = req.body;

    // Check if product exists
    const product = await prisma.product.findUnique({
      where: { product_id: parseInt(productId) },
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Check if already in wishlist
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

    // Add to wishlist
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
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Product added to wishlist',
      data: wishlistItem,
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

// Remove product from wishlist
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

// Check if product is in wishlist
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

// Clear entire wishlist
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
