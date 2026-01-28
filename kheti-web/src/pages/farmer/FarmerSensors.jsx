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

  // API hooks
  const { data: devicesData, isLoading: devicesLoading, refetch: refetchDevices } = useGetDevicesByFarmerIdQuery(user?.id, {
    skip: !user?.id,
  });
  const { data: sensorReadingsData, isLoading: sensorReadingsLoading, refetch: refetchSensors } = useGetAllSensorReadingsQuery();

  const myDevices = useMemo(() => devicesData?.data || [], [devicesData]);
  const allSensorReadings = useMemo(() => sensorReadingsData?.data || [], [sensorReadingsData]);

  // Filter sensor readings by selected device
  const filteredReadings = useMemo(() => {
    if (selectedDevice === "all") {
      const myDeviceIds = myDevices.map(d => d.id);
      return allSensorReadings.filter(r => myDeviceIds.includes(r.deviceId));
    }
    return allSensorReadings.filter(r => r.deviceId === selectedDevice);
  }, [allSensorReadings, selectedDevice, myDevices]);

  // Get time threshold
  const getTimeThreshold = () => {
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
  };

  // Filter by time range
  const timeFilteredReadings = useMemo(() => {
    const threshold = getTimeThreshold();
    return filteredReadings.filter(r => new Date(r.timestamp) >= threshold);
  }, [filteredReadings, timeRange]);

  // Get latest reading for each device
  const latestReadingsByDevice = useMemo(() => {
    const deviceMap = new Map();
    
    myDevices.forEach(device => {
      const deviceReadings = allSensorReadings
        .filter(r => r.deviceId === device.id)
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      if (deviceReadings.length > 0) {
        deviceMap.set(device.id, {
          device,
          reading: deviceReadings[0],
        });
      }
    });
    
    return Array.from(deviceMap.values());
  }, [myDevices, allSensorReadings]);

  // Create sensor cards data
  const sensorCards = useMemo(() => {
    const cards = [];
    
    latestReadingsByDevice.forEach(({ device, reading }) => {
      const timeDiff = Math.floor((Date.now() - new Date(reading.timestamp)) / 60000); // minutes
      const timeAgo = timeDiff < 60 
        ? `${timeDiff} min ago` 
        : `${Math.floor(timeDiff / 60)} hr ago`;

      // Moisture card
      cards.push({
        id: `${device.id}-moisture`,
        name: `${device.name} - Moisture`,
        type: "moisture",
        status: reading.soilMoisture >= 30 && reading.soilMoisture <= 70 ? "online" : "warning",
        value: `${reading.soilMoisture?.toFixed(1) || 0}%`,
        device: device.name,
        lastUpdate: timeAgo,
      });

      // Temperature card
      cards.push({
        id: `${device.id}-temperature`,
        name: `${device.name} - Temperature`,
        type: "temperature",
        status: reading.temperature >= 15 && reading.temperature <= 35 ? "online" : "warning",
        value: `${reading.temperature?.toFixed(1) || 0}°C`,
        device: device.name,
        lastUpdate: timeAgo,
      });

      // Humidity card
      cards.push({
        id: `${device.id}-humidity`,
        name: `${device.name} - Humidity`,
        type: "humidity",
        status: reading.humidity >= 40 && reading.humidity <= 80 ? "online" : "warning",
        value: `${reading.humidity?.toFixed(1) || 0}%`,
        device: device.name,
        lastUpdate: timeAgo,
      });

      // pH card
      cards.push({
        id: `${device.id}-ph`,
        name: `${device.name} - pH`,
        type: "ph",
        status: reading.pH >= 5.5 && reading.pH <= 7.5 ? "online" : "warning",
        value: reading.pH?.toFixed(1) || 0,
        device: device.name,
        lastUpdate: timeAgo,
      });
    });
    
    return cards;
  }, [latestReadingsByDevice]);

  // Prepare chart data
  const prepareChartData = (field) => {
    const sortedReadings = [...timeFilteredReadings].sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
    );

    return sortedReadings.map(reading => ({
      time: new Date(reading.timestamp).toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      value: reading[field] || 0,
    }));
  };

  const moistureData = useMemo(() => prepareChartData('soilMoisture'), [timeFilteredReadings]);
  const temperatureData = useMemo(() => prepareChartData('temperature'), [timeFilteredReadings]);
  const humidityData = useMemo(() => prepareChartData('humidity'), [timeFilteredReadings]);
  const phData = useMemo(() => prepareChartData('pH'), [timeFilteredReadings]);

  const handleRefresh = () => {
    refetchDevices();
    refetchSensors();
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
                  <SelectItem key={device.id} value={device.id}>
                    {device.name}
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
                        <XAxis dataKey="time" className="text-xs" />
                        <YAxis className="text-xs" unit="%" />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(var(--primary))"
                          fill="hsl(var(--primary) / 0.2)"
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
                        <XAxis dataKey="time" className="text-xs" />
                        <YAxis className="text-xs" unit="°C" />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={{ fill: "hsl(var(--primary))" }}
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
                        <XAxis dataKey="time" className="text-xs" />
                        <YAxis className="text-xs" unit="%" />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(var(--primary))"
                          fill="hsl(var(--primary) / 0.2)"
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
                        <XAxis dataKey="time" className="text-xs" />
                        <YAxis className="text-xs" domain={[0, 14]} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={{ fill: "hsl(var(--primary))" }}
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
            <CardContent className="pt-6 text-center">
              <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
              <p className="text-muted-foreground">No data for selected time range</p>
              <p className="text-sm text-muted-foreground mt-1">
                Try selecting a different time period or wait for new sensor readings
              </p>
            </CardContent>
          </Card>
        )}

        {/* Threshold Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Alert Thresholds
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Moisture (%)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Min: 30"
                    defaultValue={30}
                  />
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Max: 70"
                    defaultValue={70}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Temperature (°C)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Min: 15"
                    defaultValue={15}
                  />
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Max: 35"
                    defaultValue={35}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Humidity (%)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Min: 40"
                    defaultValue={40}
                  />
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Max: 80"
                    defaultValue={80}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">pH Level</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Min: 5.5"
                    defaultValue={5.5}
                    step={0.1}
                  />
                  <input
                    type="number"
                    className="w-full px-3 py-2 border rounded-md text-sm"
                    placeholder="Max: 7.5"
                    defaultValue={7.5}
                    step={0.1}
                  />
                </div>
              </div>
            </div>
            <Button className="mt-4">Save Thresholds</Button>
          </CardContent>
        </Card>
      </div>
    </FarmerDashboardLayout>
  );
}
