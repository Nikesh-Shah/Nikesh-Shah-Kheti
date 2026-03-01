/* eslint-disable no-unused-vars */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, Wallet, Banknote, CheckCircle, MapPin } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { selectCurrentUser, setCredentials } from "@/store/slices/authSlice";
import { useGetCartByUserIdQuery, useUpdateCartItemMutation, useRemoveCartItemMutation, useClearCartMutation } from "@/store/api/cartApi";
import { useUpdateProfileMutation } from "@/store/api/authApi";
import { useCreateOrderMutation } from "@/store/api/orderApi";
import { useInitiateEsewaPaymentMutation, useCreatePaymentMutation } from "@/store/api/paymentApi";
import { toast } from "sonner";


const CartPopover = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const userId = user?.id || user?.user_id;
  const { data: cart, isLoading } = useGetCartByUserIdQuery(userId, { skip: !userId });
  const [updateCartItem, { isLoading: updating }] = useUpdateCartItemMutation();
  const [removeCartItem, { isLoading: removing }] = useRemoveCartItemMutation();
  const [updateProfile, { isLoading: isUpdatingProfile }] = useUpdateProfileMutation();
  const [createOrder, { isLoading: isCreatingOrder }] = useCreateOrderMutation();
  const [initiateEsewaPayment, { isLoading: isInitiatingEsewa }] = useInitiateEsewaPaymentMutation();
  const [createPayment] = useCreatePaymentMutation();
  const [clearCart] = useClearCartMutation();
  const items = cart?.cart_items || [];
  const cartItemsCount = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  
  const [isOpen, setIsOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [deliveryAddress, setDeliveryAddress] = useState("");
  
  // Address form fields
  const [newAddress, setNewAddress] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newPhone, setNewPhone] = useState("");

  const subtotal = items.reduce((sum, item) => sum + (item.product?.price * item.quantity), 0);
  const deliveryFee = 100;
  const total = subtotal + deliveryFee;

  const handleUpdateQuantity = async (cartItemId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return;
    
    try {
      await updateCartItem({ cart_item_id: cartItemId, quantity: newQuantity }).unwrap();
      toast.success("Cart updated", { duration: 1000, dismissible: true });
    } catch (err) {
      toast.error("Failed to update cart", { duration: 1000, dismissible: true });
    }
  };

  const handleRemoveItem = async (cartItemId, productName) => {
    try {
      await removeCartItem(cartItemId).unwrap();
      toast.success(`${productName} removed from cart`, { duration: 1000, dismissible: true });
     
    } catch (err) {
      toast.error("Failed to remove item", { duration: 1000, dismissible: true });
    }
  };

  const handleCheckout = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    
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
    
    setIsOpen(false);
    setTimeout(() => {
      setCheckoutOpen(true);
    }, 100);
  };

  const handleSaveAddress = async () => {
    if (!newAddress.trim() || !newCity.trim() || !newPhone.trim()) {
      toast.error("Please fill all address fields", { duration: 1000, dismissible: true });
      return;
    }

    try {
      const result = await updateProfile({
        first_name: user?.buyer?.first_name,
        last_name: user?.buyer?.last_name,
        phone: newPhone,
        address: newAddress,
        city: newCity,
      }).unwrap();

      // Update Redux store
      dispatch(setCredentials({
        user: result.user,
        token: localStorage.getItem('token'),
      }));

      // Set delivery address
      const fullAddress = [newAddress, newCity].join(", ");
      setDeliveryAddress(fullAddress);

      toast.success("Address saved successfully", { duration: 1000, dismissible: true });
      setAddressDialogOpen(false);
    } catch (error) {
      toast.error("Failed to save address", { duration: 1000, dismissible: true });
    }
  };

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim()) {
      toast.error("Please enter delivery address", { duration: 1000, dismissible: true });
      return;
    }

    try {
      const orderItems = items.map(item => ({
        product_id: item.product_id,
        farmer_id: item.product.farmer_id,
        quantity: item.quantity,
        unit_price: item.product.price,
        line_total: item.product.price * item.quantity,
      }));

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
        
        // Clear cart before redirect
        if (cart?.cart_id) {
          await clearCart(cart.cart_id).unwrap();
        }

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

      if (cart?.cart_id) {
        await clearCart(cart.cart_id).unwrap();
      }

      setOrderPlaced(true);
      setTimeout(() => {
        setOrderPlaced(false);
        setCheckoutOpen(false);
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
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
        <button className="relative p-2 rounded-lg transition-colors hover:bg-secondary active:bg-secondary/80 focus:outline-none">
          <ShoppingCart className="h-5 w-5" />
          {cartItemsCount > 0 && (
            <span className="absolute -top-1 -right-1 h-5 w-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center font-medium">
              {cartItemsCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-4 bg-popover border border-border shadow-lg rounded-xl">
        {isLoading ? (
          <div className="text-center py-8">Loading cart...</div>
        ) : cartItemsCount === 0 ? (
          <div className="text-center py-8">
            <ShoppingCart className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-sm text-muted-foreground mb-4">Your cart is empty</p>
            <Link
              to="/marketplace"
              className="inline-block px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div>
            <h4 className="font-semibold mb-3">Cart Items</h4>
            <ul className="divide-y divide-border max-h-60 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {items.map((item) => (
                <li key={item.cart_item_id} className="flex flex-col gap-2 py-3">
                  <div className="flex items-start gap-3">
                    {item.product?.image_url ? (
                      <img 
                        src={item.product.image_url} 
                        alt={item.product.name} 
                        className="w-12 h-12 object-cover rounded-md flex-shrink-0"
                      />
                    ) : (
                      <span className="text-2xl flex-shrink-0">🛒</span>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-foreground line-clamp-1">{item.product?.name}</div>
                      <div className="text-xs text-muted-foreground">
                        ₹{item.product?.price}/{item.product?.unit}
                      </div>
                      <div className="font-semibold text-primary text-sm mt-1">
                        ₹{(item.product?.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between gap-2 ml-[60px]">
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 w-7 p-0"
                        onClick={() => handleUpdateQuantity(item.cart_item_id, item.quantity, -1)}
                        disabled={updating || item.quantity <= 1}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm font-medium w-8 text-center">
                        {item.quantity}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 w-7 p-0"
                        onClick={() => handleUpdateQuantity(item.cart_item_id, item.quantity, 1)}
                        disabled={updating}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <span className="text-xs text-muted-foreground ml-1">
                        {item.product?.unit}
                      </span>
                    </div>
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 w-7 p-0 text-destructive hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleRemoveItem(item.cart_item_id, item.product?.name)}
                      disabled={removing}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
            
            <div className="mt-4 pt-4 border-t border-border space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium text-foreground">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery</span>
                <span className="font-medium text-foreground">₹{deliveryFee}</span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="font-semibold text-foreground">Total:</span>
                <span className="font-bold text-lg text-primary">
                  ₹{total.toFixed(2)}
                </span>
              </div>
              
              <Button
                onClick={handleCheckout}
                className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
              >
                Proceed to Pay
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>

    {/* Checkout Dialog */}
    <Dialog open={checkoutOpen} onOpenChange={setCheckoutOpen}>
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
            </DialogHeader>

            <div className="space-y-4 mt-2">
              {/* Order Summary */}
              <div className="bg-muted/50 rounded-xl p-4 space-y-2">
                <h4 className="font-medium text-sm text-foreground">Order Summary</h4>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Items ({items.length})</span>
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
                <Label htmlFor="address">Delivery Address</Label>
                {!user?.buyer?.address && !deliveryAddress ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                    onClick={() => {
                      // Pre-fill phone number if available
                      if (user?.buyer?.phone) {
                        setNewPhone(user.buyer.phone);
                      }
                      setAddressDialogOpen(true);
                    }}
                  >
                    <MapPin className="mr-2 h-4 w-4" />
                    Add Delivery Address
                  </Button>
                ) : (
                  <Input 
                    id="address"
                    placeholder="Enter your full address (Street, City)" 
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                  />
                )}
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <Label>Payment Method</Label>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-1 gap-2">
                  <label 
                    htmlFor="cod"
                    className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                      paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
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
                      paymentMethod === 'esewa' ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/50'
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

    {/* Add Address Dialog */}
    <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Add Delivery Address
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="newPhone">Phone Number</Label>
            <Input
              id="newPhone"
              placeholder="Enter your phone number"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newAddress">Street Address</Label>
            <Input
              id="newAddress"
              placeholder="Enter your street address"
              value={newAddress}
              onChange={(e) => setNewAddress(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="newCity">City</Label>
            <Input
              id="newCity"
              placeholder="City"
              value={newCity}
              onChange={(e) => setNewCity(e.target.value)}
            />
          </div>

          <Button
            className="w-full"
            onClick={handleSaveAddress}
            disabled={isUpdatingProfile}
          >
            {isUpdatingProfile ? "Saving..." : "Save Address"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  </>
  );
};

export default CartPopover;
