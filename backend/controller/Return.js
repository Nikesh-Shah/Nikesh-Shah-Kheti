import prisma from '../config/prismaClient.js';

/**
 * Create a return request
 * POST /api/returns
 */
export const createReturn = async (req, res) => {
  try {
    const { order_id, reason, description } = req.body;
    const user_id = req.userId;

    // Check if order exists and belongs to user
    const order = await prisma.order.findUnique({
      where: { order_id: Number(order_id) },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    if (order.user_id !== user_id) {
      return res.status(403).json({ error: 'This order does not belong to you' });
    }

    // Check if order is delivered
    if (order.status !== 'DELIVERED') {
      return res.status(400).json({ error: 'Can only return delivered orders' });
    }

    // Check if return already exists for this order
    const existingReturn = await prisma.return.findFirst({
      where: {
        order_id: Number(order_id),
        user_id,
      },
    });

    if (existingReturn) {
      return res.status(400).json({ error: 'Return request already exists for this order' });
    }

    const returnRequest = await prisma.return.create({
      data: {
        order_id: Number(order_id),
        user_id,
        reason,
        description,
        refund_amount: order.total_amount,
      },
    });

    res.status(201).json(returnRequest);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create return request', details: err.message });
  }
};

/**
 * Get all returns (Admin only)
 * GET /api/returns
 */
export const getAllReturns = async (req, res) => {
  try {
    const returns = await prisma.return.findMany({
      include: {
        user: {
          include: {
            buyer: true,
          },
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });
    res.status(200).json(returns);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch returns', details: err.message });
  }
};

/**
 * Get returns by user ID
 * GET /api/returns/user/:userId
 */
export const getReturnsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const returns = await prisma.return.findMany({
      where: { user_id: Number(userId) },
      orderBy: {
        created_at: 'desc',
      },
    });
    res.status(200).json(returns);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch returns', details: err.message });
  }
};

/**
 * Get return by ID
 * GET /api/returns/:id
 */
export const getReturnById = async (req, res) => {
  try {
    const { id } = req.params;
    const returnRequest = await prisma.return.findUnique({
      where: { return_id: Number(id) },
      include: {
        user: {
          include: {
            buyer: true,
          },
        },
      },
    });

    if (!returnRequest) {
      return res.status(404).json({ error: 'Return request not found' });
    }

    res.status(200).json(returnRequest);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch return', details: err.message });
  }
};

/**
 * Update return status (Admin only)
 * PUT /api/returns/:id
 */
export const updateReturnStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, refund_amount } = req.body;

    const updateData = {
      status,
    };

    if (refund_amount !== undefined) {
      updateData.refund_amount = refund_amount;
    }

    if (status === 'APPROVED') {
      updateData.approved_at = new Date();
    } else if (status === 'COMPLETED') {
      updateData.completed_at = new Date();
    }

    const returnRequest = await prisma.return.update({
      where: { return_id: Number(id) },
      data: updateData,
      include: {
        user: {
          include: {
            buyer: true,
          },
        },
      },
    });

    res.status(200).json(returnRequest);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update return', details: err.message });
  }
};

/**
 * Cancel return request (User can cancel their own pending requests)
 * DELETE /api/returns/:id
 */
export const cancelReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const user_id = req.userId;

    const returnRequest = await prisma.return.findUnique({
      where: { return_id: Number(id) },
    });

    if (!returnRequest) {
      return res.status(404).json({ error: 'Return request not found' });
    }

    if (returnRequest.user_id !== user_id) {
      return res.status(403).json({ error: 'You can only cancel your own return requests' });
    }

    if (returnRequest.status !== 'REQUESTED') {
      return res.status(400).json({ error: 'Can only cancel pending return requests' });
    }

    await prisma.return.delete({
      where: { return_id: Number(id) },
    });

    res.status(200).json({ message: 'Return request cancelled successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel return', details: err.message });
  }
};
