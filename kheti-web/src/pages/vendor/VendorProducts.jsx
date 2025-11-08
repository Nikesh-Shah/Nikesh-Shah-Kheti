import { useSelector } from "react-redux";
import { useEffect } from "react";
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import VendorVerificationNotice from "@/components/Vendor/VendorVerificationNotice";
import FarmerProducts from "@/pages/farmer/FarmerProducts";
import { useGetFarmerByUserIdQuery } from "@/store/api/userApi";
import { getSocket } from "@/config/socket";

const isVendorVerified = (user) => Boolean(user?.vendor?.is_verified ?? user?.farmer?.is_verified);

const VendorProducts = () => {
  const { user } = useSelector((state) => state.auth);
  const { data: sellerProfile, refetch: refetchSellerProfile } = useGetFarmerByUserIdQuery(user?.id, {
    skip: !user?.id,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !user?.id) return;

    const handleNotification = (notification) => {
      const isVendorVerifiedNotification = notification?.type === "VENDOR_VERIFIED";
      const isCurrentVendor = Number(notification?.data?.vendorUserId) === Number(user.id);

      if (isVendorVerifiedNotification && isCurrentVendor) {
        refetchSellerProfile();
      }
    };

    socket.on("notification", handleNotification);

    return () => {
      socket.off("notification", handleNotification);
    };
  }, [refetchSellerProfile, user?.id]);

  const verified = Boolean(sellerProfile?.is_verified ?? user?.vendor?.is_verified ?? user?.farmer?.is_verified);

  if (!verified) {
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
