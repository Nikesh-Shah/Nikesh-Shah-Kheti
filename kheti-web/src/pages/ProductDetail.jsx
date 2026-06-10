import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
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
  ChevronLeft,
  RotateCcw,
  Store,
  Clock,
  CheckCircle,
  CreditCard,
  Banknote,
  Wallet,
  Zap,
  Loader2,
  AlertCircle,
  Package,
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import { useGetProductByIdQuery } from "@/store/api/productApi";
import { useGetReviewsByProductIdQuery } from "@/store/api/reviewApi";
import { useAddItemToCartMutation, useGetCartByUserIdQuery } from "@/store/api/cartApi";
import { useAddToWishlistMutation, useRemoveFromWishlistMutation, useGetWishlistQuery } from "@/store/api/wishlistApi";
import { useCreateOrderMutation } from "@/store/api/orderApi";
import { useInitiateEsewaPaymentMutation, useCreatePaymentMutation } from "@/store/api/paymentApi";



export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const userId = user?.id || user?.user_id;
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [buyNowOpen, setBuyNowOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");

  // API hooks
  const { data: product, isLoading: productLoading, error: productError } = useGetProductByIdQuery(id);
  const { data: reviews = [], isLoading: reviewsLoading } = useGetReviewsByProductIdQuery(id);
  const wishlistQueryOptions = useMemo(() => ({ skip: !userId }), [userId]);
  const { data: wishlist = [] } = useGetWishlistQuery(userId, wishlistQueryOptions);

  const cartQueryOptions = useMemo(() => ({ skip: !userId }), [userId]);
  const { data: cart } = useGetCartByUserIdQuery(userId, cartQueryOptions);
  const [addItemToCart, { isLoading: addingToCart }] = useAddItemToCartMutation();
  const [addToWishlist] = useAddToWishlistMutation();
  const [removeFromWishlist] = useRemoveFromWishlistMutation();
  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOrderMutation();
  const [initiateEsewaPayment, { isLoading: isInitiatingEsewa }] = useInitiateEsewaPaymentMutation();
  const [createPayment] = useCreatePaymentMutation();

  // Check if product is in wishlist
  const wishlistItem = useMemo(() => {
    return wishlist?.find((item) => item.product_id === Number(id));
  }, [wishlist, id]);

  const isWishlisted = !!wishlistItem;
  const productImages = useMemo(() => {
    if (!product) return [];

    if (Array.isArray(product.image_urls) && product.image_urls.length > 0) {
      return product.image_urls.filter(Boolean);
    }

    return product.image_url ? [product.image_url] : [];
  }, [product]);
  const currentImageIndex = productImages.length > 0
    ? Math.min(selectedImage, productImages.length - 1)
    : 0;

  useEffect(() => {
    if (!product?.product_id) return;
    const key = "recentProducts";
    let stored = [];
    try {
      stored = JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      stored = [];
    }
    const next = [product.product_id, ...stored.filter((id) => id !== product.product_id)];
    localStorage.setItem(key, JSON.stringify(next.slice(0, 12)));
  }, [product?.product_id]);

  const handleNextImage = () => {
    if (productImages.length <= 1) return;
    setSelectedImage((prev) => (prev + 1) % productImages.length);
  };

  const handlePrevImage = () => {
    if (productImages.length <= 1) return;
    setSelectedImage((prev) => (prev - 1 + productImages.length) % productImages.length);
  };

  // Calculate discount and averages
  const averageRating = useMemo(() => {
    if (!reviews || reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + review.rating, 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  // Loading state
  if (productLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading product details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Error state
  if (productError || !product) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-4">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
            <p className="text-muted-foreground">Product not found</p>
            <Button onClick={() => navigate("/marketplace")}>Back to Marketplace</Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const handleAddToCart = async () => {
    if (!user) {
      toast.error("Please login to add items to cart");
      navigate("/login");
      return;
    }

    try {
      // Get or use existing cart
      const cartId = cart?.cart_id;
      
      if (!cartId) {
        toast.error("Unable to access cart. Please try again.");
        return;
      }

      await addItemToCart({
        cart_id: cartId,
        product_id: product.product_id,
        quantity,
      }).unwrap();

      toast.success(`${product.name} added to cart!`, {
        description: `${quantity} ${product.unit} from ${product.farmer.first_name} ${product.farmer.last_name}`,
      });
    } catch (error) {
      console.error("Add to cart error:", error);
      toast.error(error?.data?.error || "Failed to add to cart");
    }
  };

  const handleBuyNow = async () => {
    if (!userId) {
      toast.error("Please login to buy products");
      navigate("/login");
      return;
    }

    if (user?.buyer) {
      const userAddress = [user.buyer.address, user.buyer.city].filter(Boolean).join(", ");
      if (userAddress) {
        setDeliveryAddress(userAddress);
      }
    }

    setBuyNowOpen(true);
  };

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim()) {
      toast.error("Please enter delivery address");
      return;
    }

    try {
      const orderItems = [
        {
          product_id: product.product_id,
          farmer_id: product.farmer_id,
          quantity: quantity,
          unit_price: product.price,
          line_total: product.price * quantity,
        },
      ];

      const deliveryFee = 50;
      const subtotal = product.price * quantity;
      const total = subtotal + deliveryFee;

      const orderData = {
        user_id: userId,
        total_amount: total,
        status: "PENDING",
        delivery_address: deliveryAddress,
        order_items: orderItems,
      };

      const order = await createOrder(orderData).unwrap();

      if (paymentMethod === "esewa") {
        const esewaResponse = await initiateEsewaPayment({ order_id: order.order_id }).unwrap();
        const { esewaPaymentUrl, esewaFormData } = esewaResponse;

        const form = document.createElement("form");
        form.method = "POST";
        form.action = esewaPaymentUrl;

        Object.entries(esewaFormData).forEach(([key, value]) => {
          const input = document.createElement("input");
          input.type = "hidden";
          input.name = key;
          input.value = value;
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
        return;
      }

      await createPayment({
        order_id: order.order_id,
        payment_method: "cod",
        amount: total,
        status: "PENDING",
      }).unwrap();

      setOrderPlaced(true);
      setTimeout(() => {
        setOrderPlaced(false);
        setBuyNowOpen(false);
        toast.success("Order placed successfully!");
        navigate("/buyer/orders");
      }, 2000);
    } catch (error) {
      console.error("Order creation failed:", error);
      toast.error(error?.data?.error || "Failed to place order");
    }
  };

  const handleChatWithSeller = () => {
    if (!user) {
      toast.error("Please login to chat with seller");
      navigate("/login");
      return;
    }
    navigate("/buyer/chat", { state: { farmerId: product.farmer_id } });
  };

  const handleWishlistToggle = async () => {
    if (!user) {
      toast.error("Please login to manage wishlist");
      navigate("/login");
      return;
    }

    try {
      if (isWishlisted) {
        await removeFromWishlist(wishlistItem.wishlist_id).unwrap();
        toast.success("Removed from wishlist");
      } else {
        await addToWishlist({
          userId: user.id,
          productId: product.product_id,
        }).unwrap();
        toast.success("Added to wishlist");
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      toast.error(error?.data?.error || "Failed to update wishlist");
    }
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
              {product.category?.name || "Products"}
            </Link>
            <ChevronRight className="h-3 w-3 text-muted-foreground" />
            <span className="text-muted-foreground truncate max-w-[200px]">{product.name}</span>
          </nav>

          {/* Main Product Section - 3 Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column - Image Gallery */}
            <div className="lg:col-span-4 space-y-3">
              {/* Main Image */}
              <div className="aspect-square bg-gradient-to-br from-secondary via-secondary/80 to-accent/20 rounded-lg flex items-center justify-center relative border border-border overflow-hidden">
                {productImages.length > 0 ? (
                  <img
                    src={productImages[currentImageIndex]}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-muted-foreground text-center">
                    <Package className="h-24 w-24 mx-auto mb-2" />
                    <p>No image available</p>
                  </div>
                )}
                {productImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      className="absolute left-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/80 text-foreground shadow hover:bg-white"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5 mx-auto" />
                    </button>
                    <button
                      type="button"
                      onClick={handleNextImage}
                      className="absolute right-2 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/80 text-foreground shadow hover:bg-white"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5 mx-auto" />
                    </button>
                  </>
                )}
              </div>

              {productImages.length > 1 && (
                <div className="relative">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {productImages.map((imageUrl, index) => (
                      <button
                        key={`${imageUrl}-${index}`}
                        type="button"
                        onClick={() => setSelectedImage(index)}
                        className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border-2 transition-colors ${
                          currentImageIndex === index ? "border-primary" : "border-border hover:border-primary/50"
                        }`}
                      >
                        <img
                          src={imageUrl}
                          alt={`${product.name} ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Center Column - Product Info */}
            <div className="lg:col-span-5 space-y-4">
              {/* Title */}
              <h1 className="text-xl lg:text-2xl font-semibold text-foreground leading-tight">
                {product.name}
              </h1>

              {/* Ratings */}
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const full = star <= Math.floor(averageRating);
                    const half = !full && star === Math.floor(averageRating) + 1 && averageRating % 1 >= 0.25;
                    if (half) {
                      return (
                        <div key={star} className="relative h-4 w-4">
                          <Star className="absolute h-4 w-4 text-muted-foreground stroke-2" fill="none" />
                          <div className="absolute overflow-hidden w-[50%]">
                            <Star className="h-4 w-4 text-yellow-500 stroke-2" fill="none" />
                          </div>
                        </div>
                      );
                    }
                    return (
                      <Star
                        key={star}
                        className={`h-4 w-4 stroke-2 ${full ? "text-yellow-500" : "text-muted-foreground"}`}
                        fill="none"
                      />
                    );
                  })}
                </div>
                <Link to="#reviews" className="text-primary text-sm hover:underline">
                  {averageRating} ({reviews.length} {reviews.length === 1 ? 'Rating' : 'Ratings'})
                </Link>
              </div>

              {/* Seller */}
              <div className="text-sm">
                <span className="text-muted-foreground">Sold by: </span>
                <Link to={`/farmer/${product.farmer_id}`} className="text-primary hover:underline">
                  {product.farmer.first_name} {product.farmer.last_name}
                </Link>
              </div>

              <Separator />

              {/* Price */}
              <div className="space-y-1">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-primary">
                    Rs. {product.price}
                  </span>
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
                  {product.quantity} {product.unit} available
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
                  disabled={addingToCart || product.status === 'SOLD_OUT'}
                >
                  {addingToCart ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  ) : (
                    <ShoppingCart className="mr-2 h-5 w-5" />
                  )}
                  {product.status === 'SOLD_OUT' ? 'Sold Out' : 'Add to Cart'}
                </Button>
              </div>

              {/* Wishlist & Share */}
              <div className="flex items-center gap-4 pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className={isWishlisted ? "text-destructive" : "text-muted-foreground"}
                  onClick={handleWishlistToggle}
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
                    <p className="font-semibold text-foreground">
                      {product.farmer.first_name} {product.farmer.last_name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {product.farmer.municipality}, {product.farmer.district}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-primary border-primary hover:bg-primary hover:text-primary-foreground"
                    onClick={handleChatWithSeller}
                  >
                    <MessageSquare className="h-4 w-4 mr-1" />
                    Chat
                  </Button>
                </div>

                <Button variant="outline" className="w-full" asChild>
                  <Link to={`/farmer/${product.farmer_id}`}>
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
              <div className="flex">
                <span className="text-muted-foreground min-w-[140px]">Category</span>
                <span className="text-foreground">{product.category?.name || 'N/A'}</span>
              </div>
              <div className="flex">
                <span className="text-muted-foreground min-w-[140px]">Unit</span>
                <span className="text-foreground">{product.unit}</span>
              </div>
              <div className="flex">
                <span className="text-muted-foreground min-w-[140px]">Status</span>
                <span className="text-foreground capitalize">{product.status.toLowerCase().replace('_', ' ')}</span>
              </div>
              <div className="flex">
                <span className="text-muted-foreground min-w-[140px]">Harvest Date</span>
                <span className="text-foreground">
                  {new Date(product.harvest_date).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Ratings Section */}
          <div className="mt-6 border border-border rounded-lg p-6" id="reviews">
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Ratings & Reviews of {product.name}
            </h2>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <p className="text-4xl font-bold text-foreground">{averageRating}/5</p>
                <div className="flex items-center gap-1 justify-center mt-1">
                  {[1, 2, 3, 4, 5].map((star) => {
                    const full = star <= Math.floor(averageRating);
                    const half = !full && star === Math.floor(averageRating) + 1 && averageRating % 1 >= 0.25;
                    if (half) {
                      return (
                        <div key={star} className="relative h-4 w-4">
                          <Star className="absolute h-4 w-4 text-muted-foreground stroke-2" fill="none" />
                          <div className="absolute overflow-hidden w-[50%]">
                            <Star className="h-4 w-4 text-yellow-500 stroke-2" fill="none" />
                          </div>
                        </div>
                      );
                    }
                    return (
                      <Star
                        key={star}
                        className={`h-4 w-4 stroke-2 ${full ? "text-yellow-500" : "text-muted-foreground"}`}
                        fill="none"
                      />
                    );
                  })}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{reviews.length} Ratings</p>
              </div>
            </div>

            {/* Reviews List */}
            {reviewsLoading ? (
              <div className="mt-6 pt-6 border-t border-border text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
                <p className="text-sm text-muted-foreground mt-2">Loading reviews...</p>
              </div>
            ) : reviews.length > 0 ? (
              <div className="mt-6 pt-6 border-t border-border space-y-6">
                {reviews.map((review) => (
                  <div key={review.review_id}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3 w-3 stroke-2 ${
                              star <= review.rating
                                ? "text-yellow-500"
                                : "text-muted-foreground"
                            }`}
                            fill="none"
                          />
                        ))}
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    {review.comment && (
                      <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-2">
                      by {review.user?.buyer?.first_name || 'Anonymous'} • Verified Purchase
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-6 pt-6 border-t border-border text-center text-muted-foreground">
                <p>No reviews yet. Be the first to review this product!</p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />

      <Dialog open={buyNowOpen} onOpenChange={setBuyNowOpen}>
        <DialogContent className="sm:max-w-md">
          {orderPlaced ? (
            <div className="flex flex-col items-center justify-center py-8">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <CheckCircle className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Order Placed!</h3>
              <p className="text-sm text-muted-foreground text-center">
                Your order has been placed successfully
              </p>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-primary" />
                  Checkout
                </DialogTitle>
                <DialogDescription className="sr-only">
                  Enter delivery address and choose a payment method to place your order.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 mt-2">
                <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                  <h4 className="font-medium text-sm text-foreground">Order Summary</h4>
                  <div className="text-sm space-y-1">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Items (1)</span>
                      <span>Rs. {(product.price * quantity).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Delivery</span>
                      <span>Rs. 50</span>
                    </div>
                    <Separator className="my-2" />
                    <div className="flex justify-between font-semibold">
                      <span>Total</span>
                      <span className="text-primary">
                        Rs. {(product.price * quantity + 50).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Delivery Address</Label>
                  <Input
                    id="address"
                    placeholder="Enter your full address (Street, City)"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Payment Method</Label>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-1 gap-2">
                    <label
                      htmlFor="cod"
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        paymentMethod === "cod"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-muted/50"
                      }`}
                    >
                      <RadioGroupItem value="cod" id="cod" />
                      <Banknote className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Cash on Delivery</p>
                        <p className="text-xs text-muted-foreground">Pay when you receive</p>
                      </div>
                    </label>
                    <label
                      htmlFor="esewa"
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                        paymentMethod === "esewa"
                          ? "border-primary bg-primary/5"
                          : "border-border hover:bg-muted/50"
                      }`}
                    >
                      <RadioGroupItem value="esewa" id="esewa" />
                      <Wallet className="h-5 w-5 text-muted-foreground" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">eSewa</p>
                        <p className="text-xs text-muted-foreground">Pay with eSewa digital wallet</p>
                      </div>
                    </label>
                  </RadioGroup>
                </div>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePlaceOrder}
                  disabled={isCreatingOrder || isInitiatingEsewa}
                >
                  {isCreatingOrder || isInitiatingEsewa
                    ? "Processing..."
                    : paymentMethod === "esewa"
                      ? `Pay with eSewa - Rs.${(product.price * quantity + 50).toFixed(2)}`
                      : `Place Order - Rs.${(product.price * quantity + 50).toFixed(2)}`
                  }
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
