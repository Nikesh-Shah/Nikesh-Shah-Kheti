import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import VendorVerificationNotice from "@/components/Vendor/VendorVerificationNotice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, ShoppingCart, IndianRupee, UserRoundCheck, FileWarning } from "lucide-react";
import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";

const isVendorVerified = (user) => Boolean(user?.vendor?.is_verified ?? user?.farmer?.is_verified);

const VendorDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const verified = isVendorVerified(user);
  const sellerId = user?.farmer?.farmer_id || user?.vendor?.vendor_id;
  const hasPan = Boolean(user?.vendor?.pan_image);
  const hasLicense = Boolean(user?.vendor?.license_image);
  const isProfileIncomplete = !hasPan || !hasLicense;

  const { data: productsData } = useGetAllProductsQuery();
  const { data: ordersData } = useGetAllOrdersQuery();

  const myProducts = useMemo(
    () => (productsData || []).filter((product) => product.farmer_id === sellerId),
    [productsData, sellerId]
  );

  const myOrders = useMemo(
    () =>
      (ordersData || []).filter((order) =>
        order.order_items?.some((item) => item.farmer_id === sellerId)
      ),
    [ordersData, sellerId]
  );

  const totalRevenue = useMemo(
    () =>
      myOrders
        .filter((order) => order.status === "DELIVERED")
        .reduce((sum, order) => {
          const myItems = order.order_items?.filter((item) => item.farmer_id === sellerId) || [];
          return sum + myItems.reduce((itemSum, item) => itemSum + (item.line_total || 0), 0);
        }, 0),
    [myOrders, sellerId]
  );

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Vendor Dashboard</h1>
            <p className="text-muted-foreground">Manage your seller profile and product business</p>
          </div>
          <Badge variant={verified ? "default" : "secondary"} className="text-xs">
            {verified ? "Verified Vendor" : "Verification Pending"}
          </Badge>
        </div>

        {!verified && <VendorVerificationNotice />}

        {isProfileIncomplete && (
          <Card className="border-orange-200 bg-orange-50/40">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-700">
                <FileWarning className="h-5 w-5" />
                Complete Vendor Documents
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1 text-sm text-orange-800">
                <p>Upload missing documents from your profile to speed up verification.</p>
                <p>
                  PAN: {hasPan ? "Uploaded" : "Missing"} | License: {hasLicense ? "Uploaded" : "Missing"}
                </p>
              </div>
              <Button asChild>
                <Link to="/vendor/profile">Update Profile</Link>
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Package className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">My Products</p>
                  <p className="text-2xl font-bold">{myProducts.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <ShoppingCart className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">My Orders</p>
                  <p className="text-2xl font-bold">{myOrders.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <IndianRupee className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserRoundCheck className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link to="/vendor/profile">Update Profile</Link>
            </Button>
            <Button asChild disabled={!verified}>
              <Link to="/vendor/products">Manage Products</Link>
            </Button>
            <Button asChild disabled={!verified} variant="secondary">
              <Link to="/vendor/orders">View Orders</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </FarmerDashboardLayout>
  );
};

export default VendorDashboard;
