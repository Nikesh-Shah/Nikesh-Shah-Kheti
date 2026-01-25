import { Link, useLocation } from "react-router-dom";
import { 
  Sprout, 
  LayoutDashboard, 
  MapPin, 
  Activity, 
  ShoppingCart, 
  Package, 
  MessageSquare,
  LogOut,
  BarChart3,
  Lightbulb
} from "lucide-react";
import { Button } from "@/components/ui/button";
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
  { href: "/farmer/sensors", label: "Sensor Data", icon: Activity },
  { href: "/farmer/products", label: "My Products", icon: Package },
  { href: "/farmer/orders", label: "Orders", icon: ShoppingCart },
  { href: "/farmer/recommendations", label: "AI Recommendations", icon: Lightbulb },
  { href: "/farmer/reports", label: "Reports", icon: BarChart3 },
  { href: "/farmer/chat", label: "Messages", icon: MessageSquare },
];

const FarmerSidebar = () => {
  const location = useLocation();
  const { state } = useSidebar();
  const isCollapsed = state === "collapsed";

  const isActive = (path) => location.pathname === path;

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      {/* Header */}
      <SidebarHeader className="border-b border-border">
        <div className="flex h-14 items-center gap-2 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sprout className="h-5 w-5" />
          </div>
          {!isCollapsed && (
            <>
              <span className="text-xl font-bold text-foreground">Kheti</span>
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
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <span className="text-sm font-semibold text-primary">F</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">Ram Sharma</p>
                <p className="text-xs text-muted-foreground truncate">farmer@kheti.com</p>
              </div>
            </div>
          )}
          <Link to="/">
            <Button variant="outline" className="w-full justify-start gap-2" size="sm">
              <LogOut className="h-4 w-4" />
              {!isCollapsed && "Sign Out"}
            </Button>
          </Link>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
};

export default FarmerSidebar;