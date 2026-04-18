import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import WeatherSection from "@/components/WeatherSection";
import FarmerWeatherAnalyticsPanel from "@/components/Farmer/FarmerWeatherAnalyticsPanel";

const FarmerWeatherAnalytics = () => {
  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        <FarmerWeatherAnalyticsPanel />
        <WeatherSection />
      </div>
    </FarmerDashboardLayout>
  );
};

export default FarmerWeatherAnalytics;
