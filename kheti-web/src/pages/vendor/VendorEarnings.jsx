import { useSelector } from "react-redux";
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import VendorVerificationNotice from "@/components/Vendor/VendorVerificationNotice";
import FarmerEarnings from "@/pages/farmer/FarmerEarnings";

const isVendorVerified = (user) => Boolean(user?.vendor?.is_verified ?? user?.farmer?.is_verified);

const VendorEarnings = () => {
  const { user } = useSelector((state) => state.auth);

  if (!isVendorVerified(user)) {
    return (
      <FarmerDashboardLayout>
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-foreground">Earnings</h1>
          <VendorVerificationNotice />
        </div>
      </FarmerDashboardLayout>
    );
  }

  return <FarmerEarnings />;
};

export default VendorEarnings;
