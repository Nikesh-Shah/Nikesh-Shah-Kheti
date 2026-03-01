import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Heart, MapPin, Star, ShoppingCart, Zap, MessageCircle, Loader2, CreditCard, Banknote, Wallet, CheckCircle } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { useGetCartByUserIdQuery, useCreateCartMutation, useAddItemToCartMutation } from "@/store/api/cartApi";
import { useGetOrCreateChatMutation } from "@/store/api/chatApi";
import { useGetWishlistQuery, useAddToWishlistMutation, useRemoveFromWishlistMutation } from "@/store/api/wishlistApi";
import { useCreateOrderMutation } from "@/store/api/orderApi";
import { useInitiateEsewaPaymentMutation, useCreatePaymentMutation } from "@/store/api/paymentApi";
import { useMemo, useState } from "react";

const ProductCard = ({ product, index }) => {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const userId = user?.id || user?.user_id;
  
  const { data: cart, isLoading: cartLoading, refetch } = useGetCartByUserIdQuery(userId, { skip: !userId });
  const [createCart] = useCreateCartMutation();
  const [addItemToCart, { isLoading: adding }] = useAddItemToCartMutation();
  const [getOrCreateChat, { isLoading: creatingChat }] = useGetOrCreateChatMutation();
  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOrderMutation();
  const [initiateEsewaPayment, { isLoading: isInitiatingEsewa }] = useInitiateEsewaPaymentMutation();
  const [createPayment] = useCreatePaymentMutation();
  
  // Wishlist hooks
  const { data: wishlist = [] } = useGetWishlistQuery(userId, { skip: !userId });
  const [addToWishlist, { isLoading: addingToWishlist }] = useAddToWishlistMutation();
  const [removeFromWishlist, { isLoading: removingFromWishlist }] = useRemoveFromWishlistMutation();

  // Buy Now state
  const [buyNowOpen, setBuyNowOpen] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [quantity, setQuantity] = useState(1);

  // Check if product is in wishlist
  const wishlistItem = useMemo(() => {
    return wishlist?.find((item) => item.product_id === product.product_id);
  }, [wishlist, product.product_id]);

  const isInWishlist = !!wishlistItem;
  const wishlistLoading = addingToWishlist || removingFromWishlist;

  // Calculate totals for buy now
  const subtotal = product.price * quantity;
  const deliveryFee = 50;
  const total = subtotal + deliveryFee;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!userId) {
      toast.error("Please login to add items to cart.", { duration: 1000, dismissible: true });
      return;
    }
    try {
      let cartId = cart?.cart_id || cart?.id;
      if (!cartId) {
        // Create cart if not exists
        const res = await createCart({ user_id: userId }).unwrap();
        cartId = res.cart_id || res.id;
        await refetch();
      }
      await addItemToCart({ cart_id: cartId, product_id: product.product_id, quantity: 1 }).unwrap();
      toast.success(`${product.name} added to cart!`, {
        duration: 1000,
        dismissible: true,
      });
    } catch (err) {
      toast.error("Failed to add to cart.", {
        duration: 1000,
        dismissible: true,
      });
    }
  };

  const handleContactFarmer = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      toast.error("Please login to contact the farmer", { duration: 1000, dismissible: true });
      navigate("/login");
      return;
    }

    // Check if token exists
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Session expired. Please login again.", { duration: 1000, dismissible: true });
      navigate("/login");
      return;
    }

    // Validate user ID
    if (!user.id) {
      console.error("User object:", user);
      toast.error("Invalid user session. Please login again.", { duration: 1000, dismissible: true });
      navigate("/login");
      return;
    }

    // Validate farmer ID
    const farmerId = product.farmer_id || product.user_id;
    if (!farmerId) {
      console.error("Product object:", product);
      toast.error("Invalid product data. Cannot contact farmer.", { duration: 1000, dismissible: true });
      return;
    }

    console.log("Creating chat with:", { buyerId: user.id, farmerId });

    try {
      const result = await getOrCreateChat({
        buyerId: user.id,
        farmerId: farmerId,
      }).unwrap();

      toast.success("Opening chat...", { duration: 1000, dismissible: true });
      // Navigate with chat_id and product context to pre-select the chat
      navigate("/buyer/chat", { 
        state: { 
          chatId: result.data.chat_id,
          productContext: {
            product_id: product.product_id,
            name: product.name,
            price: product.price,
            unit: product.unit,
            image_url: product.image_url,
            image: product.image
          }
        } 
      });
    } catch (error) {
      console.error("Error creating chat:", error);
      if (error.status === 401) {
        toast.error("Session expired. Please login again.", { duration: 1000, dismissible: true });
        navigate("/login");
      } else {
        toast.error("Failed to open chat. Please try again.", { duration: 1000, dismissible: true });
      }
    }
  };

  const handleWishlistToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!userId) {
      toast.error("Please login to add items to wishlist", { duration: 1000, dismissible: true });
      navigate("/login");
      return;
    }

    try {
      if (isInWishlist) {
        await removeFromWishlist(wishlistItem.wishlist_id).unwrap();
        toast.success("Removed from wishlist", { duration: 1000, dismissible: true });
      } else {
        await addToWishlist({ 
          userId: userId, 
          productId: product.product_id 
        }).unwrap();
        toast.success("Added to wishlist!", { duration: 1000, dismissible: true });
      }
    } catch (error) {
      console.error("Wishlist error:", error);
      toast.error(error?.data?.message || error?.data?.error || "Failed to update wishlist", { 
        duration: 2000, 
        dismissible: true 
      });
    }
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!userId) {
      toast.error("Please login to buy products", { duration: 1000, dismissible: true });
      navigate("/login");
      return;
    }

    // Pre-fill address with user's buyer data
    if (user?.buyer) {
      const userAddress = [
        user.buyer.address,
        user.buyer.city
      ].filter(Boolean).join(", ");
      
      if (userAddress) {
        setDeliveryAddress(userAddress);
      }
    }

    setBuyNowOpen(true);
  };

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim()) {
      toast.error("Please enter delivery address", { duration: 1000, dismissible: true });
      return;
    }

    try {
      const orderItems = [{
        product_id: product.product_id,
        farmer_id: product.farmer_id,
        quantity: quantity,
        unit_price: product.price,
        line_total: product.price * quantity,
      }];

      const orderData = {
        user_id: userId,
        total_amount: total,
        status: "PENDING",
        delivery_address: deliveryAddress,
        order_items: orderItems,
      };

      const order = await createOrder(orderData).unwrap();

      if (paymentMethod === 'esewa') {
        // Initiate eSewa payment
        const esewaResponse = await initiateEsewaPayment({ order_id: order.order_id }).unwrap();

        // Build and submit eSewa form
        const { esewaPaymentUrl, esewaFormData } = esewaResponse;
        
        const form = document.createElement('form');
        form.method = 'POST';
        form.action = esewaPaymentUrl;

        // Spread into new object since RTK Query freezes responses
        const formPayload = { ...esewaFormData };

        Object.entries(formPayload).forEach(([key, value]) => {
          const input = document.createElement('input');
          input.type = 'hidden';
          input.name = key;
          input.value = value;
          form.appendChild(input);
        });

        document.body.appendChild(form);
        form.submit();
        return;
      }

      // COD flow
      await createPayment({
        order_id: order.order_id,
        payment_method: 'cod',
        amount: total,
        status: 'PENDING',
      }).unwrap();

      setOrderPlaced(true);
      setTimeout(() => {
        setOrderPlaced(false);
        setBuyNowOpen(false);
        toast.success("Order placed successfully!", { duration: 1000, dismissible: true });
        navigate("/buyer/orders");
      }, 2000);
    } catch (error) {
      console.error("Order creation failed:", error);
      toast.error(error?.data?.error || "Failed to place order", { duration: 1000, dismissible: true });
    }
  };

  return (
    <>
    <Card
      className="group relative overflow-hidden border-0 shadow-kheti-sm hover:shadow-kheti-lg transition-all duration-500 animate-fade-in bg-card"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Hover Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <Link to={`/product/${product.product_id}`}>
        <div className="relative overflow-hidden">
          {/* Product Image */}
          <div className="aspect-square bg-gradient-to-br from-secondary via-secondary/80 to-accent/20 flex items-center justify-center relative overflow-hidden">
            {product.image_url ? (
              <img 
                src={product.image_url} 
                alt={product.name}
                className="w-full h-full object-cover object-center transform group-hover:scale-110 transition-transform duration-500"
              />
            ) : (
              <span className="text-7xl transform group-hover:scale-110 transition-transform duration-500">
                {product.image}
              </span>
            )}
            
            {/* Category Badge */}
            <Badge 
              className="absolute top-3 left-3 bg-background/90 backdrop-blur-sm text-foreground border-0 shadow-sm capitalize"
            >
              {product.category?.name || "Uncategorized"}
            </Badge>
            
            {/* Wishlist Button */}
            <button 
              className={`absolute top-3 right-3 p-2.5 rounded-full backdrop-blur-sm transition-all duration-300 ${
                isInWishlist 
                  ? "bg-destructive/90 text-white hover:bg-destructive" 
                  : "bg-background/90 text-muted-foreground hover:text-destructive hover:bg-background"
              }`}
              onClick={handleWishlistToggle}
              disabled={wishlistLoading}
            >
              {wishlistLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Heart className={`h-4 w-4 ${isInWishlist ? "fill-current" : ""}`} />
              )}
            </button>
          </div>
        </div>
      </Link>

      <CardContent className="p-4 space-y-2">
        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span>
            {typeof product.farmer === 'object' && product.farmer.district
              ? product.farmer.district
              : product.location || 'Location not specified'}
          </span>
        </div>

        {/* Product Name */}
        <Link to={`/product/${product.product_id}`}>
          <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Farmer */}
        <p className="text-sm text-muted-foreground">
          by <span className="text-primary/80 font-medium">
            {typeof product.farmer === 'object' 
              ? `${product.farmer.first_name} ${product.farmer.last_name}`.trim()
              : product.farmer}
          </span>
        </p>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => {
              const rating = product.rating || 0;
              const full = star <= Math.floor(rating);
              const half = !full && star === Math.floor(rating) + 1 && rating % 1 >= 0.25;
              if (half) {
                return (
                  <div key={star} className="relative h-4 w-4">
                    <Star className="absolute h-4 w-4 text-gray-300 stroke-2" fill="none" />
                    <div className="absolute overflow-hidden w-[50%]">
                      <Star className="h-4 w-4 text-yellow-400 stroke-2" fill="none" />
                    </div>
                  </div>
                );
              }
              return (
                <Star
                  key={star}
                  className={`h-4 w-4 stroke-2 ${full ? "text-yellow-400" : "text-gray-300"}`}
                  fill="none"
                />
              );
            })}
          </div>
          <span className="text-sm font-medium text-muted-foreground">
            {product.rating > 0 ? `${product.rating} (${product.reviewCount || 0})` : "No reviews"}
          </span>
        </div>

        {/* Price & Quantity */}
        <div className="flex items-end justify-between pt-2 border-t border-border/50">
          <div>
            <span className="text-2xl font-bold text-primary">₹{product.price}</span>
            <span className="text-sm text-muted-foreground">/{product.unit}</span>
          </div>
          <span className="text-xs text-muted-foreground bg-secondary/80 px-2 py-1 rounded-md">
            {product.quantity} {product.unit}
          </span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="outline"
                size="icon"
                className="h-10 w-10 border-2 border-green-600 text-green-600 bg-white hover:bg-green-600 hover:text-white transition-all"
                onClick={handleContactFarmer}
                disabled={creatingChat}
              >
                {creatingChat ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <MessageCircle className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Chat with seller</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button 
                variant="outline"
                size="icon"
                className="h-10 w-10 border-2 border-green-600 text-green-600 bg-white hover:bg-green-600 hover:text-white transition-all"
                onClick={handleAddToCart}
                disabled={adding}
              >
                {adding ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShoppingCart className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Add to cart</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <Button 
          className="flex-1 h-10 font-medium shadow-kheti-sm hover:shadow-kheti-md transition-all bg-primary text-primary-foreground border-2 border-primary hover:bg-white hover:text-green-600 hover:border-green-600"
          onClick={handleBuyNow}
        >
          <Zap className="h-4 w-4 mr-1.5" />
          Buy Now
        </Button>
      </CardFooter>
    </Card>

    {/* Buy Now Checkout Dialog */}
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
                Checkout - {product.name}
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4 mt-2">
              {/* Order Summary */}
              <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                <h4 className="font-medium text-sm text-foreground">Order Summary</h4>
                <div className="text-sm space-y-1">
                  {/* Quantity Selector */}
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-muted-foreground">Quantity</span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1}
                      >
                        -
                      </Button>
                      <span className="w-8 text-center font-medium">{quantity}</span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setQuantity(Math.min(product.quantity, quantity + 1))}
                        disabled={quantity >= product.quantity}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                  <Separator />
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Delivery</span>
                    <span>₹{deliveryFee}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-primary">₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="space-y-2">
                <Label htmlFor="buyNowAddress">Delivery Address</Label>
                <Input 
                  id="buyNowAddress"
                  placeholder="Enter your full address (Street, City)" 
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-1 gap-2">
                  <label 
                    htmlFor="cod-buy"
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
                    }`}
                  >
                    <RadioGroupItem value="cod" id="cod-buy" />
                    <Banknote className="h-5 w-5 text-muted-foreground" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">Cash on Delivery</p>
                      <p className="text-xs text-muted-foreground">Pay when you receive</p>
                    </div>
                  </label>
                  <label 
                    htmlFor="esewa-buy"
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      paymentMethod === 'esewa' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
                    }`}
                  >
                    <RadioGroupItem value="esewa" id="esewa-buy" />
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
                  : paymentMethod === 'esewa' 
                    ? `Pay with eSewa - Rs.${total.toFixed(2)}`
                    : `Place Order - Rs.${total.toFixed(2)}`
                }
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  </>
  );
};

export default ProductCard;