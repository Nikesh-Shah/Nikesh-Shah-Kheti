import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Activity,
  ArrowLeft,
  Loader2,
  Thermometer,
  Droplet,
  Wind,
  Plus,
  X,
  MapPin,
  Grid3x3,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useGetFieldByIdQuery, useAssignDeviceToFieldMutation, useRemoveDeviceFromFieldMutation } from "@/store/api/fieldApi";
import { useGetAllDevicesQuery } from "@/store/api/deviceApi";
import { useGetLatestSensorReadingByFieldIdQuery } from "@/store/api/sensorReadingApi";
import { toast } from "sonner";

export default function FieldDetails() {
  const { field_id } = useParams();
  const navigate = useNavigate();
  
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  
  const { data: field, isLoading } = useGetFieldByIdQuery(field_id);
  const { data: devicesData } = useGetAllDevicesQuery();
  const { data: latestReading } = useGetLatestSensorReadingByFieldIdQuery(field_id, {
    skip: !field_id,
    pollingInterval: 30000, // Poll every 30 seconds
  });
  
  const [assignDevice, { isLoading: assigning }] = useAssignDeviceToFieldMutation();
  const [removeDevice, { isLoading: removing }] = useRemoveDeviceFromFieldMutation();

  const devices = devicesData || [];
  const currentAssignment = field?.device_assignments?.find((da) => !da.removed_at);
  const currentDevice = currentAssignment?.device;

  // Filter available devices (not currently assigned to any field)
  const availableDevices = devices.filter((device) => {
    const hasActiveAssignment = device.device_assignments?.some((da) => !da.removed_at);
    return !hasActiveAssignment;
  });

  const handleAssignDevice = async () => {
    if (!selectedDeviceId) {
      toast.error("Please select a device");
      return;
    }
    try {
      await assignDevice({
        field_id,
        device_id: selectedDeviceId,
      }).unwrap();
      toast.success("Device assigned successfully!");
      setShowAssignDialog(false);
      setSelectedDeviceId("");
    } catch (error) {
      toast.error(error.data?.error || "Failed to assign device");
    }
  };

  const handleRemoveDevice = async () => {
    if (!currentAssignment) return;
    try {
      await removeDevice({
        field_id,
        device_id: currentDevice.device_id,
      }).unwrap();
      toast.success("Device removed successfully!");
    } catch (error) {
      toast.error(error.data?.error || "Failed to remove device");
    }
  };

  if (isLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading field details...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  if (!field) {
    return (
      <FarmerDashboardLayout>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-muted-foreground mb-4">Field not found</p>
            <Button onClick={() => navigate("/farmer/fields")}>
              Go Back to Fields
            </Button>
          </CardContent>
        </Card>
      </FarmerDashboardLayout>
    );
  }

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate(`/farmer/farms/${field.farm_id}`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground">{field.name}</h1>
            <p className="text-muted-foreground flex items-center gap-1 mt-1">
              <MapPin className="h-4 w-4" />
              {field.farm?.name}
              {field.farm?.location && ` - ${field.farm.location}`}
            </p>
          </div>
        </div>

        {/* Field Info */}
        <Card>
          <CardHeader>
            <CardTitle>Field Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            {field.area && (
              <div>
                <p className="text-sm text-muted-foreground">Area</p>
                <p className="text-lg font-semibold">
                  {field.area} {field.unit}
                </p>
              </div>
            )}
            {field.soil_type && (
              <div>
                <p className="text-sm text-muted-foreground">Soil Type</p>
                <p className="text-lg font-semibold">{field.soil_type}</p>
              </div>
            )}
            {field.crop_type && (
              <div>
                <p className="text-sm text-muted-foreground">Current Crop</p>
                <Badge variant="secondary" className="text-sm">
                  {field.crop_type}
                </Badge>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Device Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>IoT Device</CardTitle>
                <CardDescription>
                  {currentDevice
                    ? "Device is actively monitoring this field"
                    : "No device assigned to this field"}
                </CardDescription>
              </div>
              {currentDevice ? (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleRemoveDevice}
                  disabled={removing}
                >
                  <X className="h-4 w-4 mr-2" />
                  {removing ? "Removing..." : "Remove Device"}
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => setShowAssignDialog(true)}
                  disabled={availableDevices.length === 0}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Assign Device
                </Button>
              )}
            </div>
          </CardHeader>
          {currentDevice && (
            <CardContent>
              <div className="flex items-center justify-between p-4 border rounded-lg bg-accent/50">
                <div>
                  <p className="font-semibold">{currentDevice.device_name}</p>
                  <p className="text-sm text-muted-foreground">
                    Serial: {currentDevice.serial_number}
                  </p>
                  {currentDevice.is_portable && (
                    <Badge variant="outline" className="mt-2">
                      Portable Device
                    </Badge>
                  )}
                </div>
                <Badge
                  variant={
                    currentDevice.status === "active" ? "default" : "secondary"
                  }
                >
                  <Activity className="h-3 w-3 mr-1" />
                  {currentDevice.status}
                </Badge>
              </div>
              {currentAssignment && (
                <p className="text-xs text-muted-foreground mt-2">
                  Assigned on{" "}
                  {new Date(currentAssignment.assigned_at).toLocaleDateString()}
                </p>
              )}
            </CardContent>
          )}
        </Card>

        {/* Latest Sensor Readings */}
        {currentDevice && (
          <Card>
            <CardHeader>
              <CardTitle>Latest Sensor Data</CardTitle>
              <CardDescription>
                Real-time environmental monitoring
              </CardDescription>
            </CardHeader>
            <CardContent>
              {latestReading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Thermometer className="h-5 w-5 text-orange-500" />
                      <span className="text-sm text-muted-foreground">Temp</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {latestReading.temperature?.toFixed(1)}°C
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Droplet className="h-5 w-5 text-blue-500" />
                      <span className="text-sm text-muted-foreground">Humidity</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {latestReading.humidity?.toFixed(1)}%
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Wind className="h-5 w-5 text-purple-500" />
                      <span className="text-sm text-muted-foreground">pH</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {latestReading.ph?.toFixed(2)}
                    </p>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <Activity className="h-5 w-5 text-green-500" />
                      <span className="text-sm text-muted-foreground">Moisture</span>
                    </div>
                    <p className="text-2xl font-bold">
                      {latestReading.soil_moisture?.toFixed(1)}%
                    </p>
                  </div>
                  {latestReading.nitrogen != null && (
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">N</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {latestReading.nitrogen?.toFixed(0)}
                      </p>
                    </div>
                  )}
                  {latestReading.phosphorus != null && (
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">P</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {latestReading.phosphorus?.toFixed(0)}
                      </p>
                    </div>
                  )}
                  {latestReading.potassium != null && (
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-muted-foreground">K</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {latestReading.potassium?.toFixed(0)}
                      </p>
                    </div>
                  )}
                  {latestReading.rainfall != null && (
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <Droplet className="h-5 w-5 text-blue-400" />
                        <span className="text-sm text-muted-foreground">Rain</span>
                      </div>
                      <p className="text-2xl font-bold">
                        {latestReading.rainfall?.toFixed(1)} mm
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Activity className="h-12 w-12 text-muted-foreground opacity-50 mx-auto mb-2" />
                  <p className="text-muted-foreground">
                    No sensor data available yet
                  </p>
                </div>
              )}
              {latestReading && (
                <p className="text-xs text-muted-foreground mt-4">
                  Last updated:{" "}
                  {new Date(latestReading.timestamp).toLocaleString()}
                </p>
              )}
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => navigate(`/farmer/farms/${field.farm_id}`)}
            >
              <MapPin className="h-4 w-4 mr-2" />
              View Farm
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/farmer/crops")}
            >
              View Crops
            </Button>
          </CardContent>
        </Card>

        {/* Assign Device Dialog */}
        <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Device to Field</DialogTitle>
              <DialogDescription>
                Select an available IoT device to monitor this field
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="device">Select Device</Label>
                <Select
                  value={selectedDeviceId}
                  onValueChange={setSelectedDeviceId}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a device" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableDevices.map((device) => (
                      <SelectItem
                        key={device.device_id}
                        value={device.device_id}
                      >
                        {device.device_name} - {device.serial_number}
                        {device.is_portable && " (Portable)"}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {availableDevices.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No available devices. All devices are currently assigned.
                  </p>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowAssignDialog(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssignDevice}
                disabled={assigning || !selectedDeviceId}
              >
                {assigning ? "Assigning..." : "Assign Device"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </FarmerDashboardLayout>
  );
}
