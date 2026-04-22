import prisma from '../config/prismaClient.js';


export const createReview = async (req, res) => {
  try {
    const { product_id, order_id, rating, comment } = req.body;
    const user_id = req.userId;

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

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


export const updateReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const user_id = req.userId;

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


export const deleteReview = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.userId;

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

export const topRatingsByUser = async (req, res) => {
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
      orderBy: [
        { rating: 'desc' },
        { created_at: 'desc' },
      ],
      take: 4,
    });
    res.status(200).json(reviews);
  } catch (err) {
    res
      .status(500)
      .json({ error: 'Failed to fetch top ratings', details: err.message });
  }
};
