import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, selectCurrentUser } from "@/store/slices/authSlice";
import { useLogoutMutation } from "@/store/api/authApi";
import { useState } from "react";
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
  User
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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

const farmerLinks = [
  { href: "/farmer/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/farmer/farms", label: "My Farms", icon: MapPin },
  { href: "/farmer/devices", label: "My Devices", icon: Cpu },
  { href: "/farmer/sensors", label: "Sensor Data", icon: Activity },
  { href: "/farmer/recommendations", label: "AI Recommendations", icon: Lightbulb },
  { href: "/farmer/products", label: "My Products", icon: Package },
  { href: "/farmer/orders", label: "Orders", icon: ShoppingCart },
  { href: "/farmer/earnings", label: "Earnings", icon: IndianRupee },
  { href: "/farmer/reports", label: "Reports", icon: BarChart3 },
  { href: "/farmer/chat", label: "Messages", icon: MessageSquare },
  { href: "/farmer/profile", label: "Profile", icon: User },

];

const FarmerSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const [logoutMutation] = useLogoutMutation();

  const isActive = (path) => location.pathname === path;
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  


  const handleLogout = async () => {
    setIsLoggingOut(true);
    toast.loading("Logging out...", { id: "logout" });
    try {
      await logoutMutation().unwrap();
    } catch (error) {
      console.error('Logout error:', error);
      // Continue with client-side logout even if API call fails
    }
    dispatch(logout());
    toast.success("Logged out successfully!", { id: "logout" });
    setIsLoggingOut(false);
    navigate('/login');
  };
  const handleProfileClick = () => {
    navigate('/farmer/profile');
  }                                           
  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      {/* Header */}
      <SidebarHeader className="border-b border-border">
        <div className="flex h-14 items-center gap-2 px-4">
          <div className="flex h-14 w-auto items-center justify-center ">
            <img src="/khetipng4.png" alt="Kheti" className="h-10 w-auto object-contain" />
          </div>
          {!isCollapsed && (
            <>
              <span className="ml-auto text-xs font-medium text-muted-foreground uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded">
                Farmer
              </span>
            </>
          )}
        </div>
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {farmerLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <SidebarMenuItem key={link.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive(link.href)}
                      tooltip={link.label}
                    >
                      <Link to={link.href}>
                        <Icon className="h-5 w-5" />
                        <span>{link.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* User Section */}
      <SidebarFooter className="border-t border-border">
        <div className="p-4">
          {!isCollapsed && (
            <div className="flex items-center gap-3 mb-3 cursor-pointer hover:bg-muted/50 rounded-md p-2 -m-2 transition-colors" onClick={handleProfileClick}>
              <Avatar className="h-10 w-10">
                <AvatarImage src={user?.farmer?.profile_image} />
                <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                  {user?.farmer?.first_name?.charAt(0) || user?.email?.charAt(0).toUpperCase() || "F"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {user?.farmer?.first_name && user?.farmer?.last_name 
                    ? `${user.farmer.first_name} ${user.farmer.last_name}` 
                    : "Farmer"}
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