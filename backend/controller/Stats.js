import prisma from "../config/prismaClient.js";

export const getPublicStats = async (req, res) => {
  try {
    const [farmerCount, productCount, transactionCount, reviewAggregate] =
      await prisma.$transaction([
        prisma.farmer.count(),
        prisma.product.count(),
        prisma.payment.count({ where: { status: "COMPLETED" } }),
        prisma.review.aggregate({
          _avg: { rating: true },
        }),
      ]);

    const averageRating = reviewAggregate._avg.rating || 0;
    const satisfaction = `${Math.round(averageRating * 20)}%`;
    const formatCount = (count) => `${count.toLocaleString()}+`;

    res.status(200).json({
      stats: [
        { key: "activeFarmers", value: formatCount(farmerCount), label: "Active Farmers" },
        { key: "productsListed", value: formatCount(productCount), label: "Products Listed" },
        { key: "transactions", value: formatCount(transactionCount), label: "Transactions" },
        { key: "satisfaction", value: satisfaction, label: "Satisfaction" },
      ],
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats", details: err.message });
  }
};
