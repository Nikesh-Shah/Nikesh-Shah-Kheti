import { useMemo } from "react";
import { useSelector } from "react-redux";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetOrdersByUserIdQuery } from "@/store/api/orderApi";
import BuyerHero from "@/components/buyer-home/BuyerHero";
import BuyerOrderSummaryCard from "@/components/buyer-home/BuyerOrderSummaryCard";
import BuyerHighlights from "@/components/buyer-home/BuyerHighlights";
import BuyerFeaturedProductsSection from "@/components/buyer-home/BuyerFeaturedProductsSection";
import BuyerFlashDealsSection from "@/components/buyer-home/BuyerFlashDealsSection";
import { useGetAllCategoriesQuery } from "@/store/api/categoryApi";
import BuyerBestSellersSection from "@/components/buyer-home/BuyerBestSellersSection";
import BuyerRecentlyViewedSection from "@/components/buyer-home/BuyerRecentlyViewedSection";
import BuyerRecommendationsSection from "@/components/buyer-home/BuyerRecommendationsSection";

const RECENT_PRODUCTS_KEY = "recentProducts";

const BuyerHome = () => {
  const { user } = useSelector((state) => state.auth);
  const userId = user?.id || user?.user_id;

  const { data: products = [], isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: categoriesData = [], isLoading: categoriesLoading } = useGetAllCategoriesQuery();
  // eslint-disable-next-line no-unused-vars
  const { data: orders = [], isLoading: ordersLoading } = useGetOrdersByUserIdQuery(userId, { skip: !userId });

  const categories = useMemo(() => {
    const allCategory = { id: "all", label: "All Products", image_url: null };
    const formatted = categoriesData.map((cat) => ({
      id: cat.category_id,
      label: cat.name,
      image_url: cat.image_url || null,
    }));
    return [allCategory, ...formatted];
  }, [categoriesData]);

  const flashDealProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 8);
  }, [products]);

  const featuredProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.rating || 0) - (a.rating || 0))
      .slice(0, 4);
  }, [products]);

  const bestSellers = useMemo(() => {
    const soldOut = [...products]
      .filter((product) => product.status === "SOLD_OUT")
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 4);

    if (soldOut.length >= 4) return soldOut;

    const firstCategoryId = categoriesData?.[0]?.category_id;
    if (!firstCategoryId) return soldOut;

    return products
      .filter((product) => product.category_id === firstCategoryId)
      .slice(0, 4);
  }, [products, categoriesData]);

  const recentProducts = useMemo(() => {
    if (!Array.isArray(products)) return [];
    let stored = [];
    try {
      stored = JSON.parse(localStorage.getItem(RECENT_PRODUCTS_KEY) || "[]");
    } catch {
      stored = [];
    }
    const ids = stored.filter((value) => Number.isFinite(value));
    const productById = new Map(products.map((product) => [product.product_id, product]));
    return ids.map((id) => productById.get(id)).filter(Boolean).slice(0, 8);
  }, [products]);

  // eslint-disable-next-line no-unused-vars
  const orderSummary = useMemo(() => {
    if (!Array.isArray(orders)) {
      return { total: 0, pending: 0, shipped: 0, delivered: 0 };
    }
    const summary = { total: orders.length, pending: 0, shipped: 0, delivered: 0 };
    orders.forEach((order) => {
      const status = String(order.status || "").toUpperCase();
      if (status === "PENDING" || status === "PROCESSING") summary.pending += 1;
      if (status === "SHIPPED") summary.shipped += 1;
      if (status === "DELIVERED" || status === "COMPLETED") summary.delivered += 1;
    });
    return summary;
  }, [orders]);

  const isLoading = productsLoading || categoriesLoading;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 pb-24 md:pb-0">
        <BuyerHero categories={categories} />

        <BuyerFlashDealsSection products={flashDealProducts} />
        <BuyerFeaturedProductsSection isLoading={isLoading} products={featuredProducts} />
        <BuyerBestSellersSection products={bestSellers} />
        <BuyerRecentlyViewedSection products={recentProducts} />
        <BuyerRecommendationsSection products={featuredProducts} />
      </main>

      <Footer />
    </div>
  );
};

export default BuyerHome;
