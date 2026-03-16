import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MapPin,
  Cpu,
  MoreVertical,
  Edit,
  Trash2,
  Wifi,
  WifiOff,
  AlertTriangle,
  Plus,
  Sprout,
  Ruler,
  Leaf,
  Sparkles,
} from "lucide-react";
import { useGetDevicesByFarmerIdQuery } from "@/store/api/deviceApi";
import { useSelector } from "react-redux";
import { FarmAIChat } from "./FarmAIChat";

export function FarmCard({ farm, onEdit, onDelete, availableDevices = [], onAssignDevice, isAssigning }) {
  const { user } = useSelector((state) => state.auth);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleAskAI = () => {
    setIsChatOpen(true);
  };
  const { data: devicesData } = useGetDevicesByFarmerIdQuery(
    user?.farmer?.farmer_id,
    { skip: !user?.farmer?.farmer_id }
  );

  // Filter devices assigned to this farm
  const farmDevices = (devicesData || []).filter(
    (device) => device.assigned_farm_id === farm.farm_id
  );

  // Get unassigned devices for dropdown
  const unassignedDevices = availableDevices.filter(
    device => !device.assigned_farm_id || device.assigned_farm_id === farm.farm_id
  );

  const getStatusIcon = (status) => {
    switch (status) {
      case "ONLINE":
        return <Wifi className="h-3 w-3 text-primary" />;
      case "OFFLINE":
        return <WifiOff className="h-3 w-3 text-muted-foreground" />;
      case "WARNING":
        return <AlertTriangle className="h-3 w-3 text-destructive" />;
      default:
        return <WifiOff className="h-3 w-3 text-muted-foreground" />;
    }
  };

  return (
    <>
      <Card className="relative">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Leaf className="h-5 w-5 text-primary" />
              {farm.name}
            </CardTitle>
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {farm.location}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={farm.current_crop ? "default" : "secondary"}>
              {farm.current_crop || "No Crop"}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(farm)}>
                  <Edit className="mr-2 h-4 w-4" />
                  Edit Farm
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => onDelete(farm)}
                  className="text-destructive focus:text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Farm
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Farm Details */}
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-muted-foreground" />
            <span>
              {farm.area} {farm.area_unit || "acres"}
            </span>
          </div>
          {farm.soil_type && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground">Soil:</span>
              <span>{farm.soil_type}</span>
            </div>
          )}
          {farm.current_crop && (
            <div className="flex items-center gap-2 col-span-2">
              <Sprout className="h-4 w-4 text-primary" />
              <span className="font-medium">{farm.current_crop}</span>
            </div>
          )}
        </div>

        {/* Devices Section */}
        <div className="border-t pt-4">
          <div className="flex items-center gap-2 mb-3">
            <Cpu className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">
              Devices ({farmDevices.length})
            </span>
          </div>

          {/* Device Selector Dropdown */}
          <div className="mb-3">
            <Select
              onValueChange={(deviceId) => onAssignDevice(parseInt(deviceId), farm.farm_id)}
              disabled={isAssigning || availableDevices.length === 0}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder={
                  availableDevices.length === 0 
                    ? "No devices available" 
                    : "Assign a device to this farm"
                } />
              </SelectTrigger>
              <SelectContent>
                {availableDevices.map((device) => (
                  <SelectItem 
                    key={device.device_id} 
                    value={device.device_id.toString()}
                  >
                    {device.device_name}
                    {device.assigned_farm_id && device.assigned_farm_id !== farm.farm_id && 
                      " (Currently assigned to another farm)"
                    }
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {farmDevices.length === 0 ? (
            <div className="text-center py-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">
                No devices assigned yet
              </p>
              <p className="text-xs text-muted-foreground">
                Use the dropdown above to assign a device
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {farmDevices.slice(0, 3).map((device) => (
                <div
                  key={device.device_id}
                  className="flex items-center justify-between p-2 bg-muted/50 rounded-lg"
                >
                  <div className="flex items-center gap-2">
                    <Cpu className="h-3 w-3 text-muted-foreground" />
                    <span className="text-sm">{device.device_name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getStatusIcon(device.status)}
                    <span className="text-xs text-muted-foreground capitalize">
                      {device.status?.toLowerCase()}
                    </span>
                  </div>
                </div>
              ))}
              {farmDevices.length > 3 && (
                <p className="text-xs text-muted-foreground text-center">
                  +{farmDevices.length - 3} more devices
                </p>
              )}
              <Button variant="ghost" size="sm" className="w-full" asChild>
                <Link to="/farmer/devices">Manage Devices</Link>
              </Button>
            </div>
          )}
        </div>

        {/* Ask AI Button */}
        <div className="border-t pt-4">
          <Button
            variant="outline"
            size="sm"
            className="w-full gap-2 border-primary/30 text-primary hover:bg-primary hover:text-white hover:border-primary"
            onClick={handleAskAI}
          >
            <Sparkles className="h-4 w-4" />
            Ask AI
          </Button>
        </div>
      </CardContent>
    </Card>

    <FarmAIChat
      open={isChatOpen}
      onOpenChange={setIsChatOpen}
      farm={farm}
    />
    </>
  );
}
