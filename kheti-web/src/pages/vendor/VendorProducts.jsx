import { useSelector } from "react-redux";
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import VendorVerificationNotice from "@/components/Vendor/VendorVerificationNotice";
import FarmerProducts from "@/pages/farmer/FarmerProducts";

const isVendorVerified = (user) => Boolean(user?.vendor?.is_verified ?? user?.farmer?.is_verified);

const VendorProducts = () => {
  const { user } = useSelector((state) => state.auth);

  if (!isVendorVerified(user)) {
    return (
      <FarmerDashboardLayout>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-foreground">My Products</h1>
          <VendorVerificationNotice />
        </div>
      </FarmerDashboardLayout>
    );
  }

  return <FarmerProducts />;
};

export default VendorProducts;
