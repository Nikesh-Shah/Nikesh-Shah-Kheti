import { Cloud, Sun, Droplets, Wind, Thermometer, CloudRain, Sunrise, Sunset, MapPin, MapPinOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useGetCurrentWeatherQuery } from "@/store/api/weatherApi";
import { useState, useEffect, useRef } from "react";

const WeatherSection = () => {
  const [locationParams, setLocationParams] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(true);
  const hasRequestedLocation = useRef(false);

  useEffect(() => {
    // Prevent duplicate requests (React StrictMode causes double render in dev)
    if (hasRequestedLocation.current) {
      console.log('⏭️ Skipping duplicate location request');
      return;
    }
    
    hasRequestedLocation.current = true;
    console.log('🔍 Requesting user location...');
    
    if (!navigator.geolocation) {
      console.warn('❌ Geolocation not supported by browser');
      setLocationError('Geolocation not supported');
      setIsGettingLocation(false);
      return;
    }

    console.log('✅ Geolocation supported, requesting permission...');
    console.log('⏳ Please allow location access to see local weather');
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log('✅ Location permission granted!');
        console.log('📍 Your coordinates:', latitude, longitude);
        setLocationParams({ lat: latitude, lon: longitude });
        setLocationError(null);
        setIsGettingLocation(false);
      },
      (error) => {
        console.error('❌ Location permission denied or error:', error.message);
        console.error('❌ Error code:', error.code);
        setLocationError(error.message);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 30000,
        maximumAge: 300000,
      }
    );
  }, []);

  const getUserLocation = () => {
    console.log('🔄 Manually requesting location...');
    setIsGettingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      console.warn('❌ Geolocation not supported');
      setLocationError('Geolocation not supported');
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        console.log('✅ Location granted!');
        console.log('📍 Coordinates:', latitude, longitude);
        setLocationParams({ lat: latitude, lon: longitude });
        setLocationError(null);
        setIsGettingLocation(false);
      },
      (error) => {
        console.error('❌ Location error:', error.message);
        setLocationError(error.message);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 0, // Force fresh location when manually requested
      }
    );
  };

  const { data: weatherData, isLoading, isError, error } = useGetCurrentWeatherQuery(
    locationParams || {},
    { skip: !locationParams } // Don't fetch until we have location
  );

  // Show loading while getting location or fetching weather
  if (isGettingLocation || isLoading) {
    return (
      <section className="py-16 lg:py-24 bg-gradient-to-b from-background to-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
            <p className="mt-4 text-muted-foreground">
              {isGettingLocation ? 'Please allow location access...' : 'Loading weather data...'}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              {isGettingLocation ? 'We need your location to show accurate weather data' : ''}
            </p>
          </div>
        </div>
      </section>
    );
  }

  // Show error state with option to enable location
  if (locationError || isError) {
    return (
      <section className="py-16 lg:py-24 bg-gradient-to-b from-background to-secondary/30">
        <div className="container mx-auto px-4">
          <Card className="p-8 text-center max-w-md mx-auto">
            <MapPinOff className="h-16 w-16 text-warning mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">Location Required</h3>
            <p className="text-muted-foreground mb-6">
              {locationError || error?.data?.message || 'We need your location to show accurate weather data for your farming area.'}
            </p>
            <button 
              onClick={getUserLocation}
              className="px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              Enable Location Access
            </button>
          </Card>
        </div>
      </section>
    );
  }

  // Only show weather data if we have locationParams
  if (!locationParams) {
    return null;
  }

  // Map weather condition to icon
  const getWeatherIcon = (condition) => {
    if (condition.includes('Rain') || condition.includes('Drizzle')) {
      return CloudRain;
    } else if (condition.includes('Cloud')) {
      return Cloud;
    } else if (condition === 'Clear') {
      return Sun;
    } else {
      return Cloud;
    }
  };

  const { currentWeather, hourlyForecast, dailyForecast, farmingTip } = weatherData?.data || {};

  return (
    <section className="py-16 lg:py-24 bg-gradient-to-b from-background to-secondary/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-info/10 text-info text-sm font-medium mb-4">
            <Cloud className="h-4 w-4" />
            Live Weather Updates
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Weather Conditions for{" "}
            <span className="text-primary">Smart Farming</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real-time weather data to help you make informed decisions about planting, irrigation, and harvesting.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Weather Card */}
          <Card className="lg:col-span-2 p-6 lg:p-8 bg-gradient-to-br from-primary/5 via-background to-info/5 border-primary/20 animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between gap-6">
              {/* Left: Current Weather */}
              <div className="flex-1">
                <div className="flex items-center gap-2 text-muted-foreground mb-4">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium">{currentWeather?.location || 'Loading...'}</span>
                </div>
                
                <div className="flex items-start gap-4 mb-6">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-500/30">
                      {currentWeather.condition.includes('Rain') || currentWeather.condition.includes('Drizzle') ? (
                        <CloudRain className="h-10 w-10 text-white" />
                      ) : currentWeather.condition.includes('Cloud') ? (
                        <Cloud className="h-10 w-10 text-white" />
                      ) : (
                        <Sun className="h-10 w-10 text-white" />
                      )}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-card border-2 border-background flex items-center justify-center">
                      <Cloud className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                  <div>
                    <div className="flex items-start">
                      <span className="text-6xl font-bold text-foreground">{currentWeather.temperature}</span>
                      <span className="text-2xl text-muted-foreground mt-2">°C</span>
                    </div>
                    <p className="text-muted-foreground">{currentWeather.condition}</p>
                    <p className="text-sm text-muted-foreground">Feels like {currentWeather.feelsLike}°C</p>
                  </div>
                </div>

                {/* Weather Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 backdrop-blur">
                    <div className="w-10 h-10 rounded-full bg-info/10 flex items-center justify-center">
                      <Droplets className="h-5 w-5 text-info" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Humidity</p>
                      <p className="font-semibold text-foreground">{currentWeather.humidity}%</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 backdrop-blur">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Wind className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Wind</p>
                      <p className="font-semibold text-foreground">{currentWeather.windSpeed} km/h</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 backdrop-blur">
                    <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
                      <Thermometer className="h-5 w-5 text-warning" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">UV Index</p>
                      <p className="font-semibold text-foreground">{currentWeather.uvIndex} (High)</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-background/50 backdrop-blur">
                    <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                      <Cloud className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Visibility</p>
                      <p className="font-semibold text-foreground">{currentWeather.visibility} km</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Sunrise/Sunset */}
              <div className="md:w-48 flex flex-row md:flex-col justify-center gap-4 p-4 rounded-2xl bg-gradient-to-b from-amber-500/10 to-indigo-500/10">
                <div className="flex-1 flex items-center md:flex-col gap-3 text-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
                    <Sunrise className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Sunrise</p>
                    <p className="font-bold text-foreground">{currentWeather.sunrise}</p>
                  </div>
                </div>
                <div className="w-px md:w-full h-auto md:h-px bg-border" />
                <div className="flex-1 flex items-center md:flex-col gap-3 text-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-indigo-600 flex items-center justify-center shadow-lg">
                    <Sunset className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Sunset</p>
                    <p className="font-bold text-foreground">{currentWeather.sunset}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Hourly Forecast */}
            <div className="mt-8 pt-6 border-t border-border">
              <h4 className="text-sm font-medium text-muted-foreground mb-4">Hourly Forecast</h4>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {hourlyForecast.map((hour, index) => {
                  const Icon = getWeatherIcon(hour.condition);
                  return (
                    <div
                      key={hour.time}
                      className={`flex-shrink-0 flex flex-col items-center gap-2 p-3 rounded-xl transition-all ${
                        index === 0 
                          ? "bg-primary/10 border border-primary/30" 
                          : "bg-background/50 hover:bg-background"
                      }`}
                    >
                      <span className={`text-xs font-medium ${index === 0 ? "text-primary" : "text-muted-foreground"}`}>
                        {hour.time}
                      </span>
                      <Icon className={`h-6 w-6 ${index === 0 ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="font-semibold text-foreground">{hour.temp}°</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* 5-Day Forecast Card */}
          <Card className="p-6 bg-card animate-fade-in delay-200">
            <h3 className="text-lg font-semibold text-foreground mb-6">5-Day Forecast</h3>
            <div className="space-y-4">
              {dailyForecast.map((day, index) => {
                const Icon = getWeatherIcon(day.condition);
                return (
                  <div
                    key={day.day}
                    className={`flex items-center justify-between p-3 rounded-xl transition-all hover:bg-secondary/50 ${
                      index === 0 ? "bg-primary/5 border border-primary/20" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        day.condition.includes('Clear') || day.condition.includes('Sun')
                          ? "bg-amber-500/10" 
                          : day.condition.includes('Rain') || day.condition.includes('Drizzle')
                          ? "bg-info/10" 
                          : "bg-muted"
                      }`}>
                        <Icon className={`h-5 w-5 ${
                          day.condition.includes('Clear') || day.condition.includes('Sun')
                            ? "text-amber-500" 
                            : day.condition.includes('Rain') || day.condition.includes('Drizzle')
                            ? "text-info" 
                            : "text-muted-foreground"
                        }`} />
                      </div>
                      <div>
                        <p className={`font-medium ${index === 0 ? "text-primary" : "text-foreground"}`}>
                          {day.day}
                        </p>
                        <p className="text-xs text-muted-foreground">{day.condition}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-xs text-info">
                        <Droplets className="h-3 w-3" />
                        {day.rain}%
                      </div>
                      <div className="text-right">
                        <span className="font-semibold text-foreground">{day.high}°</span>
                        <span className="text-muted-foreground"> / {day.low}°</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Farming Tip */}
            <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-success/10 to-primary/10 border border-success/20">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg">🌾</span>
                </div>
                <div>
                  <p className="font-medium text-success text-sm mb-1">Farming Tip</p>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {farmingTip}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default WeatherSection;
