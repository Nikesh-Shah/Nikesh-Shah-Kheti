import { Link } from "react-router-dom";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  User,
  Settings,
  LogOut,
  ShoppingBag,
  Heart,
  RotateCcw,
  Star,
  Loader2,
} from "lucide-react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";

const UserMenuPopover = ({ onLogout, isLoggingOut }) => {
  const user = useSelector(selectCurrentUser);

  const menuItems = [
    { icon: User, label: "Profile", href: "/buyer/profile" },
    { icon: ShoppingBag, label: "My Orders", href: "/buyer/orders" },
    { icon: Heart, label: "My Wishlists", href: "/buyer/wishlists" },
    { icon: RotateCcw, label: "Cancellation & Returns", href: "/buyer/returns" },
    { icon: Star, label: "My Reviews", href: "/buyer/reviews" },
    { icon: Settings, label: "Settings", href: "/buyer/settings" },
  ];

  const getUserName = () => {
    if (user?.buyer?.first_name && user?.buyer?.last_name) {
      return `${user.buyer.first_name} ${user.buyer.last_name}`;
    }
    return "User";
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className="p-2 rounded-lg transition-colors hover:bg-secondary active:bg-secondary/80 focus:outline-none">
          <User className="h-5 w-5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-56 p-3 bg-popover border border-border shadow-lg rounded-xl">
        {/* User Info Header */}
        <div className="px-1 pb-2">
          <p className="text-base font-semibold text-foreground">{getUserName()}</p>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
        <Separator className="my-2" />
        
        {/* Menu Items */}
        <div className="space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.label}
              to={item.href}
              className="flex items-center gap-3 px-2 py-2 text-sm text-foreground hover:bg-secondary rounded-lg transition-colors"
            >
              <item.icon className="h-4 w-4 text-muted-foreground" strokeWidth={1.5} />
              {item.label}
            </Link>
          ))}
        </div>
        <Separator className="my-2" />
        
        {/* Logout */}
        <button
          onClick={onLogout}
          disabled={isLoggingOut}
          className="flex items-center gap-3 w-full px-2 py-2 text-sm text-primary hover:bg-primary/10 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoggingOut ? (
            <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
          ) : (
            <LogOut className="h-4 w-4" strokeWidth={1.5} />
          )}
          {isLoggingOut ? "Logging out..." : "Logout"}
        </button>
      </PopoverContent>
    </Popover>
  );
};

export default UserMenuPopover;
