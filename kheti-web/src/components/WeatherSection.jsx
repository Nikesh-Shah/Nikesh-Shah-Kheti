import { Cloud, Sun, Droplets, Wind, Thermometer, CloudRain, Sunrise, Sunset, MapPin, MapPinOff } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useGetCurrentWeatherQuery } from "@/store/api/weatherApi";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";

/* ─────────────────────────────────────────────
   Utility: detect weather "mood"
   ───────────────────────────────────────────── */
const getWeatherMood = (condition = "") => {
  const c = condition.toLowerCase();
  if (c.includes("rain") || c.includes("drizzle") || c.includes("thunder") || c.includes("storm"))
    return "rainy";
  if (c.includes("cloud") || c.includes("overcast") || c.includes("fog") || c.includes("mist"))
    return "cloudy";
  return "clear";
};

/* ─────────────────────────────────────────────
   Sun Rays SVG — slowly rotating
   ───────────────────────────────────────────── */
const SunRays = ({ shouldReduceMotion }) => (
  <motion.div
    className="weather-sun-rays"
    animate={shouldReduceMotion ? {} : { rotate: 360 }}
    transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
    aria-hidden="true"
  >
    <svg viewBox="0 0 200 200" fill="none">
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = i * 30;
        const rad = (angle * Math.PI) / 180;
        const x1 = 100 + Math.cos(rad) * 50;
        const y1 = 100 + Math.sin(rad) * 50;
        const x2 = 100 + Math.cos(rad) * 95;
        const y2 = 100 + Math.sin(rad) * 95;
        return (
          <line
            key={i}
            x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="rgba(255,195,80,0.5)"
            strokeWidth={i % 2 === 0 ? 2.5 : 1.5}
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  </motion.div>
);

/* ─────────────────────────────────────────────
   Rain Drops — procedurally placed
   ───────────────────────────────────────────── */
const RainDrops = ({ count = 40 }) => {
  const drops = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: `${Math.random() * 100}%`,
        height: 14 + Math.random() * 22,
        duration: 0.6 + Math.random() * 0.6,
        delay: Math.random() * 2,
        opacity: 0.25 + Math.random() * 0.45,
      })),
    [count]
  );

  return (
    <div className="weather-rain-container" aria-hidden="true">
      {drops.map((d) => (
        <span
          key={d.id}
          className="weather-raindrop"
          style={{
            left: d.left,
            height: d.height,
            animationDuration: `${d.duration}s`,
            animationDelay: `${d.delay}s`,
            opacity: d.opacity,
          }}
        />
      ))}
    </div>
  );
};


