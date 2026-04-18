import { Menu } from "lucide-react";
import { SidebarProvider, SidebarTrigger, SidebarInset } from "@/components/ui/sidebar";
import FarmerSidebar from "./FarmerSidebar";
import NotificationPopover from "@/components/NotificationPopover";
import FarmerWeatherBadge from "@/components/Farmer/FarmerWeatherBadge";

const FarmerDashboardLayout = ({ children }) => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <FarmerSidebar />
        <SidebarInset className="flex-1">
          <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-border bg-background/95 backdrop-blur px-4 lg:px-6">
            <SidebarTrigger className="p-2  rounded-lg hover:bg-primary">
              <Menu className="h-5 w-5" />
            </SidebarTrigger>
            
            <div className="flex-1" />
            <FarmerWeatherBadge />
            <NotificationPopover />
          </header>

          <main className="p-4 lg:p-6">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default FarmerDashboardLayout;