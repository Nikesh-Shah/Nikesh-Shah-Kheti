import prisma from '../config/prismaClient.js';

/**
 * Create a review
 * POST /api/reviews
 */
export const createReview = async (req, res) => {
  try {
    const { product_id, order_id, rating, comment } = req.body;
    const user_id = req.userId;

    // Validate rating
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if user already reviewed this product
    const existingReview = await prisma.review.findUnique({
      where: {
        user_id_product_id_order_id: {
          user_id,
          product_id,
          order_id: order_id || null,
        },
      },
    });

    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this product' });
    }

    const review = await prisma.review.create({
      data: {
        user_id,
        product_id,
        order_id,
        rating,
        comment,
      },
      include: {
        user: {
          include: {
            buyer: true,
            farmer: true,
          },
        },
        product: true,
      },
    });

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create review', details: err.message });
  }
};

/**
 * Get all reviews
 * GET /api/reviews
 */
export const getAllReviews = async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      include: {
        user: {
          include: {
            buyer: true,
            farmer: true,
          },
        },
        product: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews', details: err.message });
  }
};

/**
 * Get reviews by product ID
 * GET /api/reviews/product/:productId
 */
export const getReviewsByProductId = async (req, res) => {
  try {
    const { productId } = req.params;
    const reviews = await prisma.review.findMany({
      where: { product_id: Number(productId) },
      include: {
        user: {
          include: {
            buyer: true,
            farmer: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews', details: err.message });
  }
};

/**
 * Get reviews by user ID
 * GET /api/reviews/user/:userId
 */
export const getReviewsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const reviews = await prisma.review.findMany({
      where: { user_id: Number(userId) },
      include: {
        product: true,
      },
      orderBy: {
        created_at: 'desc',
      },
    });
    res.status(200).json(reviews);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews', details: err.message });
  }
};

/**
 * Update a review
 * PUT /api/reviews/:id
 */
export const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const user_id = req.userId;

    // Check if review exists and belongs to user
    const existingReview = await prisma.review.findUnique({
      where: { review_id: Number(id) },
    });

    if (!existingReview) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (existingReview.user_id !== user_id) {
      return res.status(403).json({ error: 'You can only update your own reviews' });
    }

    const review = await prisma.review.update({
      where: { review_id: Number(id) },
      data: {
        rating,
        comment,
      },
      include: {
        user: {
          include: {
            buyer: true,
            farmer: true,
          },
        },
        product: true,
      },
    });

    res.status(200).json(review);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update review', details: err.message });
  }
};

/**
 * Delete a review
 * DELETE /api/reviews/:id
 */
export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.userId;

    // Check if review exists and belongs to user
    const existingReview = await prisma.review.findUnique({
      where: { review_id: Number(id) },
    });

    if (!existingReview) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (existingReview.user_id !== user_id) {
      return res.status(403).json({ error: 'You can only delete your own reviews' });
    }

    await prisma.review.delete({
      where: { review_id: Number(id) },
    });

    res.status(200).json({ message: 'Review deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete review', details: err.message });
  }
};
