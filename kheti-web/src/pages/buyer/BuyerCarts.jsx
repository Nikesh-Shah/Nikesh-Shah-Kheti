import BuyerLayout from "@/components/Buyer/BuyerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  MapPin,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  useGetCartByUserIdQuery,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,
  useClearCartMutation,
} from "@/store/api/cartApi";
import { toast } from "sonner";

export default function BuyerCarts() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  // Delivery address state
  const [deliveryInfo, setDeliveryInfo] = useState({
    fullName: "",
    phone: "",
    address: "",
    city: "",
    district: "",
  });

  // Fetch cart data
  const {
    data: cartData,
    isLoading,
    error,
  } = useGetCartByUserIdQuery(user?.user_id, {
    skip: !user?.user_id,
  });

  const [updateCartItem, { isLoading: isUpdating }] = useUpdateCartItemMutation();
  const [removeCartItem, { isLoading: isRemoving }] = useRemoveCartItemMutation();
  const [clearCart, { isLoading: isClearing }] = useClearCartMutation();

  const cartItems = cartData?.cart_items || [];

  const updateQuantity = async (cart_item_id, currentQuantity, delta) => {
    const newQuantity = Math.max(1, currentQuantity + delta);
    
    try {
      await updateCartItem({
        cart_item_id,
        quantity: newQuantity,
      }).unwrap();
      toast.success("Quantity updated");
    } catch (error) {
      toast.error("Failed to update quantity");
      console.error("Error updating quantity:", error);
    }
  };

  const removeItem = async (cart_item_id) => {
    try {
      await removeCartItem(cart_item_id).unwrap();
      toast.success("Item removed from cart");
    } catch (error) {
      toast.error("Failed to remove item");
      console.error("Error removing item:", error);
    }
  };

  const handleClearCart = async () => {
    if (!cartData?.cart_id) return;
    
    try {
      await clearCart(cartData.cart_id).unwrap();
      toast.success("Cart cleared");
    } catch (error) {
      toast.error("Failed to clear cart");
      console.error("Error clearing cart:", error);
    }
  };

  const handleCheckout = () => {
    if (!deliveryInfo.fullName || !deliveryInfo.phone || !deliveryInfo.address) {
      toast.error("Please fill in all delivery information");
      return;
    }
    
    // Navigate to checkout page with cart and delivery info
    navigate("/checkout", {
      state: {
        cartItems,
        deliveryInfo,
        total,
      },
    });
  };

  // Calculate totals
  const subtotal = cartItems.reduce(
    (sum, item) => sum + (item.product?.price || 0) * item.quantity,
    0
  );
  const deliveryCharge = subtotal > 0 ? 200 : 0;
  const total = subtotal + deliveryCharge;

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
          <ShoppingCart className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-destructive mb-4">Error loading cart</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </BuyerLayout>
    );
  }

  return (
    <BuyerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <ShoppingCart className="h-8 w-8" />
            Shopping Cart
          </h1>
          <p className="text-muted-foreground">
            {cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart
          </p>
        </div>

        {cartItems.length === 0 ? (
          <Card className="py-12">
            <CardContent className="text-center">
              <ShoppingCart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
              <p className="text-muted-foreground mb-4">
                Add some fresh products from our marketplace
              </p>
              <Button asChild>
                <Link to="/marketplace">Browse Products</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Cart Items</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive"
                  onClick={handleClearCart}
                  disabled={isClearing}
                >
                  {isClearing ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  ) : (
                    <Trash2 className="h-4 w-4 mr-2" />
                  )}
                  Clear Cart
                </Button>
              </div>

              {cartItems.map((item) => (
                <Card key={item.cart_item_id}>
                  <CardContent className="pt-6">
                    <div className="flex gap-4">
                      <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center overflow-hidden">
                        {item.product?.product_image ? (
                          <img
                            src={item.product.product_image}
                            alt={item.product.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <ShoppingCart className="h-8 w-8 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold">
                              {item.product?.name || "Product"}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              by {item.product?.farmer?.first_name} {item.product?.farmer?.last_name}
                            </p>
                            <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                              <MapPin className="h-3 w-3" />
                              {item.product?.farmer?.district || "Location"}
                            </p>
                            <p className="text-sm text-primary mt-1">
                              Rs. {item.product?.price || 0}/
                              {item.product?.unit || "unit"}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive"
                            onClick={() => removeItem(item.cart_item_id)}
                            disabled={isRemoving}
                          >
                            {isRemoving ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                updateQuantity(
                                  item.cart_item_id,
                                  item.quantity,
                                  -1
                                )
                              }
                              disabled={isUpdating || item.quantity <= 1}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-12 text-center font-medium">
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() =>
                                updateQuantity(
                                  item.cart_item_id,
                                  item.quantity,
                                  1
                                )
                              }
                              disabled={isUpdating}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                            <span className="text-sm text-muted-foreground">
                              {item.product?.unit || "units"}
                            </span>
                          </div>
                          <p className="font-semibold text-primary">
                            Rs.{" "}
                            {(
                              (item.product?.price || 0) * item.quantity
                            ).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Order Summary & Delivery */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    {cartItems.map((item) => (
                      <div
                        key={item.cart_item_id}
                        className="flex justify-between text-sm"
                      >
                        <span className="text-muted-foreground truncate mr-2">
                          {item.product?.name} x {item.quantity}
                        </span>
                        <span className="flex-shrink-0">
                          Rs.{" "}
                          {(
                            (item.product?.price || 0) * item.quantity
                          ).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                  <Separator />
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>Rs. {subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Delivery</span>
                    <span>Rs. {deliveryCharge}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-primary">
                      Rs. {total.toLocaleString()}
                    </span>
                  </div>
                  <Button className="w-full" onClick={handleCheckout}>
                    Proceed to Checkout
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">
                    Delivery Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    placeholder="Full Name"
                    value={deliveryInfo.fullName}
                    onChange={(e) =>
                      setDeliveryInfo((prev) => ({
                        ...prev,
                        fullName: e.target.value,
                      }))
                    }
                  />
                  <Input
                    placeholder="Phone Number"
                    value={deliveryInfo.phone}
                    onChange={(e) =>
                      setDeliveryInfo((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                  />
                  <Input
                    placeholder="Address"
                    value={deliveryInfo.address}
                    onChange={(e) =>
                      setDeliveryInfo((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="City"
                      value={deliveryInfo.city}
                      onChange={(e) =>
                        setDeliveryInfo((prev) => ({
                          ...prev,
                          city: e.target.value,
                        }))
                      }
                    />
                    <Input
                      placeholder="District"
                      value={deliveryInfo.district}
                      onChange={(e) =>
                        setDeliveryInfo((prev) => ({
                          ...prev,
                          district: e.target.value,
                        }))
                      }
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </BuyerLayout>
  );
}
