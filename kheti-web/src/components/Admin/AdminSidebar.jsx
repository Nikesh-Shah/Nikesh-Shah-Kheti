import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout, selectCurrentUser } from "@/store/slices/authSlice";
import { useLogoutMutation } from "@/store/api/authApi";
import { useGetUserNotificationsQuery } from "@/store/api/notificationApi";
import { 
  Sprout, 
  LayoutDashboard, 
  MapPin, 
  ShoppingCart, 
  LogOut,
  BarChart3,
  Users,
  FolderTree,
  IndianRupee,
  Activity,
  Image
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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

const adminLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/banners", label: "Banners", icon: Image },
  { href: "/admin/about-media", label: "About Media", icon: Image },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/users", label: "User Management", icon: Users },
  { href: "/admin/devices", label: "Devices", icon: MapPin },
  { href: "/admin/marketplace", label: "Marketplace", icon: ShoppingCart },
  { href: "/admin/earnings", label: "Earnings", icon: IndianRupee },
  { href: "/admin/logs", label: "Activity Logs", icon: Activity },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
];

const AdminSidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const [logoutMutation] = useLogoutMutation();

  const { data: notificationsData } = useGetUserNotificationsQuery(undefined, {
    skip: !isAuthenticated,
    pollingInterval: 60000,
  });

  const vendorRegistrationUnreadCount = (notificationsData?.data || []).filter(
    (notification) => notification.type === "VENDOR_REGISTRATION" && !notification.is_read
  ).length;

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

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      {/* Header */}
      <SidebarHeader className="border-b border-border">
        <div className="flex h-14 items-center gap-2 px-4">
          <div className="flex h-10 w-auto items-center justify-center">
            <img src="/khetipng4.png" alt="Kheti" className="h-10 w-auto object-contain" />
          </div>
          {!isCollapsed && (
            <>
              <span className="ml-auto text-xs font-medium text-destructive uppercase tracking-wider bg-destructive/10 px-2 py-0.5 rounded">
                Admin
              </span>
            </>
          )}
        </div>
      </SidebarHeader>

      {/* Navigation */}
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminLinks.map((link) => {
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
                        {link.href === "/admin/users" && vendorRegistrationUnreadCount > 0 && !isCollapsed && (
                          <span className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground">
                            {vendorRegistrationUnreadCount}
                          </span>
                        )}
                        {link.href === "/admin/users" && vendorRegistrationUnreadCount > 0 && isCollapsed && (
                          <span className="absolute right-1 top-1 inline-flex h-2.5 w-2.5 rounded-full bg-primary" />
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
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-destructive/10 flex items-center justify-center">
                <span className="text-sm font-semibold text-destructive">
                  {user?.first_name ? user.first_name[0] : 'A'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {user?.first_name && user?.last_name ? `${user.first_name} ${user.last_name}` : 'Admin User'}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email || 'admin@kheti.com'}
                </p>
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

export default AdminSidebar;