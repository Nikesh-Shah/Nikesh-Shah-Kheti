import { useState } from "react";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MarketplaceHero from "@/components/marketplace/MarketplaceHero";
import CategoryFilter from "@/components/marketplace/CategoryFilter";
import ProductCard from "@/components/marketplace/ProductCard";
import { Package, ArrowUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Marketplace = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");

  // Fetch products from API
  const { data: products = [], isLoading, isError } = useGetAllProductsQuery();

  const categories = [
    { id: "all", label: "All Products", icon: "🛒" },
    { id: "grains", label: "Grains", icon: "🌾" },
    { id: "vegetables", label: "Vegetables", icon: "🥬" },
    { id: "fruits", label: "Fruits", icon: "🍎" },
    { id: "spices", label: "Spices", icon: "🌿" },
    { id: "dairy", label: "Dairy & Honey", icon: "🍯" },
  ];



  // Filter and sort products from API
  const filteredProducts = Array.isArray(products)
    ? products.filter(
        (product) =>
          (selectedCategory === "all" || product.category === selectedCategory) &&
          product.name?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "rating":
        return b.rating - a.rating;
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <MarketplaceHero 
        searchQuery={searchQuery} 
        onSearchChange={setSearchQuery} 
      />

      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      {/* Products Section */}
      <section className="flex-1 py-10">
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                {selectedCategory === "all" 
                  ? "All Products" 
                  : categories.find(c => c.id === selectedCategory)?.label}
              </h2>
              <p className="text-muted-foreground mt-1">
                Showing <span className="font-semibold text-primary">{sortedProducts.length}</span> fresh products
              </p>
            </div>
            
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48 bg-card">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recommended">Recommended</SelectItem>
                  <SelectItem value="price-low">Price: Low to High</SelectItem>
                  <SelectItem value="price-high">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Highest Rated</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Products Grid */}
          {isLoading ? (
            <div className="text-center py-20">Loading products...</div>
          ) : isError ? (
            <div className="text-center py-20 text-red-500">Failed to load products. Please try again later.</div>
          ) : sortedProducts.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedProducts.map((product, index) => (
                <ProductCard key={product.id} product={product} index={index} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
                <Package className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">No products found</h3>
              <p className="text-muted-foreground max-w-md mx-auto">
                Try adjusting your search or filters to find what you're looking for
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Marketplace;