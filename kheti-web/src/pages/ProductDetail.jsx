import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ShoppingCart,
  MessageSquare,
  MapPin,
  Star,
  Truck,
  Shield,
  Minus,
  Plus,
  Heart,
  Share2,
  ChevronRight,
  RotateCcw,
  Store,
  Clock,
  CheckCircle,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";

// Mock products data
const products = [
  {
    id: 1,
    name: "Organic Basmati Rice",
    category: "Grains",
    price: 85,
    originalPrice: 120,
    unit: "kg",
    available: "500 kg",
    description:
      "Premium quality organic basmati rice grown without pesticides or chemical fertilizers. Long grain variety with excellent aroma and taste. Perfect for biriyani, pulao, and daily meals. This rice is sourced directly from the farms of Pokhara valley where traditional farming methods are used.",
    images: ["🌾", "🌾", "🌾", "🌾", "🌾"],
    farmer: {
      name: "Ram Sharma",
      farm: "Green Valley Farm",
      location: "Pokhara, Nepal",
      rating: 4.8,
      positiveRating: 92,
      shipOnTime: 98,
      responseRate: 95,
      totalSales: 234,
    },
    specifications: [
      { label: "Brand", value: "Green Valley" },
      { label: "Type", value: "Basmati Long Grain" },
      { label: "Organic", value: "Yes - Certified" },
      { label: "Harvest", value: "January 2024" },
      { label: "Shelf Life", value: "12 months" },
    ],
    ratings: { total: 156, average: 4.8 },
    questions: 12,
  },
  {
    id: 2,
    name: "Fresh Red Tomatoes",
    category: "Vegetables",
    price: 40,
    originalPrice: 60,
    unit: "kg",
    available: "200 kg",
    description:
      "Fresh, juicy red tomatoes grown in natural conditions. Rich in vitamins and perfect for cooking, salads, and making sauces. Handpicked for quality assurance.",
    images: ["🍅", "🍅", "🍅", "🍅", "🍅"],
    farmer: {
      name: "Sita Rai",
      farm: "Sunrise Organic Farm",
      location: "Chitwan, Nepal",
      rating: 4.6,
      positiveRating: 86,
      shipOnTime: 100,
      responseRate: 88,
      totalSales: 156,
    },
    specifications: [
      { label: "Brand", value: "Sunrise Organic" },
      { label: "Type", value: "Red Tomatoes" },
      { label: "Organic", value: "Yes" },
      { label: "Harvest", value: "This Week" },
      { label: "Shelf Life", value: "7-10 days" },
    ],
    ratings: { total: 89, average: 4.6 },
    questions: 8,
  },
  {
    id: 3,
    name: "Green Cardamom",
    category: "Spices",
    price: 1200,
    originalPrice: 1500,
    unit: "kg",
    available: "50 kg",
    description: "Premium green cardamom from Ilam, Nepal. Known for its strong aroma and flavor.",
    images: ["🌿", "🌿", "🌿", "🌿", "🌿"],
    farmer: {
      name: "Bikram Gurung",
      farm: "Himalayan Spice Farm",
      location: "Ilam, Nepal",
      rating: 4.9,
      positiveRating: 96,
      shipOnTime: 99,
      responseRate: 92,
      totalSales: 312,
    },
    specifications: [
      { label: "Brand", value: "Himalayan Spice" },
      { label: "Type", value: "Green Cardamom" },
      { label: "Grade", value: "Premium A" },
      { label: "Harvest", value: "December 2023" },
      { label: "Shelf Life", value: "24 months" },
    ],
    ratings: { total: 78, average: 4.9 },
    questions: 19,
  },
];

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [isWishlisted, setIsWishlisted] = useState(false);

  const product = products.find((p) => p.id === Number(id)) || products[0];
  const discount = Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);

  const handleAddToCart = () => {
    toast.success(`${product.name} added to cart!`, {
      description: `${quantity} ${product.unit} from ${product.farmer.name}`,
    });
  };

  const handleBuyNow = () => {
    toast.success(`${product.name} added to cart!`);
    navigate("/buyer/cart");
  };

  const handleChatWithSeller = () => {
    navigate("/buyer/chat", { state: { farmerId: product.farmer.name } });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 py-4">
        <div className="container mx-auto px-4">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm mb-4 flex-wrap">
            <Link to="/marketplace" className="text-primary hover:underline">
              Marketplace
            </Link>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
            <Link to="/marketplace" className="text-primary hover:underline">
              {product.category}
            </Link>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground truncate max-w-[200px]">{product.name}</span>
          </nav>

          {/* Main Product Section - 3 Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column - Image Gallery */}
            <div className="lg:col-span-4 space-y-3">
              {/* Main Image */}
              <div className="aspect-square bg-gradient-to-br from-secondary via-secondary/80 to-accent/20 rounded-lg flex items-center justify-center relative border border-border">
                <span className="text-[8rem] lg:text-[10rem]">{product.images[selectedImage]}</span>
              </div>

              {/* Thumbnail Gallery */}
              <div className="flex gap-2 overflow-x-auto pb-2">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`flex-shrink-0 w-16 h-16 rounded-md border-2 flex items-center justify-center bg-secondary/50 transition-all ${
                      selectedImage === idx
                        ? "border-primary"
                        : "border-transparent hover:border-muted-foreground/30"
                    }`}
                  >
                    <span className="text-2xl">{img}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Center Column - Product Info */}
            <div className="lg:col-span-5 space-y-4">
              {/* Title */}
              <h1 className="text-xl lg:text-2xl font-semibold text-foreground leading-tight">
                {product.name}
              </h1>

              {/* Ratings & Questions */}
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.floor(product.ratings.average)
                          ? "fill-yellow-500 text-yellow-500"
                          : "text-muted-foreground"
                      }`}
                    />
                  ))}
                </div>
                <Link to="#reviews" className="text-primary text-sm hover:underline">
                  Ratings {product.ratings.total}
                </Link>
                <span className="text-muted-foreground">|</span>
                <Link to="#questions" className="text-primary text-sm hover:underline">
                  {product.questions} Answered Questions
                </Link>
              </div>

              {/* Brand */}
              <div className="text-sm">
                <span className="text-muted-foreground">Brand: </span>
                <Link to="#" className="text-primary hover:underline">
                  {product.farmer.farm}
                </Link>
                <span className="text-muted-foreground mx-2">|</span>
                <Link to="#" className="text-primary hover:underline">
                  More from {product.farmer.name}
                </Link>
              </div>

              <Separator />

              {/* Price */}
              <div className="space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-primary">
                    Rs. {product.price}
                  </span>
                  <span className="text-lg text-muted-foreground line-through">
                    Rs. {product.originalPrice}
                  </span>
                  <Badge variant="destructive" className="text-sm">
                    -{discount}%
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">per {product.unit}</p>
              </div>

              <Separator />

              {/* Quantity Selector */}
              <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground min-w-[80px]">Quantity</span>
                <div className="flex items-center border border-border rounded-md">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-none"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="w-12 text-center font-medium">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 rounded-none"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <span className="text-sm text-muted-foreground">
                  {product.available} available
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <Button
                  size="lg"
                  className="flex-1 h-12 text-base font-semibold bg-primary text-primary-foreground border-2 border-primary hover:bg-white hover:text-green-600 hover:border-green-600"
                  onClick={handleBuyNow}
                >
                  <Zap className="mr-2 h-5 w-5" />
                  Buy Now
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="flex-1 h-12 text-base font-semibold border-2 border-green-600 text-green-600 bg-white hover:bg-green-600 hover:text-white"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Add to Cart
                </Button>
              </div>

              {/* Wishlist & Share */}
              <div className="flex items-center gap-4 pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className={isWishlisted ? "text-destructive" : "text-muted-foreground"}
                  onClick={() => {
                    setIsWishlisted(!isWishlisted);
                    toast.success(isWishlisted ? "Removed from wishlist" : "Added to wishlist");
                  }}
                >
                  <Heart className={`h-4 w-4 mr-2 ${isWishlisted ? "fill-current" : ""}`} />
                  {isWishlisted ? "Wishlisted" : "Add to Wishlist"}
                </Button>
                <Button variant="ghost" size="sm" className="text-muted-foreground">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            {/* Right Column - Delivery & Seller Info */}
            <div className="lg:col-span-3 space-y-4">
              {/* Delivery Options Card */}
              <div className="border border-border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-foreground">Delivery Options</h3>
                  <span className="text-xs text-muted-foreground">ⓘ</span>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm text-foreground">Kathmandu, Nepal</p>
                    <Link to="#" className="text-primary text-sm hover:underline">
                      CHANGE
                    </Link>
                  </div>
                </div>

                <Separator />

                <div className="flex items-start gap-3">
                  <Truck className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">Standard Delivery</p>
                    <p className="text-xs text-muted-foreground">Get by 26-27 Jan</p>
                  </div>
                  <span className="text-sm font-medium">Rs. 60</span>
                </div>

                <div className="flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-primary flex-shrink-0" />
                  <p className="text-sm text-foreground">Cash on Delivery Available</p>
                </div>
              </div>

              {/* Return & Warranty Card */}
              <div className="border border-border rounded-lg p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-foreground">Return & Warranty</h3>
                  <span className="text-xs text-muted-foreground">ⓘ</span>
                </div>

                <div className="flex items-center gap-3">
                  <RotateCcw className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  <p className="text-sm text-foreground">7 Days Easy Returns</p>
                </div>

                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                  <p className="text-sm text-foreground">Quality Guaranteed</p>
                </div>
              </div>

              {/* Seller Card */}
              <div className="border border-border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground">Sold by</p>
                    <p className="font-semibold text-foreground">{product.farmer.name}</p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-primary border-primary hover:bg-primary/5"
                    onClick={handleChatWithSeller}
                  >
                    <MessageSquare className="h-4 w-4 mr-1" />
                    Chat
                  </Button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold text-primary">{product.farmer.positiveRating}%</p>
                    <p className="text-xs text-muted-foreground">Positive Rating</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-primary">{product.farmer.shipOnTime}%</p>
                    <p className="text-xs text-muted-foreground">Ship on Time</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-primary">{product.farmer.responseRate}%</p>
                    <p className="text-xs text-muted-foreground">Response Rate</p>
                  </div>
                </div>

                <Button variant="outline" className="w-full" asChild>
                  <Link to={`/farmer/${product.id}`}>
                    <Store className="h-4 w-4 mr-2" />
                    GO TO STORE
                  </Link>
                </Button>
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="mt-8 border border-border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-foreground mb-4">Description</h2>
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Specifications */}
            <h3 className="text-lg font-semibold text-foreground mt-6 mb-4">Specifications</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {product.specifications.map((spec, idx) => (
                <div key={idx} className="flex">
                  <span className="text-muted-foreground min-w-[140px]">{spec.label}</span>
                  <span className="text-foreground">{spec.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Ratings Section */}
          <div className="mt-6 border border-border rounded-lg p-6" id="reviews">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Ratings & Reviews of {product.name}
            </h2>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-4xl font-bold text-foreground">{product.ratings.average}/5</p>
                <div className="flex items-center gap-1 justify-center mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.floor(product.ratings.average)
                          ? "fill-yellow-500 text-yellow-500"
                          : "text-muted-foreground"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{product.ratings.total} Ratings</p>
              </div>
            </div>

            {/* Sample Review */}
            <div className="mt-6 pt-6 border-t border-border">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground">12 Jan 2024</span>
              </div>
              <p className="text-sm text-foreground font-medium">Excellent quality!</p>
              <p className="text-sm text-muted-foreground mt-1">
                The rice quality is amazing. Cooked perfectly and has a wonderful aroma. Will order again.
              </p>
              <p className="text-xs text-muted-foreground mt-2">by Buyer123 • Verified Purchase</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
