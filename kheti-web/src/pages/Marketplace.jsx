import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetAllCategoriesQuery } from "@/store/api/categoryApi";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CategoryFilter from "@/components/marketplace/CategoryFilter";
import ProductCard from "@/components/marketplace/ProductCard";
import { Package, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Marketplace = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("recommended");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [availability, setAvailability] = useState("all");
  const [sellerType, setSellerType] = useState("all");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [productTypeFilter, setProductTypeFilter] = useState("all");
  const [unitFilter, setUnitFilter] = useState("all");

  const queryParam = searchParams.get("q") || "";

  useEffect(() => {
    setSearchQuery(queryParam);
  }, [queryParam]);

  // Fetch products and categories from API
  const { data: products = [], isLoading: productsLoading, isError: productsError } = useGetAllProductsQuery(
    queryParam ? { q: queryParam } : undefined
  );
  const { data: categoriesData = [], isLoading: categoriesLoading, isError: categoriesError } = useGetAllCategoriesQuery();

  // Map category names to icons
  const getCategoryIcon = (categoryName) => {
    const iconMap = {
      grains: "Wheat",
      grain: "Wheat",
      vegetables: "Salad",
      vegetable: "Salad",
      fruits: "Apple",
      fruit: "Apple",
      spices: "Leaf",
      spice: "Leaf",
      dairy: "Milk",
      honey: "Droplet",
      pulses: "Bean",
      pulse: "Bean",
      seeds: "Sprout",
      seed: "Sprout",
    };
    
    const normalizedName = categoryName?.toLowerCase().trim();
    return iconMap[normalizedName] || "Package";
  };

  // Format categories from API
  const categories = useMemo(() => {
    const allCategory = { id: "all", label: "All Products", icon: "ShoppingCart" };
    
    if (!categoriesData || categoriesData.length === 0) {
      return [allCategory];
    }

    const formattedCategories = categoriesData.map((cat) => ({
      id: cat.category_id,
      label: cat.name,
      icon: cat.image_url || getCategoryIcon(cat.name),
    }));

    return [allCategory, ...formattedCategories];
  }, [categoriesData]);

  const uniqueProductTypes = useMemo(() => {
    if (!Array.isArray(products)) return [];
    return Array.from(new Set(products.map((product) => product.product_type).filter(Boolean)));
  }, [products]);

  const uniqueUnits = useMemo(() => {
    if (!Array.isArray(products)) return [];
    return Array.from(new Set(products.map((product) => product.unit).filter(Boolean)));
  }, [products]);


  // Filter and sort products from API
  const filteredProducts = Array.isArray(products)
    ? products.filter((product) => {
        const minPriceValue = minPrice ? Number(minPrice) : null;
        const maxPriceValue = maxPrice ? Number(maxPrice) : null;
        const matchesCategory = selectedCategory === "all" || product.category_id === selectedCategory;
        const matchesSearch = product.name?.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesMinPrice = minPriceValue === null || product.price >= minPriceValue;
        const matchesMaxPrice = maxPriceValue === null || product.price <= maxPriceValue;
        const matchesAvailability = availability === "all" || product.status === availability;
        const currentSellerType = product.vendor_id ? "VENDOR" : "FARMER";
        const matchesSellerType = sellerType === "all" || currentSellerType === sellerType;
        const matchesRating = ratingFilter === "all" || (product.rating || 0) >= Number(ratingFilter);
        const matchesProductType = productTypeFilter === "all" || product.product_type === productTypeFilter;
        const matchesUnit = unitFilter === "all" || product.unit === unitFilter;

        return (
          matchesCategory
          && matchesSearch
          && matchesMinPrice
          && matchesMaxPrice
          && matchesAvailability
          && matchesSellerType
          && matchesRating
          && matchesProductType
          && matchesUnit
        );
      })
    : [];

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "rating":
        return (b.rating || 0) - (a.rating || 0);
      default:
        return 0;
    }
  });

  const isLoading = productsLoading || categoriesLoading;
  const isError = productsError || categoriesError;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <CategoryFilter
        categories={categories}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      {/* Products Section */}
      <section className="flex-1 py-10">
        <div className="container mx-auto px-4">
          {/* Filters */}
          <div className="flex flex-col gap-4 mb-6">
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  placeholder="Min price"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-28"
                />
                <Input
                  type="number"
                  placeholder="Max price"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-28"
                />
              </div>

              <Select value={availability} onValueChange={setAvailability}>
                <SelectTrigger className="w-40 bg-card">
                  <SelectValue placeholder="Availability" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All status</SelectItem>
                  <SelectItem value="AVAILABLE">Available</SelectItem>
                  <SelectItem value="SOLD_OUT">Sold out</SelectItem>
                  <SelectItem value="PENDING">Pending</SelectItem>
                  <SelectItem value="HARVESTING">Harvesting</SelectItem>
                </SelectContent>
              </Select>

              <Select value={sellerType} onValueChange={setSellerType}>
                <SelectTrigger className="w-40 bg-card">
                  <SelectValue placeholder="Seller type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All sellers</SelectItem>
                  <SelectItem value="FARMER">Farmer</SelectItem>
                  <SelectItem value="VENDOR">Vendor</SelectItem>
                </SelectContent>
              </Select>

              <Select value={ratingFilter} onValueChange={setRatingFilter}>
                <SelectTrigger className="w-32 bg-card">
                  <SelectValue placeholder="Rating" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All ratings</SelectItem>
                  <SelectItem value="4">4+ stars</SelectItem>
                  <SelectItem value="3">3+ stars</SelectItem>
                  <SelectItem value="2">2+ stars</SelectItem>
                </SelectContent>
              </Select>

              <Select value={productTypeFilter} onValueChange={setProductTypeFilter}>
                <SelectTrigger className="w-44 bg-card">
                  <SelectValue placeholder="Product type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All types</SelectItem>
                  {uniqueProductTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={unitFilter} onValueChange={setUnitFilter}>
                <SelectTrigger className="w-32 bg-card">
                  <SelectValue placeholder="Unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All units</SelectItem>
                  {uniqueUnits.map((unit) => (
                    <SelectItem key={unit} value={unit}>
                      {unit}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                  setAvailability("all");
                  setSellerType("all");
                  setRatingFilter("all");
                  setProductTypeFilter("all");
                  setUnitFilter("all");
                }}
              >
                Clear filters
              </Button>
            </div>
          </div>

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
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={`product-skeleton-${index}`}
                  className="rounded-2xl border border-border bg-card p-4 animate-pulse"
                >
                  <div className="h-40 w-full rounded-xl bg-muted mb-4" />
                  <div className="h-4 w-3/4 rounded bg-muted mb-2" />
                  <div className="h-4 w-1/2 rounded bg-muted mb-4" />
                  <div className="h-8 w-full rounded bg-muted" />
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="text-center py-20 text-red-500">Failed to load products. Please try again later.</div>
          ) : sortedProducts.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {sortedProducts.map((product, index) => (
                <ProductCard key={product.product_id} product={product} index={index} />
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