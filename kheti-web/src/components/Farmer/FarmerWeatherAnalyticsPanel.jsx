import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Cloud, CloudRain, Sun, Leaf, Sparkles } from "lucide-react";
import { useGetCurrentWeatherQuery } from "@/store/api/weatherApi";
import { useGetFarmsByFarmerIdQuery } from "@/store/api/farmApi";
import { useGetPredictionsByFarmerQuery } from "@/store/api/mlApi";

const FarmerWeatherAnalyticsPanel = ({ showFarms = true }) => {
  const { user } = useSelector((state) => state.auth);
  const farmerId = user?.farmer?.farmer_id;

  const [locationParams, setLocationParams] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [cityName, setCityName] = useState(null);
  const hasRequestedLocation = useRef(false);

  useEffect(() => {
    if (hasRequestedLocation.current) return;
    hasRequestedLocation.current = true;

    if (!navigator.geolocation) {
      setLocationError("Geolocation not supported");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocationParams({ lat: latitude, lon: longitude });
        setLocationError(null);
      },
      (error) => {
        setLocationError(error.message || "Location denied");
      },
      {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000,
      }
    );
  }, []);

  const { data: weatherData } = useGetCurrentWeatherQuery(
    locationParams || {},
    { skip: !locationParams }
  );
  const { data: farmsData = [] } = useGetFarmsByFarmerIdQuery(farmerId, { skip: !farmerId });
  const { data: predictionsData } = useGetPredictionsByFarmerQuery(farmerId, { skip: !farmerId });

  useEffect(() => {
    if (!locationParams) return;
    const { lat, lon } = locationParams;
    const controller = new AbortController();

    const fetchCityName = async () => {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
          {
            headers: { "Accept": "application/json" },
            signal: controller.signal,
          }
        );
        if (!response.ok) return;
        const data = await response.json();
        const address = data?.address || {};
        const nextCity = address.city || address.town || address.village || address.county || address.state;
        setCityName(nextCity || null);
      } catch (err) {
        if (err.name !== "AbortError") {
          setCityName(null);
        }
      }
    };

    fetchCityName();

    return () => controller.abort();
  }, [locationParams]);

  const currentWeather = weatherData?.data?.currentWeather;
  const farmingTip = weatherData?.data?.farmingTip;

  const latestPrediction = useMemo(() => {
    const predictions = predictionsData?.data?.predictions || [];
    if (!predictions.length) return null;
    return [...predictions].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))[0];
  }, [predictionsData]);

  const WeatherIcon = currentWeather?.condition?.includes("Rain")
    ? CloudRain
    : currentWeather?.condition?.includes("Cloud")
    ? Cloud
    : Sun;

  const farms = Array.isArray(farmsData) ? farmsData : [];

  return (
    <section className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="border border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Weather overview</CardTitle>
              <Badge variant="secondary" className="flex items-center gap-2">
                <WeatherIcon className="h-4 w-4 text-primary" />
                {currentWeather?.condition || "Weather"}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {locationError ? (
              <p className="text-sm text-muted-foreground">Enable location to see your local weather.</p>
            ) : currentWeather ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium text-foreground">{cityName || currentWeather.location}</span>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-4xl font-semibold text-foreground">
                    {currentWeather.temperature}°C
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>Feels like {currentWeather.feelsLike}°C</p>
                    <p>Humidity {currentWeather.humidity}%</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Wind {currentWeather.windSpeed} km/h · Visibility {currentWeather.visibility} km
                </p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Fetching weather data...</p>
            )}
          </CardContent>
        </Card>

        <Card className="border border-border">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">AI analytics</CardTitle>
              <Sparkles className="h-4 w-4 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Active farms</span>
              <span className="font-semibold text-foreground">{farms.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Predictions stored</span>
              <span className="font-semibold text-foreground">{predictionsData?.data?.predictions?.length || 0}</span>
            </div>
            <div className="rounded-lg bg-secondary/40 p-3">
              <p className="text-xs text-muted-foreground">Latest suggestion</p>
              <p className="font-medium text-foreground">
                {latestPrediction?.recommended_crop || latestPrediction?.recommendedCrop || "No prediction yet"}
              </p>
              {latestPrediction?.confidence && (
                <p className="text-xs text-muted-foreground">Confidence {(latestPrediction.confidence * 100).toFixed(0)}%</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border border-border">
        <CardHeader>
          <CardTitle className="text-lg">Farm & crop suggestions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {showFarms && farms.length > 0 ? (
            farms.map((farm) => (
              <div key={farm.farm_id} className="flex flex-col gap-1 rounded-lg border border-border/70 p-3">
                <div className="flex items-center gap-2">
                  <Leaf className="h-4 w-4 text-primary" />
                  <span className="font-medium text-foreground">{farm.name}</span>
                  <span className="text-xs text-muted-foreground">{farm.location || "Location not set"}</span>
                </div>
                <p className="text-sm text-muted-foreground">
                  Current crop: <span className="text-foreground">{farm.current_crop || "Not specified"}</span>
                </p>
                <p className="text-sm text-muted-foreground">
                  Weather tip: <span className="text-foreground">{farmingTip || "No tip available yet."}</span>
                </p>
              </div>
            ))
          ) : (
            <p className="text-sm text-muted-foreground">
              Add farms to see crop suggestions based on weather.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default FarmerWeatherAnalyticsPanel;
