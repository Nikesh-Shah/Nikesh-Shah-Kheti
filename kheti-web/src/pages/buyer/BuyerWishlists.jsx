import BuyerLayout from "@/components/Buyer/BuyerLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingCart, Trash2, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  useGetWishlistQuery,
  useRemoveFromWishlistMutation,
  useClearWishlistMutation,
} from "@/store/api/wishlistApi";
import { useAddItemToCartMutation } from "@/store/api/cartApi";
import { toast } from "sonner";

export default function BuyerWishlists() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  // Fetch wishlist
  const {
    data: wishlistData,
    isLoading,
    error,
  } = useGetWishlistQuery(user?.user_id, {
    skip: !user?.user_id,
  });

  const [removeFromWishlist, { isLoading: isRemoving }] = useRemoveFromWishlistMutation();
  const [clearWishlist, { isLoading: isClearing }] = useClearWishlistMutation();
  const [addToCart, { isLoading: isAddingToCart }] = useAddItemToCartMutation();

  const wishlistItems = wishlistData?.data || [];

  const handleRemoveItem = async (wishlistId) => {
    try {
      await removeFromWishlist(wishlistId).unwrap();
      toast.success("Item removed from wishlist");
    } catch (error) {
      toast.error("Failed to remove item");
      console.error("Error removing item:", error);
    }
  };

  const handleClearWishlist = async () => {
    if (!user?.user_id) return;
    if (!confirm("Are you sure you want to clear your entire wishlist?")) return;

    try {
      await clearWishlist(user.user_id).unwrap();
      toast.success("Wishlist cleared");
    } catch (error) {
      toast.error("Failed to clear wishlist");
      console.error("Error clearing wishlist:", error);
    }
  };

  const handleAddToCart = async (product) => {
    if (!user?.cart_id) {
      toast.error("Cart not found. Please refresh the page.");
      return;
    }

    try {
      await addToCart({
        cart_id: user.cart_id,
        product_id: product.product_id,
        quantity: 1,
      }).unwrap();
      toast.success("Added to cart");
    } catch (error) {
      toast.error("Failed to add to cart");
      console.error("Error adding to cart:", error);
    }
  };

  const isInStock = (product) => {
    return product?.status === "AVAILABLE";
  };

  if (isLoading) {
    return (
      <BuyerLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </BuyerLayout>
    );
  }

  if (error) {
    return (
      <BuyerLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Heart className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-destructive mb-4">Error loading wishlist</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </BuyerLayout>
    );
  }

  return (
    <BuyerLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Heart className="h-8 w-8 text-primary" />
              My Wishlists
            </h1>
            <p className="text-muted-foreground mt-1">
              {wishlistItems.length} item{wishlistItems.length !== 1 ? 's' : ''} saved for later
            </p>
          </div>
          {wishlistItems.length > 0 && (
            <Button
              variant="outline"
              onClick={handleClearWishlist}
              disabled={isClearing}
            >
              {isClearing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Clearing...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Clear All
                </>
              )}
            </Button>
          )}
        </div>

        {wishlistItems.length === 0 ? (
          <Card className="p-12 text-center">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Your wishlist is empty</h3>
            <p className="text-muted-foreground mb-4">
              Save items you love to your wishlist and find them here anytime.
            </p>
            <Button onClick={() => navigate("/marketplace")}>
              Explore Marketplace
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {wishlistItems.map((item) => {
              const product = item.product;
              const inStock = isInStock(product);
              
              return (
                <Card key={item.wishlist_id} className="overflow-hidden group">
                  <div className="relative">
                    <div className="w-full h-48 bg-muted flex items-center justify-center overflow-hidden">
                      {product?.product_image ? (
                        <img
                          src={product.product_image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Heart className="h-16 w-16 text-muted-foreground" />
                      )}
                    </div>
                    <button
                      className="absolute top-2 right-2 p-2 bg-background/80 rounded-full hover:bg-destructive hover:text-destructive-foreground transition-colors"
                      onClick={() => handleRemoveItem(item.wishlist_id)}
                      disabled={isRemoving}
                    >
                      {isRemoving ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </button>
                    {!inStock && (
                      <div className="absolute inset-0 bg-background/60 flex items-center justify-center">
                        <span className="bg-destructive text-destructive-foreground px-3 py-1 rounded-full text-sm font-medium">
                          Out of Stock
                        </span>
                      </div>
                    )}
                  </div>
                  <CardContent className="p-4">
                    <h3 className="font-semibold text-foreground truncate">
                      {product?.name || "Product"}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {product?.farmer
                        ? `${product.farmer.first_name} ${product.farmer.last_name}`
                        : "Farmer"}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-lg font-bold text-primary">
                        Rs. {product?.price || 0}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        per {product?.unit || "unit"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {product?.farmer?.district || "Location"}
                    </p>
                    <Button
                      className="w-full mt-3"
                      disabled={!inStock || isAddingToCart}
                      variant={inStock ? "default" : "secondary"}
                      onClick={() => handleAddToCart(product)}
                    >
                      {isAddingToCart ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Adding...
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          {inStock ? "Add to Cart" : "Notify Me"}
                        </>
                      )}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </BuyerLayout>
  );
}
