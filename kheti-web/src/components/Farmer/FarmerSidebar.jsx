import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, selectCurrentUser } from "@/store/slices/authSlice";
import { useLogoutMutation } from "@/store/api/authApi";
import { useState, useEffect, useMemo } from "react";
import { toast } from "sonner";
import { 
  LayoutDashboard, 
  MapPin,
  Activity, 
  ShoppingCart, 
  Package, 
  MessageSquare,
  LogOut,
  BarChart3,
  Lightbulb,
  Loader2,
  IndianRupee,
  Cpu,
  User,
  Store,
  CloudSun
} from "lucide-react";
import { useGetUnreadMessageCountQuery } from "@/store/api/chatApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { getSocket } from "@/config/socket";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const getSellerLinks = (isVendor) => {
  if (isVendor) {
    return [
      { href: "/vendor/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/vendor/products", label: "My Products", icon: Package },
      { href: "/vendor/orders", label: "Orders", icon: ShoppingCart },
      { href: "/vendor/earnings", label: "Earnings", icon: IndianRupee },
      { href: "/vendor/profile", label: "Profile", icon: User },
    ];
  }

  return [
    { href: "/farmer/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/farmer/farms", label: "My Farms", icon: MapPin },
    { href: "/farmer/devices", label: "My Devices", icon: Cpu },
    { href: "/farmer/sensors", label: "Sensor Data", icon: Activity },
    { href: "/farmer/weather-analytics", label: "Weather & Analytics", icon: CloudSun },
    { href: "/farmer/recommendations", label: "AI Recommendations", icon: Lightbulb },
    { href: "/farmer/products", label: "My Products", icon: Package },
    { href: "/farmer/orders", label: "Orders", icon: ShoppingCart },
    { href: "/farmer/earnings", label: "Earnings", icon: IndianRupee },
    { href: "/farmer/reports", label: "Reports", icon: BarChart3 },
    { href: "/farmer/chat", label: "Messages", icon: MessageSquare },
    { href: "/farmer/profile", label: "Profile", icon: User },
  ];
};

const FarmerSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const isVendor = user?.role === "VENDOR";
  const sellerLinks = getSellerLinks(isVendor);
  const sellerProfile = user?.farmer || user?.vendor;
  const authUserId = user?.user_id || user?.id;
  const sellerId = user?.farmer?.farmer_id || user?.vendor?.vendor_id;
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [logoutMutation] = useLogoutMutation();

  const isActive = (path) => location.pathname === path;
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const { data: unreadData, refetch: refetchUnread } = useGetUnreadMessageCountQuery(
    authUserId,
    { skip: !authUserId, pollingInterval: 30000 }
  );
  const unreadCount = unreadData?.data?.count ?? 0;

  const { data: ordersData, refetch: refetchOrders } = useGetAllOrdersQuery(undefined, {
    skip: !sellerId,
    pollingInterval: 60000,
  });
  
  const pendingOrderCount = useMemo(() => {
    if (!ordersData || !sellerId) return 0;
    return ordersData.filter(
      (o) =>
        o.status === "PENDING" &&
        o.order_items?.some((item) => item.farmer_id === sellerId)
    ).length;
  }, [ordersData, sellerId]);

  useEffect(() => {
    const s = getSocket();
    if (!s) return;
    const handleNewMessage = () => refetchUnread();
    const handleNewOrder = () => refetchOrders();
    s.on("message", handleNewMessage);
    s.on("new_order", handleNewOrder);
    return () => {
      s.off("message", handleNewMessage);
      s.off("new_order", handleNewOrder);
    };
  }, [refetchUnread, refetchOrders]);


  const handleLogout = async () => {
    setIsLoggingOut(true);
    toast.loading("Logging out...", { id: "logout" });
    try {
      await logoutMutation().unwrap();
    } catch (error) {
      console.error('Logout error:', error);
    }
    dispatch(logout());
    toast.success("Logged out successfully!", { id: "logout" });
    setIsLoggingOut(false);
    navigate('/login');
  };
  const handleProfileClick = () => {
    navigate(isVendor ? '/vendor/profile' : '/farmer/profile');
  }                                           
  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarHeader className="border-b border-border">
        <div className="flex h-14 items-center gap-2 px-4">
          <div className="flex h-14 w-auto items-center justify-center ">
            <img src="/khetipng4.png" alt="Kheti" className="h-10 w-auto object-contain" />
          </div>
          {!isCollapsed && (
            <>
              <span className="ml-auto text-xs font-medium text-muted-foreground uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded">
                {isVendor ? (
                  <span className="inline-flex items-center gap-1">
                    <Store className="h-3 w-3" />
                    Vendor
                  </span>
                ) : (
                  "Farmer"
                )}
              </span>
            </>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sellerLinks.map((link) => {
                const Icon = link.icon;
                const isMessages = link.href.endsWith("/chat");
                const isOrders = link.href.endsWith("/orders");
                const badgeCount = isMessages
                  ? unreadCount
                  : isOrders
                  ? pendingOrderCount
                  : 0;
                return (
                  <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(link.href)}
                      tooltip={
                        badgeCount > 0
                          ? `${link.label} (${badgeCount})`
                          : link.label
                      }
                    >
                      <Link to={link.href} className="relative flex items-center">
                        <Icon className="h-5 w-5 shrink-0" />
                        <span>{link.label}</span>
                        {badgeCount > 0 && (
                          <Badge
                            variant="destructive"
                            className="ml-auto h-5 min-w-5 px-1 text-[10px] font-medium"
                          >
                            {badgeCount > 99 ? "99+" : badgeCount}
                          </Badge>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-border">
        <div className="p-4">
          {!isCollapsed && (
            <div className="flex items-center gap-3 mb-3 cursor-pointer hover:bg-muted/50 rounded-md p-2 -m-2 transition-colors" onClick={handleProfileClick}>
                <Avatar className="h-10 w-10">
                <AvatarImage src={sellerProfile?.profile_image} />
                <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                  {sellerProfile?.first_name?.charAt(0) || user?.email?.charAt(0).toUpperCase() || (isVendor ? "V" : "F")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {sellerProfile?.first_name && sellerProfile?.last_name 
                    ? `${sellerProfile.first_name} ${sellerProfile.last_name}` 
                    : isVendor ? "Vendor" : "Farmer"}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
            </div>
          )}
          <Button 
            variant="outline"
            className={`transition-all${isCollapsed ? ' flex items-center justify-center p-0 w-8 h-8 rounded-full border-2 border-border bg-background shadow-sm -ml-4' : ' w-full justify-start gap-2'}`}
            size="sm"
            onClick={handleLogout}
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogOut className={`h-4 w-3`} />
            )}
            {!isCollapsed && (isLoggingOut ? "Logging out..." : "Sign Out")}
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default FarmerSidebar;
