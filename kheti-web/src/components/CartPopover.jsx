
import { Link } from "react-router-dom";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ShoppingCart } from "lucide-react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { useGetCartByUserIdQuery } from "@/store/api/cartApi";


const CartPopover = () => {
  const user = useSelector(selectCurrentUser);
  const userId = user?.id;
  const { data: cart, isLoading } = useGetCartByUserIdQuery(userId, { skip: !userId });
  const items = cart?.items || [];
  const cartItemsCount = items.reduce((sum, item) => sum + (item.quantity || 1), 0);

  return (
    <Popover>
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
            <ul className="divide-y divide-border max-h-60 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2">
                  <span className="text-2xl">{item.product?.image || "🛒"}</span>
                  <div className="flex-1">
                    <div className="font-medium text-foreground line-clamp-1">{item.product?.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.quantity} x ₹{item.product?.price} / {item.product?.unit}
                    </div>
                  </div>
                  <span className="font-semibold text-primary">₹{item.product?.price * item.quantity}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between items-center">
              <Link
                to="/buyer/cart"
                className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium"
              >
                View Cart
              </Link>
              <span className="text-sm text-muted-foreground">
                Total: ₹{items.reduce((sum, item) => sum + (item.product?.price * item.quantity), 0)}
              </span>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
};

export default CartPopover;
