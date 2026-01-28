import { useState, useMemo } from "react";
import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  MoreHorizontal,
  Wifi,
  WifiOff,
  Settings,
  Thermometer,
  Droplets,
  Activity,
  Battery,
  Loader2,
} from "lucide-react";
import { useGetAllDevicesQuery } from "@/store/api/deviceApi";
import { useGetAllUsersQuery } from "@/store/api/userApi";
import { useGetAllSensorReadingsQuery } from "@/store/api/sensorReadingApi";

export default function AdminDevices() {
  const [searchTerm, setSearchTerm] = useState("");

  // API Hooks
  const { data: devicesData, isLoading: devicesLoading } = useGetAllDevicesQuery();
  const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery();
  const { data: sensorReadingsData, isLoading: readingsLoading } = useGetAllSensorReadingsQuery();

  const devices = devicesData?.data || [];
  const users = usersData?.data || [];
  const sensorReadings = sensorReadingsData?.data || [];

  const isLoading = devicesLoading || usersLoading || readingsLoading;

  // Calculate stats
  const stats = useMemo(() => {
    const now = Date.now();
    const fiveMinutesAgo = now - 5 * 60 * 1000;
    
    const totalDevices = devices.length;
    const onlineDevices = devices.filter(d => {
      const lastComm = d.lastCommunication ? new Date(d.lastCommunication).getTime() : 0;
      return d.status === 'ACTIVE' && lastComm > fiveMinutesAgo;
    }).length;
    const lowBatteryDevices = devices.filter(d => d.batteryLevel < 20).length;
    const offlineDevices = devices.filter(d => {
      const lastComm = d.lastCommunication ? new Date(d.lastCommunication).getTime() : 0;
      return d.status === 'INACTIVE' || lastComm <= fiveMinutesAgo;
    }).length;

    return {
      total: totalDevices,
      online: onlineDevices,
      lowBattery: lowBatteryDevices,
      offline: offlineDevices,
    };
  }, [devices]);

  // Prepare table data
  const devicesTableData = useMemo(() => {
    return devices.map(device => {
      const farmer = users.find(u => u.id === device.farmerId);
      const deviceReadings = sensorReadings
        .filter(r => r.deviceId === device.id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      
      const latestReading = deviceReadings[0];
      const now = Date.now();
      const lastComm = device.lastCommunication ? new Date(device.lastCommunication).getTime() : 0;
      const fiveMinutesAgo = now - 5 * 60 * 1000;
      
      // Determine status
      let status = 'offline';
      if (device.status === 'ACTIVE' && lastComm > fiveMinutesAgo) {
        status = 'online';
      } else if (device.batteryLevel < 20) {
        status = 'warning';
      }

      // Calculate last sync
      let lastSync = 'Never';
      if (device.lastCommunication) {
        const diffMs = now - lastComm;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        
        if (diffMins < 1) lastSync = 'Just now';
        else if (diffMins < 60) lastSync = `${diffMins} min ago`;
        else if (diffHours < 24) lastSync = `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
        else lastSync = `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
      }

      // Get last reading value
      let lastReadingValue = 'N/A';
      if (latestReading) {
        switch (device.deviceType) {
          case 'MOISTURE':
            lastReadingValue = `${latestReading.moisture || 0}%`;
            break;
          case 'TEMPERATURE':
            lastReadingValue = `${latestReading.temperature || 0}°C`;
            break;
          case 'HUMIDITY':
            lastReadingValue = `${latestReading.humidity || 0}%`;
            break;
          case 'PH':
            lastReadingValue = `${latestReading.ph || 0}`;
            break;
        }
      }

      return {
        id: device.id,
        name: device.deviceName || `Device #${device.id}`,
        farm: farmer?.name || 'Unknown Farm',
        type: device.deviceType,
        status,
        battery: device.batteryLevel,
        lastReading: lastReadingValue,
        lastSync,
      };
    });
  }, [devices, users, sensorReadings]);

  // Filter devices
  const filteredDevices = useMemo(() => {
    if (!searchTerm) return devicesTableData;
    
    const term = searchTerm.toLowerCase();
    return devicesTableData.filter(device => 
      device.name.toLowerCase().includes(term) ||
      device.farm.toLowerCase().includes(term) ||
      device.type.toLowerCase().includes(term)
    );
  }, [devicesTableData, searchTerm]);

  const getStatusColor = (status) => {
    switch (status) {
      case "online":
        return "default";
      case "warning":
        return "secondary";
      case "offline":
        return "destructive";
      default:
        return "outline";
    }
  };

  const getBatteryColor = (battery) => {
    if (battery > 50) return "text-primary";
    if (battery > 20) return "text-yellow-500";
    return "text-destructive";
  };

  const getDeviceTypeIcon = (type) => {
    switch (type) {
      case 'MOISTURE':
        return <Droplets className="h-4 w-4 text-blue-500" />;
      case 'TEMPERATURE':
        return <Thermometer className="h-4 w-4 text-orange-500" />;
      case 'PH':
        return <Activity className="h-4 w-4 text-green-500" />;
      case 'HUMIDITY':
        return <Droplets className="h-4 w-4 text-cyan-500" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getDeviceTypeName = (type) => {
    switch (type) {
      case 'MOISTURE':
        return 'Soil Moisture';
      case 'TEMPERATURE':
        return 'Temperature';
      case 'PH':
        return 'pH Level';
      case 'HUMIDITY':
        return 'Humidity';
      default:
        return type;
    }
  };

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">IoT Devices</h1>
          <p className="text-muted-foreground">
            Monitor and manage all IoT sensors across farms
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Wifi className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Devices</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Activity className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Online</p>
                  <p className="text-2xl font-bold">{stats.online}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-yellow-500/10">
                  <Battery className="h-6 w-6 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Low Battery</p>
                  <p className="text-2xl font-bold">{stats.lowBattery}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-destructive/10">
                  <WifiOff className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Offline</p>
                  <p className="text-2xl font-bold">{stats.offline}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Devices Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>All Devices</CardTitle>
              <div className="flex items-center gap-4">
                <div className="relative w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input 
                    placeholder="Search devices..." 
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm">
                  <Settings className="mr-2 h-4 w-4" />
                  Global Thresholds
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredDevices.length === 0 ? (
              <div className="text-center py-12">
                <WifiOff className="mx-auto h-12 w-12 text-muted-foreground" />
                <h3 className="mt-4 text-lg font-semibold">No devices found</h3>
                <p className="text-sm text-muted-foreground">
                  {searchTerm ? 'Try adjusting your search' : 'No IoT devices registered yet'}
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Device</TableHead>
                    <TableHead>Farm</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Battery</TableHead>
                    <TableHead>Last Reading</TableHead>
                    <TableHead>Last Sync</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDevices.map((device) => (
                    <TableRow key={device.id}>
                      <TableCell className="font-medium">{device.name}</TableCell>
                      <TableCell>{device.farm}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {getDeviceTypeIcon(device.type)}
                          {getDeviceTypeName(device.type)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={getStatusColor(device.status)}
                          className="capitalize"
                        >
                          {device.status === "online" ? (
                            <Wifi className="mr-1 h-3 w-3" />
                          ) : (
                            <WifiOff className="mr-1 h-3 w-3" />
                          )}
                          {device.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={getBatteryColor(device.battery)}>
                          {device.battery}%
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {device.lastReading}
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {device.lastSync}
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem>
                              <Activity className="mr-2 h-4 w-4" />
                              View History
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Settings className="mr-2 h-4 w-4" />
                              Configure
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Wifi className="mr-2 h-4 w-4" />
                              Ping Device
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminDashboardLayout>
  );
}
