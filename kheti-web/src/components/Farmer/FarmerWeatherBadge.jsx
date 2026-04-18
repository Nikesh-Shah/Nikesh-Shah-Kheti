import { useEffect, useRef, useState } from "react";
import { Cloud, CloudRain, MapPin, MapPinOff, Sun } from "lucide-react";
import { useGetCurrentWeatherQuery } from "@/store/api/weatherApi";

const FarmerWeatherBadge = () => {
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

  const getUserLocation = () => {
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
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const { data: weatherData, isLoading } = useGetCurrentWeatherQuery(
    locationParams || {},
    { skip: !locationParams }
  );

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

  const WeatherIcon = currentWeather?.condition?.includes("Rain")
    ? CloudRain
    : currentWeather?.condition?.includes("Cloud")
    ? Cloud
    : Sun;

  if (locationError) {
    return (
      <button
        type="button"
        onClick={getUserLocation}
        className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs text-muted-foreground hover:text-primary"
      >
        <MapPinOff className="h-4 w-4" />
        Enable weather
      </button>
    );
  }

  if (isLoading || !currentWeather) {
    return (
      <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs text-muted-foreground">
        <Cloud className="h-4 w-4" />
        Weather...
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/80 px-3 py-1 text-xs text-muted-foreground">
      <WeatherIcon className="h-4 w-4 text-primary" />
      <span className="font-semibold text-foreground">{currentWeather.temperature}°C</span>
      <span className="text-muted-foreground">{cityName || currentWeather.location || ""}</span>
      <MapPin className="h-3 w-3 text-muted-foreground" />
    </div>
  );
};

export default FarmerWeatherBadge;
