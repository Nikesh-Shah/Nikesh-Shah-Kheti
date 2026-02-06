import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import { Badge } from "@/components/ui/badge";
import { Heart, MapPin, Star, ShoppingCart, Zap } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { useGetCartByUserIdQuery, useCreateCartMutation, useAddItemToCartMutation } from "@/store/api/cartApi";


const ProductCard = ({ product, index }) => {
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const userId = user?.id;
  const { data: cart, isLoading: cartLoading, refetch } = useGetCartByUserIdQuery(userId, { skip: !userId });
  const [createCart] = useCreateCartMutation();
  const [addItemToCart, { isLoading: adding }] = useAddItemToCartMutation();

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!userId) {
      toast.error("Please login to add items to cart.");
      return;
    }
    try {
      let cartId = cart?.id;
      if (!cartId) {
        // Create cart if not exists
        const res = await createCart({ user_id: userId }).unwrap();
        cartId = res.id;
        await refetch();
      }
      await addItemToCart({ cart_id: cartId, product_id: product.id, quantity: 1 }).unwrap();
      toast.success(`${product.name} added to cart!`, {
        description: `1 ${product.unit} from ${product.farmer}`,
      });
    } catch (err) {
      toast.error("Failed to add to cart.");
    }
  };

  const handleBuyNow = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    // Add to cart and navigate to cart page
    await handleAddToCart(e);
    navigate("/buyer/cart");
  };

  return (
    <Card
      className="group relative overflow-hidden border-0 shadow-kheti-sm hover:shadow-kheti-lg transition-all duration-500 animate-fade-in bg-card"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      {/* Hover Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      
      <Link to={`/product/${product.id}`}>
        <div className="relative overflow-hidden">
          {/* Product Image */}
          <div className="aspect-[4/3] bg-gradient-to-br from-secondary via-secondary/80 to-accent/20 flex items-center justify-center relative">
            <span className="text-7xl transform group-hover:scale-110 transition-transform duration-500">
              {product.image}
            </span>
            
            {/* Category Badge */}
            <Badge 
              className="absolute top-3 left-3 bg-background/90 backdrop-blur-sm text-foreground border-0 shadow-sm capitalize"
            >
              {product.category}
            </Badge>
            
            {/* Wishlist Button */}
            <button 
              className="absolute top-3 right-3 p-2.5 rounded-full bg-background/90 backdrop-blur-sm text-muted-foreground hover:text-destructive hover:bg-background transition-all duration-300"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toast.success("Added to wishlist!");
              }}
            >
              <Heart className="h-4 w-4" />
            </button>
          </div>
        </div>
      </Link>

      <CardContent className="p-4 space-y-2">
        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span>{product.location}</span>
        </div>

        {/* Product Name */}
        <Link to={`/product/${product.id}`}>
          <h3 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Farmer */}
        <p className="text-sm text-muted-foreground">
          by <span className="text-primary/80 font-medium">{product.farmer}</span>
        </p>

        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-accent/30 px-2 py-0.5 rounded-full">
            <Star className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
            <span className="text-sm font-semibold text-foreground">{product.rating}</span>
          </div>
          <span className="text-xs text-muted-foreground">({product.reviews} reviews)</span>
        </div>

        {/* Price & Quantity */}
        <div className="flex items-end justify-between pt-2 border-t border-border/50">
          <div>
            <span className="text-2xl font-bold text-primary">₹{product.price}</span>
            <span className="text-sm text-muted-foreground">/{product.unit}</span>
          </div>
          <span className="text-xs text-muted-foreground bg-secondary/80 px-2 py-1 rounded-md">
            {product.quantity}
          </span>
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0 flex gap-2">
        <Button 
          variant="outline"
          className="flex-1 h-10 font-medium border-2 border-green-600 text-green-600 bg-white hover:bg-green-600 hover:text-white transition-all"
          onClick={handleAddToCart}
        >
          <ShoppingCart className="h-4 w-4 mr-1.5" />
          Add to Cart
        </Button>
        <Button 
          className="flex-1 h-10 font-medium shadow-kheti-sm hover:shadow-kheti-md transition-all bg-primary text-primary-foreground border-2 border-primary hover:bg-white hover:text-green-600 hover:border-green-600"
          onClick={handleBuyNow}
        >
          <Zap className="h-4 w-4 mr-1.5" />
          Buy Now
        </Button>
      </CardFooter>
    </Card>
  );
};

export default ProductCard;