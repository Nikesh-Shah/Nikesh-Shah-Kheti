import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import {
  Droplets,
  Thermometer,
  Wind,
  FlaskConical,
  BarChart3,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Settings,
  Loader2,
  Activity,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetDevicesByFarmerIdQuery } from "@/store/api/deviceApi";
import { useGetAllSensorReadingsQuery } from "@/store/api/sensorReadingApi";
import { useGetMyDistrictRainfallQuery } from "@/store/api/mlApi";
import { toast } from "sonner";

const DEFAULT_THRESHOLDS = {
  moisture: { min: 30, max: 70 },
  temperature: { min: 15, max: 35 },
  humidity: { min: 40, max: 80 },
  ph: { min: 5.5, max: 7.5 },
};

const getIcon = (type) => {
  switch (type) {
    case "moisture":
      return <Droplets className="h-5 w-5" />;
    case "temperature":
      return <Thermometer className="h-5 w-5" />;
    case "humidity":
      return <Wind className="h-5 w-5" />;
    case "ph":
      return <FlaskConical className="h-5 w-5" />;
    default:
      return <Activity className="h-5 w-5" />;
  }
};

export default function FarmerSensors() {
  const { user } = useSelector((state) => state.auth);
  const [selectedDevice, setSelectedDevice] = useState("all");
  const [timeRange, setTimeRange] = useState("24h");
  const [thresholds, setThresholds] = useState(() => {
    const farmerId = user?.farmer?.farmer_id || "default";
    const key = `farmer-sensor-thresholds-${farmerId}`;

    try {
      const saved = localStorage.getItem(key);
      if (!saved) return DEFAULT_THRESHOLDS;

      const parsed = JSON.parse(saved);
      return {
        ...DEFAULT_THRESHOLDS,
        ...parsed,
      };
    } catch {
      return DEFAULT_THRESHOLDS;
    }
  });

  const getDeviceId = (device) => device?.device_id ?? device?.id;
  const getDeviceName = (device) => device?.device_name ?? device?.name ?? "Unknown Device";
  const getReadingDeviceId = (reading) => reading?.device_id ?? reading?.deviceId;
  // Prefer server receive time so live charts work even if device sends old/invalid timestamp.
  const getReadingTime = (reading) => reading?.received_at ?? reading?.receivedAt ?? reading?.timestamp ?? reading?.createdAt;
  const getPhValue = (reading) => reading?.ph ?? reading?.pH;
  const getMoistureValue = (reading) => reading?.moisture ?? reading?.soilMoisture ?? reading?.rainfall ?? 0;
  const isPlaceholderReading = (reading) => {
    const values = [
      reading?.nitrogen,
      reading?.phosphorus,
      reading?.potassium,
      reading?.temperature,
      reading?.humidity,
      getPhValue(reading),
      reading?.rainfall,
    ];

    return values.every((value) => value === 0 || value === null || value === undefined);
  };
  const storageKey = `farmer-sensor-thresholds-${user?.farmer?.farmer_id || "default"}`;

  const updateThreshold = (metric, bound, value) => {
    const parsedValue = value === "" ? "" : Number(value);
    setThresholds((prev) => ({
      ...prev,
      [metric]: {
        ...prev[metric],
        [bound]: parsedValue,
      },
    }));
  };

  const normalizeThreshold = (metric) => {
    const defaultMetric = DEFAULT_THRESHOLDS[metric];
    const rawMin = Number(thresholds[metric]?.min);
    const rawMax = Number(thresholds[metric]?.max);

    if (!Number.isFinite(rawMin) || !Number.isFinite(rawMax)) {
      return defaultMetric;
    }

    return {
      min: Math.min(rawMin, rawMax),
      max: Math.max(rawMin, rawMax),
    };
  };

  const getStatusByThreshold = (value, metric) => {
    const { min, max } = normalizeThreshold(metric);
    return value >= min && value <= max ? "online" : "warning";
  };

  // API hooks
  const devicesQueryOptions = useMemo(() => ({
    skip: !user?.farmer?.farmer_id,
    pollingInterval: 15000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  }), [user?.farmer?.farmer_id]);
  const { data: devicesData, isLoading: devicesLoading, refetch: refetchDevices } = useGetDevicesByFarmerIdQuery(user?.farmer?.farmer_id, devicesQueryOptions);

  const sensorQueryOptions = useMemo(() => ({
    pollingInterval: 5000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  }), []);
  const { data: sensorReadingsData, isLoading: sensorReadingsLoading, refetch: refetchSensors } = useGetAllSensorReadingsQuery(undefined, sensorQueryOptions);

  const rainfallQueryOptions = useMemo(() => ({ skip: !user?.farmer?.farmer_id }), [user?.farmer?.farmer_id]);
  const { data: districtRainfallData } = useGetMyDistrictRainfallQuery(undefined, rainfallQueryOptions);

  const myDevices = useMemo(() => devicesData || [], [devicesData]);
  const allSensorReadings = useMemo(() => sensorReadingsData || [], [sensorReadingsData]);
  const districtMonthlyRainfall = districtRainfallData?.data?.rainfall;
  const districtRainfallMonth = districtRainfallData?.data?.month;
  const districtRainfallDistrict = districtRainfallData?.data?.district;

  // Filter sensor readings by selected device
  const filteredReadings = useMemo(() => {
    if (selectedDevice === "all") {
      const myDeviceIds = myDevices.map((d) => getDeviceId(d));
      return allSensorReadings.filter((r) => myDeviceIds.includes(getReadingDeviceId(r)));
    }
    const selectedId = Number(selectedDevice);
    return allSensorReadings.filter((r) => getReadingDeviceId(r) === selectedId);
  }, [allSensorReadings, selectedDevice, myDevices]);

  const latestLiveReading = useMemo(() => {
    if (!filteredReadings.length) return null;

    const latest = [...filteredReadings].sort(
      (a, b) => new Date(getReadingTime(b)) - new Date(getReadingTime(a))
    )[0];

    const device = myDevices.find((d) => getDeviceId(d) === getReadingDeviceId(latest));

    return {
      reading: latest,
      deviceName: getDeviceName(device),
      updatedAt: getReadingTime(latest),
    };
  }, [filteredReadings, myDevices]);

  const threshold = useMemo(() => {
    const now = new Date();
    switch (timeRange) {
      case '24h':
        return new Date(now.setHours(now.getHours() - 24));
      case '7d':
        return new Date(now.setDate(now.getDate() - 7));
      case '30d':
        return new Date(now.setDate(now.getDate() - 30));
      default:
        return new Date(now.setHours(now.getHours() - 24));
    }
  }, [timeRange]);

  // Filter by time range
  const timeFilteredReadings = useMemo(() => {
    return filteredReadings.filter((r) => new Date(getReadingTime(r)) >= threshold);
  }, [filteredReadings, threshold]);

  // Get latest reading for each device
  const latestReadingsByDevice = useMemo(() => {
    const deviceMap = new Map();
    
    myDevices.forEach(device => {
      const deviceReadings = allSensorReadings
        .filter((r) => getReadingDeviceId(r) === getDeviceId(device))
        .sort((a, b) => new Date(getReadingTime(b)) - new Date(getReadingTime(a)));
      
      if (deviceReadings.length > 0) {
        deviceMap.set(getDeviceId(device), {
          device,
          reading: deviceReadings[0],
        });
      }
    });
    
    return Array.from(deviceMap.values());
  }, [myDevices, allSensorReadings]);

  // Create sensor cards data
  const sensorCards = (() => {
    const cards = [];
    
    latestReadingsByDevice.forEach(({ device, reading }) => {
      const timeDiff = Math.floor((new Date().getTime() - new Date(getReadingTime(reading)).getTime()) / 60000);
      const timeAgo = timeDiff < 60 
        ? `${timeDiff} min ago` 
        : `${Math.floor(timeDiff / 60)} hr ago`;
      const moisture = getMoistureValue(reading);
      const temperature = reading.temperature ?? 0;
      const humidity = reading.humidity ?? 0;
      const ph = getPhValue(reading) ?? 0;
      const deviceId = getDeviceId(device);
      const deviceName = getDeviceName(device);

      // Moisture card
      cards.push({
        id: `${deviceId}-moisture`,
        name: `${deviceName} - Moisture`,
        type: "moisture",
        status: getStatusByThreshold(moisture, "moisture"),
        value: `${moisture.toFixed(1)}%`,
        device: deviceName,
        lastUpdate: timeAgo,
      });

      // Temperature card
      cards.push({
        id: `${deviceId}-temperature`,
        name: `${deviceName} - Temperature`,
        type: "temperature",
        status: getStatusByThreshold(temperature, "temperature"),
        value: `${temperature.toFixed(1)}°C`,
        device: deviceName,
        lastUpdate: timeAgo,
      });

      // Humidity card
      cards.push({
        id: `${deviceId}-humidity`,
        name: `${deviceName} - Humidity`,
        type: "humidity",
        status: getStatusByThreshold(humidity, "humidity"),
        value: `${humidity.toFixed(1)}%`,
        device: deviceName,
        lastUpdate: timeAgo,
      });

      // pH card
      cards.push({
        id: `${deviceId}-ph`,
        name: `${deviceName} - pH`,
        type: "ph",
        status: getStatusByThreshold(ph, "ph"),
        value: ph.toFixed(1),
        device: deviceName,
        lastUpdate: timeAgo,
      });
    });
    
    return cards;
  })();

  const getBucketMinutes = () => {
    if (timeRange === "24h") return 60;
    if (timeRange === "7d") return 6 * 60;
    return 24 * 60;
  };

  const formatBucketLabel = (date) => {
    if (timeRange === "24h") {
      return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
    }

    if (timeRange === "7d") {
      return date.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit" });
    }

    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  // Prepare smoothed historical chart data (bucketed averages) instead of raw real-time points.
  const prepareChartData = (field) => {
    const bucketMinutes = getBucketMinutes();
    const bucketMs = bucketMinutes * 60 * 1000;
    const grouped = new Map();

    timeFilteredReadings.forEach((reading) => {
      if (isPlaceholderReading(reading)) return;

      const readingDate = new Date(getReadingTime(reading));
      const timestamp = readingDate.getTime();
      if (!Number.isFinite(timestamp)) return;

      let value;
      if (field === "rainfall") {
        value = Number(getMoistureValue(reading));
      } else if (field === "ph") {
        value = Number(getPhValue(reading));
      } else {
        value = Number(reading[field]);
      }

      if (!Number.isFinite(value)) return;

      const bucketStart = Math.floor(timestamp / bucketMs) * bucketMs;
      const current = grouped.get(bucketStart) || { sum: 0, count: 0 };
      current.sum += value;
      current.count += 1;
      grouped.set(bucketStart, current);
    });

    return Array.from(grouped.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([bucketStart, stats]) => ({
        time: bucketStart,
        value: Number((stats.sum / stats.count).toFixed(2)),
      }));
  };

  const moistureData = prepareChartData('rainfall');
  const temperatureData = prepareChartData('temperature');
  const humidityData = prepareChartData('humidity');
  const phData = prepareChartData('ph');

  const handleRefresh = () => {
    refetchDevices();
    refetchSensors();
  };

  const handleSaveThresholds = () => {
    const normalized = {
      moisture: normalizeThreshold("moisture"),
      temperature: normalizeThreshold("temperature"),
      humidity: normalizeThreshold("humidity"),
      ph: normalizeThreshold("ph"),
    };

    setThresholds(normalized);
    localStorage.setItem(storageKey, JSON.stringify(normalized));
    toast.success("Thresholds saved");
  };

  const formatReading = (value, unit = "") => {
    const num = Number(value);
    if (!Number.isFinite(num)) return "N/A";
    return `${num.toFixed(2)}${unit}`;
  };

  if (devicesLoading || sensorReadingsLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading sensor data...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  if (myDevices.length === 0) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Activity className="h-16 w-16 mx-auto text-muted-foreground opacity-50" />
            <div>
              <h3 className="text-lg font-semibold">No Devices Found</h3>
              <p className="text-muted-foreground mt-2">
                You don't have any IoT devices registered yet.
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                Contact your administrator to register devices.
              </p>
            </div>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              IoT Sensor Data
            </h1>
            <p className="text-muted-foreground">
              Real-time monitoring of your farm sensors
            </p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedDevice} onValueChange={setSelectedDevice}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Select device" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Devices</SelectItem>
                {myDevices.map(device => (
                  <SelectItem key={getDeviceId(device)} value={String(getDeviceId(device))}>
                    {getDeviceName(device)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={handleRefresh}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>

        {/* Sensor Cards */}
        {sensorCards.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {sensorCards.map((sensor) => (
              <Card key={sensor.id}>
                <CardContent className="pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2 rounded-lg bg-primary/10 text-primary">
                      {getIcon(sensor.type)}
                    </div>
                    <Badge
                      variant={
                        sensor.status === "online"
                          ? "default"
                          : sensor.status === "warning"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {sensor.status === "online" ? (
                        <CheckCircle className="mr-1 h-3 w-3" />
                      ) : (
                        <AlertTriangle className="mr-1 h-3 w-3" />
                      )}
                      {sensor.status}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-sm">{sensor.name}</h3>
                  <p className="text-3xl font-bold text-primary mt-2">
                    {sensor.value}
                  </p>
                  <div className="mt-4 text-xs text-muted-foreground">
                    <p>{sensor.device}</p>
                    <p>Updated {sensor.lastUpdate}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6 text-center">
              <Activity className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
              <p className="text-muted-foreground">No sensor data available</p>
              <p className="text-sm text-muted-foreground mt-1">
                Sensor readings will appear here once devices start collecting data
              </p>
            </CardContent>
          </Card>
        )}

        {/* Charts */}
        {timeFilteredReadings.length > 0 ? (
          <Tabs defaultValue="moisture" className="space-y-4">
            <div className="flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="moisture">
                  <Droplets className="mr-2 h-4 w-4" />
                  Moisture
                </TabsTrigger>
                <TabsTrigger value="temperature">
                  <Thermometer className="mr-2 h-4 w-4" />
                  Temperature
                </TabsTrigger>
                <TabsTrigger value="humidity">
                  <Wind className="mr-2 h-4 w-4" />
                  Humidity
                </TabsTrigger>
                <TabsTrigger value="ph">
                  <FlaskConical className="mr-2 h-4 w-4" />
                  pH Level
                </TabsTrigger>
              </TabsList>
              <Select value={timeRange} onValueChange={setTimeRange}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="24h">Last 24h</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <TabsContent value="moisture">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Droplets className="h-5 w-5 text-primary" />
                    Soil Moisture Level
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={moistureData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="time"
                          className="text-xs"
                          type="number"
                          scale="time"
                          domain={['dataMin', 'dataMax']}
                          tickFormatter={(value) => formatBucketLabel(new Date(value))}
                        />
                        <YAxis className="text-xs" unit="%" />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(142, 55%, 28%)"
                          fill="hsl(142, 55%, 28% / 0.18)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="temperature">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Thermometer className="h-5 w-5 text-primary" />
                    Soil Temperature
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={temperatureData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="time"
                          className="text-xs"
                          type="number"
                          scale="time"
                          domain={['dataMin', 'dataMax']}
                          tickFormatter={(value) => formatBucketLabel(new Date(value))}
                        />
                        <YAxis className="text-xs" unit="°C" />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(142, 55%, 28%)"
                          strokeWidth={2}
                          dot={{ fill: "hsl(142, 55%, 28%)" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="humidity">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wind className="h-5 w-5 text-primary" />
                    Air Humidity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={humidityData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="time"
                          className="text-xs"
                          type="number"
                          scale="time"
                          domain={['dataMin', 'dataMax']}
                          tickFormatter={(value) => formatBucketLabel(new Date(value))}
                        />
                        <YAxis className="text-xs" unit="%" />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(142, 55%, 28%)"
                          fill="hsl(142, 55%, 28% / 0.18)"
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ph">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FlaskConical className="h-5 w-5 text-primary" />
                    Soil pH Level
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={phData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis
                          dataKey="time"
                          className="text-xs"
                          type="number"
                          scale="time"
                          domain={['dataMin', 'dataMax']}
                          tickFormatter={(value) => formatBucketLabel(new Date(value))}
                        />
                        <YAxis className="text-xs" domain={[0, 14]} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(142, 55%, 28%)"
                          strokeWidth={2}
                          dot={{ fill: "hsl(142, 55%, 28%)" }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        ) : (
          <Card>
            <CardContent className="pt-6">
              {sensorCards.length > 0 ? (
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-muted-foreground font-medium">Live sensor updates</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Auto-refreshing every 5 seconds
                    </p>
                  </div>
                  <div className="grid gap-3 md:grid-cols-2">
                    {sensorCards.slice(0, 4).map((sensor) => (
                      <div key={sensor.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-md bg-primary/10 text-primary">
                            {getIcon(sensor.type)}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-foreground">{sensor.name}</p>
                            <p className="text-xs text-muted-foreground">Updated {sensor.lastUpdate}</p>
                          </div>
                        </div>
                        <p className="text-base font-semibold text-primary">{sensor.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                  <p className="text-muted-foreground">No data for selected time range</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Try selecting a different time period or wait for new sensor readings
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2">
              <span>Real-time Sensor Snapshot</span>
              {latestLiveReading?.updatedAt && (
                <span className="text-xs font-normal text-muted-foreground">
                  Updated {new Date(latestLiveReading.updatedAt).toLocaleTimeString()}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {latestLiveReading ? (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Device: {latestLiveReading.deviceName}</p>
                <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-md border border-border p-3 text-sm">Nitrogen: <span className="font-semibold">{formatReading(latestLiveReading.reading.nitrogen)}</span></div>
                  <div className="rounded-md border border-border p-3 text-sm">Phosphorus: <span className="font-semibold">{formatReading(latestLiveReading.reading.phosphorus)}</span></div>
                  <div className="rounded-md border border-border p-3 text-sm">Potassium: <span className="font-semibold">{formatReading(latestLiveReading.reading.potassium)}</span></div>
                  <div className="rounded-md border border-border p-3 text-sm">Temperature: <span className="font-semibold">{formatReading(latestLiveReading.reading.temperature, " °C")}</span></div>
                  <div className="rounded-md border border-border p-3 text-sm">Humidity: <span className="font-semibold">{formatReading(latestLiveReading.reading.humidity, " %")}</span></div>
                  <div className="rounded-md border border-border p-3 text-sm">pH: <span className="font-semibold">{formatReading(latestLiveReading.reading.ph)}</span></div>
                  <div className="rounded-md border border-border p-3 text-sm md:col-span-2 lg:col-span-3">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <span>
                        Rainfall (District{districtRainfallMonth ? ` - ${districtRainfallMonth}` : ""}):
                      </span>
                      <span className="font-semibold">
                        {districtMonthlyRainfall !== undefined && districtMonthlyRainfall !== null
                          ? formatReading(districtMonthlyRainfall)
                          : "N/A"}
                      </span>
                      {districtRainfallDistrict ? (
                        <span className="text-xs text-muted-foreground">
                          ({districtRainfallDistrict})
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No live reading yet.</p>
            )}
          </CardContent>
        </Card>

        {/* Threshold Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Alert Thresholds
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Set lower and upper limits for each metric. Values outside this range are marked as warning.
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Moisture (%)</label>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground px-1">
                  <span>Min</span>
                  <span>Max</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Min"
                    value={thresholds.moisture.min}
                    onChange={(e) => updateThreshold("moisture", "min", e.target.value)}
                  />
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Max"
                    value={thresholds.moisture.max}
                    onChange={(e) => updateThreshold("moisture", "max", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Temperature (°C)</label>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground px-1">
                  <span>Min</span>
                  <span>Max</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Min"
                    value={thresholds.temperature.min}
                    onChange={(e) => updateThreshold("temperature", "min", e.target.value)}
                  />
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Max"
                    value={thresholds.temperature.max}
                    onChange={(e) => updateThreshold("temperature", "max", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Humidity (%)</label>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground px-1">
                  <span>Min</span>
                  <span>Max</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Min"
                    value={thresholds.humidity.min}
                    onChange={(e) => updateThreshold("humidity", "min", e.target.value)}
                  />
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Max"
                    value={thresholds.humidity.max}
                    onChange={(e) => updateThreshold("humidity", "max", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">pH Level</label>
                <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground px-1">
                  <span>Min</span>
                  <span>Max</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Min"
                    value={thresholds.ph.min}
                    onChange={(e) => updateThreshold("ph", "min", e.target.value)}
                    step={0.1}
                  />
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Max"
                    value={thresholds.ph.max}
                    onChange={(e) => updateThreshold("ph", "max", e.target.value)}
                    step={0.1}
                  />
                </div>
              </div>
            </div>
            <Button className="mt-4" onClick={handleSaveThresholds}>Save Thresholds</Button>
          </CardContent>
        </Card>
      </div>
    </FarmerDashboardLayout>
  );
}