const FloatingParticles = ({ count = 18 }) => {
  const particles = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: `${5 + Math.random() * 90}%`,
        top: `${20 + Math.random() * 70}%`,
        size: 3 + Math.random() * 5,
        duration: 5 + Math.random() * 8,
        delay: Math.random() * 6,
      })),
    [count]
  );

  return (
    <div className="weather-particles-container" aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className="weather-particle"
          style={{
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
};


const WeatherAnimatedBackground = ({ mood = "clear" }) => {
  const shouldReduceMotion = useReducedMotion();

  const skyClass = `weather-sky weather-sky--${mood}`;

  // Cloud configs per mood
  const cloudConfigs = useMemo(() => {
    const base = [
      { cls: "cloud-1 weather-cloud--lg", speed: 42, startX: -35, delay: 0 },
      { cls: "cloud-2 weather-cloud--md", speed: 54, startX: -50, delay: -12 },
      { cls: "cloud-3 weather-cloud--sm", speed: 38, startX: -30, delay: -6 },
    ];
    if (mood === "cloudy" || mood === "rainy") {
      base.push({ cls: "cloud-4 weather-cloud--md", speed: 48, startX: -45, delay: -18 });
    }
    return base;
  }, [mood]);

  return (
    <div className={skyClass} aria-hidden="true">
      {/* Sun (visible for clear & cloudy) */}
      {mood !== "rainy" && (
        <>
          <motion.div
            className="weather-sun-orb"
            animate={
              shouldReduceMotion
                ? {}
                : { scale: [1, 1.15, 1], opacity: [0.7, 1, 0.7] }
            }
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          />
          <SunRays shouldReduceMotion={shouldReduceMotion} />
        </>
      )}

      {/* Clouds */}
      {cloudConfigs.map((c, i) => (
        <motion.span
          key={i}
          className={`weather-cloud ${c.cls}`}
          animate={shouldReduceMotion ? {} : { x: [`${c.startX}vw`, "140vw"] }}
          transition={{
            duration: c.speed,
            repeat: Infinity,
            ease: "linear",
            delay: c.delay,
          }}
        />
      ))}

      {mood === "rainy" && !shouldReduceMotion && <RainDrops count={50} />}

      {mood === "clear" && !shouldReduceMotion && <FloatingParticles count={14} />}

    </div>
  );
};


const AnimatedTemperature = ({ value }) => {
  const [displayed, setDisplayed] = useState(0);
  const target = parseFloat(value) || 0;

  useEffect(() => {
    let start = 0;
    const duration = 900; // ms
    const startTime = performance.now();

    const tick = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(Math.round(start + (target - start) * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  }, [target]);

  return (
    <span className="weather-temp-glow">
      <span className="text-5xl font-bold text-foreground">{displayed}</span>
      <span className="text-2xl text-muted-foreground mt-2">°C</span>
    </span>
  );
};


const WeatherSection = () => {
  const [locationParams, setLocationParams] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [isGettingLocation, setIsGettingLocation] = useState(true);
  const [cityName, setCityName] = useState(null);
  const hasRequestedLocation = useRef(false);

  useEffect(() => {
    if (hasRequestedLocation.current) {
      return;
    }
    
    hasRequestedLocation.current = true;
    console.log('🔍 Requesting user location...');
    
    if (!navigator.geolocation) {
      queueMicrotask(() => {
        setLocationError('Geolocation not supported');
        setIsGettingLocation(false);
      });
      return;
    }

    const successCallback = (position) => {
      const { latitude, longitude } = position.coords;
      setLocationParams({ lat: latitude, lon: longitude });
      setLocationError(null);
      setIsGettingLocation(false);
    };

    const errorCallback = (error) => {
      setLocationError(error.message);
      setIsGettingLocation(false);
    };

    navigator.geolocation.getCurrentPosition(
      successCallback,
      errorCallback,
      {
        enableHighAccuracy: false,
        timeout: 30000,
        maximumAge: 300000,
      }
    );
  }, []);

  const getUserLocation = () => {
    setIsGettingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation not supported');
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLocationParams({ lat: latitude, lon: longitude });
        setLocationError(null);
        setIsGettingLocation(false);
      },
      (error) => {
        setLocationError(error.message);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 0, 
      }
    );
  };

  const { data: weatherData, isLoading, isError, error } = useGetCurrentWeatherQuery(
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
            headers: {
              "Accept": "application/json",
            },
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

  // Derive mood from weather
  const mood = weatherData?.data?.currentWeather
    ? getWeatherMood(weatherData.data.currentWeather.condition)
    : "clear";

  if (isGettingLocation || isLoading) {
    return (
      <section className="weather-section py-10 lg:py-16 bg-gradient-to-b from-background to-secondary/30">
        <WeatherAnimatedBackground mood="clear" />
        <div className="weather-content container mx-auto px-4">
          <div className="text-center">
            <motion.div
              className="inline-block h-8 w-8 rounded-full border-4 border-solid border-primary border-r-transparent"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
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

  if (locationError || isError) {
    return (
      <section className="weather-section py-10 lg:py-16 bg-gradient-to-b from-background to-secondary/30">
        <WeatherAnimatedBackground mood="cloudy" />
        <div className="weather-content container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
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
          </motion.div>
        </div>
      </section>
    );
  }

  if (!locationParams) {
    return null;
  }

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

  const { currentWeather, hourlyForecast, dailyForecast} = weatherData?.data || {};

  /* ── Framer variants for staggered children ── */
  const containerVariants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: 0.08 },
    },
  };

  const statVariants = {
    hidden: { opacity: 0, y: 16, scale: 0.95 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
    },
  };

  const hourlyVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
    }),
  };

  return (
    <section className="weather-section py-10 lg:py-16 bg-gradient-to-b from-background to-secondary/30">
      <WeatherAnimatedBackground mood={mood} />
      <div className="weather-content container mx-auto px-4">
        {/* ── Header ── */}
        <motion.div
          className="text-center mb-8"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-info/10 text-info text-sm font-medium mb-3">
            <Cloud className="h-4 w-4" />
            Live Weather Updates
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Weather Conditions for{" "}
            <span className="text-primary">Smart Farming</span>
          </h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Real-time weather data to help you make informed decisions about planting, irrigation, and harvesting.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6 items-start">
          {/* ── Main Weather Card ── */}
          <Card className="lg:col-span-2 p-4 lg:p-5 bg-gradient-to-br from-primary/5 via-background to-info/5 border-none weather-card-animate">
            <div className="flex flex-col md:flex-row justify-between gap-4">
              <div className="flex-1">
                {/* Location */}
                <motion.div
                  className="flex items-center gap-2 text-muted-foreground mb-4"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                >
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium">{cityName || 'Location detected'}</span>
                </motion.div>
                
                {/* Temperature + Icon */}
                <div className="flex items-start gap-4 mb-4">
                  <motion.div
                    className="relative flex items-center justify-center"
                    initial={{ scale: 0, rotate: -30 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.15 }}
                  >
                    {currentWeather.condition.includes('Rain') || currentWeather.condition.includes('Drizzle') ? (
                      <CloudRain className="h-12 w-12 text-info weather-icon-bounce" />
                    ) : currentWeather.condition.includes('Cloud') ? (
                      <Cloud className="h-12 w-12 text-foreground weather-icon-bounce" />
                    ) : (
                      <Sun className="h-12 w-12 text-warning weather-icon-bounce" />
                    )}
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3, duration: 0.5 }}
                  >
                    <div className="flex items-start">
                      <AnimatedTemperature value={currentWeather.temperature} />
                    </div>
                    <p className="text-muted-foreground">{currentWeather.condition}</p>
                    <p className="text-sm text-muted-foreground">Feels like {currentWeather.feelsLike}°C</p>
                  </motion.div>
                </div>

                {/* Stat grid — staggered */}
                <motion.div
                  className="grid grid-cols-2 gap-3"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {[
                    { icon: Droplets, label: "Humidity", value: `${currentWeather.humidity}%`, color: "info" },
                    { icon: Wind, label: "Wind", value: `${currentWeather.windSpeed} km/h`, color: "primary" },
                    { icon: Thermometer, label: "UV Index", value: `${currentWeather.uvIndex} (High)`, color: "warning" },
                    { icon: Cloud, label: "Visibility", value: `${currentWeather.visibility} km`, color: "muted-foreground" },
                  ].map((stat) => (
                    <motion.div
                      key={stat.label}
                      className="flex items-center gap-3 p-2 rounded-xl bg-background/50 backdrop-blur"
                      variants={statVariants}
                      whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
                    >
                      <div className={`w-10 h-10 rounded-full bg-${stat.color}/10 flex items-center justify-center`}>
                        <stat.icon className={`h-5 w-5 text-${stat.color}`} />
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">{stat.label}</p>
                        <p className="font-semibold text-foreground">{stat.value}</p>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              {/* Sunrise / Sunset */}
              <motion.div
                className="md:w-48 flex flex-row md:flex-col justify-center gap-3 p-3 rounded-2xl bg-gradient-to-b from-amber-500/10 to-indigo-500/10"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
              >
                <div className="flex-1 flex items-center md:flex-col gap-3 text-center">
                  <motion.div
                    className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg"
                    whileHover={{ rotate: 15, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Sunrise className="h-6 w-6 text-white" />
                  </motion.div>
                  <div>
                    <p className="text-sm text-muted-foreground">Sunrise</p>
                    <p className="font-bold text-foreground">{currentWeather.sunrise}</p>
                  </div>
                </div>
                <div className="w-px md:w-full h-auto md:h-px bg-transparent" />
                <div className="flex-1 flex items-center md:flex-col gap-3 text-center">
                  <motion.div
                    className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-indigo-600 flex items-center justify-center shadow-lg"
                    whileHover={{ rotate: -15, scale: 1.1 }}
                    transition={{ type: "spring", stiffness: 300 }}
                  >
                    <Sunset className="h-6 w-6 text-white" />
                  </motion.div>
                  <div>
                    <p className="text-sm text-muted-foreground">Sunset</p>
                    <p className="font-bold text-foreground">{currentWeather.sunset}</p>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* ── Hourly Forecast ── */}
            <div className="mt-4 pt-4">
              <h4 className="text-sm font-medium text-muted-foreground mb-4">Hourly Forecast</h4>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {hourlyForecast.map((hour, index) => {
                  const Icon = getWeatherIcon(hour.condition);
                  return (
                    <motion.div
                      key={hour.time}
                      custom={index}
                      variants={hourlyVariants}
                      initial="hidden"
                      animate="visible"
                      className={`weather-hourly-item flex-shrink-0 flex flex-col items-center gap-1 p-2 rounded-xl cursor-default ${
                        index === 0 
                            ? "bg-primary/10" 
                          : "bg-background/50 hover:bg-background"
                      }`}
                    >
                      <span className={`text-xs font-medium ${index === 0 ? "text-primary" : "text-muted-foreground"}`}>
                        {hour.time}
                      </span>
                      <Icon className={`h-6 w-6 ${index === 0 ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="font-semibold text-foreground">{hour.temp}°</span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* ── 7-Day Forecast Card ── */}
         <Card className="p-5 bg-card border-none weather-card-animate lg:self-start">
            <h3 className="text-lg font-semibold text-foreground mb-4">7-Day Forecast</h3>
            <div className="space-y-3">
              {dailyForecast.slice(0, 7).map((day, index) => {
                const Icon = getWeatherIcon(day.condition);
                return (
                  <div
                    key={day.day}
                    className={`weather-daily-row flex items-center justify-between p-2 rounded-xl transition-all hover:bg-secondary/50 ${
                      index === 0 ? "bg-primary/5" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <motion.div
                        className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          day.condition.includes('Clear') || day.condition.includes('Sun')
                            ? "bg-amber-500/10" 
                            : day.condition.includes('Rain') || day.condition.includes('Drizzle')
                            ? "bg-info/10" 
                            : "bg-muted"
                        }`}
                        whileHover={{ rotate: 20, scale: 1.15 }}
                        transition={{ type: "spring", stiffness: 300 }}
                      >
                        <Icon className={`h-5 w-5 ${
                          day.condition.includes('Clear') || day.condition.includes('Sun')
                            ? "text-amber-500" 
                            : day.condition.includes('Rain') || day.condition.includes('Drizzle')
                            ? "text-info" 
                            : "text-muted-foreground"
                        }`} />
                      </motion.div>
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
          </Card>
        </div>
      </div>
    </section>
  );
};

export default WeatherSection;
