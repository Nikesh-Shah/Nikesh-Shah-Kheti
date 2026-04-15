import { useState, useMemo, useEffect } from "react";
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Cpu,
  Plus,
  Trash2,
  Edit,
  Wifi,
  WifiOff,
  MapPin,
  CheckCircle,
  AlertTriangle,
  Search,
  X,
  Loader2,
} from "lucide-react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import {
  useGetDevicesByFarmerIdQuery,
  useCreateDeviceMutation,
  useUpdateDeviceMutation,
  useDeleteDeviceMutation,
} from "@/store/api/deviceApi";
import { useGetFarmsByFarmerIdQuery } from "@/store/api/farmApi";

export default function FarmerDevices() {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();

  // Fetch data
  const { data: devicesData, isLoading: devicesLoading } = useGetDevicesByFarmerIdQuery(
    user?.farmer?.farmer_id,
    { skip: !user?.farmer?.farmer_id }
  );
  const { data: farmsData } = useGetFarmsByFarmerIdQuery(
    user?.farmer?.farmer_id,
    { skip: !user?.farmer?.farmer_id }
  );

  // Mutations
  const [createDevice, { isLoading: creating }] = useCreateDeviceMutation();
  const [updateDevice, { isLoading: updating }] = useUpdateDeviceMutation();
  const [deleteDevice, { isLoading: deleting }] = useDeleteDeviceMutation();

  const devices = useMemo(() => devicesData || [], [devicesData]);
  const farms = useMemo(() => farmsData || [], [farmsData]);

  const [searchQuery, setSearchQuery] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(() =>
    Boolean(location.state?.openAddDialog)
  );
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [newDevice, setNewDevice] = useState({
    name: "",
    serialNumber: "",
  });

  // Check if we should auto-open the add dialog
  useEffect(() => {
    if (location.state?.openAddDialog) {
      // Clear the state to prevent reopening on re-render
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const filteredDevices = devices.filter(
    (device) =>
      device.device_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      device.unique_hardware_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (device.assigned_farm?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false)
  );

  const handleAddDevice = async () => {
    if (!newDevice.name || !newDevice.serialNumber) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await createDevice({
        farmer_id: user.farmer.farmer_id,
        device_name: newDevice.name,
        device_type: newDevice.type,
        unique_hardware_id: newDevice.serialNumber,
        status: "OFFLINE",
      }).unwrap();

      toast.success("Device added successfully!");
      setNewDevice({ name: "", type: "", serialNumber: "" });
      setIsAddDialogOpen(false);
    } catch (error) {
      console.error("Failed to create device:", error);
      toast.error(error.data?.error || "Failed to create device");
    }
  };

  const handleAddAnother = async () => {
    if (!newDevice.name || !newDevice.serialNumber) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await createDevice({
        farmer_id: user.farmer.farmer_id,
        device_name: newDevice.name,
        device_type: newDevice.type,
        unique_hardware_id: newDevice.serialNumber,
        status: "OFFLINE",
      }).unwrap();

      toast.success("Device added successfully!");
      setNewDevice({ name: "", type: "", serialNumber: "" });
    } catch (error) {
      console.error("Failed to create device:", error);
      toast.error(error.data?.error || "Failed to create device");
    }
  };

  const handleDeleteDevice = async () => {
    if (!selectedDevice) return;

    try {
      await deleteDevice(selectedDevice.device_id).unwrap();
      toast.success("Device deleted successfully!");
      setSelectedDevice(null);
      setIsDeleteDialogOpen(false);
    } catch (error) {
      console.error("Failed to delete device:", error);
      toast.error(error.data?.error || "Failed to delete device");
    }
  };

  const handleAssignDevice = async () => {
    if (!selectedDevice || !selectedFarmId) return;

    try {
      await updateDevice({
        id: selectedDevice.device_id,
        assigned_farm_id: Number(selectedFarmId),
      }).unwrap();

      toast.success("Device assigned successfully!");
      setSelectedDevice(null);
      setSelectedFarmId("");
      setIsAssignDialogOpen(false);
    } catch (error) {
      console.error("Failed to assign device:", error);
      toast.error(error.data?.error || "Failed to assign device");
    }
  };

  const handleUnassignDevice = async (device) => {
    try {
      await updateDevice({
        id: device.device_id,
        assigned_farm_id: null,
      }).unwrap();

      toast.success("Device unassigned successfully!");
    } catch (error) {
      console.error("Failed to unassign device:", error);
      toast.error(error.data?.error || "Failed to unassign device");
    }
  };

  const handleConnectDeviceInternet = () => {
    window.open("http://192.168.4.1/", "_blank", "noopener,noreferrer");
  };

  const openAssignDialog = (device) => {
    setSelectedDevice(device);
    setSelectedFarmId(device.assigned_farm_id?.toString() || "");
    setIsAssignDialogOpen(true);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "ONLINE":
        return (
          <Badge variant="default" className="bg-primary">
            <CheckCircle className="mr-1 h-3 w-3" />
            Online
          </Badge>
        );
      case "OFFLINE":
        return (
          <Badge variant="secondary">
            <WifiOff className="mr-1 h-3 w-3" />
            Offline
          </Badge>
        );
      case "WARNING":
        return (
          <Badge variant="destructive">
            <AlertTriangle className="mr-1 h-3 w-3" />
            Warning
          </Badge>
        );
      default:
        return <Badge>Unknown</Badge>;
    }
  };

  const formatLastSeen = (date) => {
    const now = new Date();
    const lastSeen = new Date(date);
    const diffInMinutes = Math.floor((now - lastSeen) / 1000 / 60);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const onlineCount = devices.filter((d) => d.status === "ONLINE").length;
  const offlineCount = devices.filter((d) => d.status === "OFFLINE").length;
  const warningCount = devices.filter((d) => d.status === "WARNING").length;

  if (devicesLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading devices...</p>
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
            <h1 className="text-3xl font-bold text-foreground">My Devices</h1>
            <p className="text-muted-foreground">
              Manage your IoT devices and assign them to farms
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleConnectDeviceInternet}>
              <Wifi className="mr-2 h-4 w-4" />
              Connect Device to Internet
            </Button>
            <Button onClick={() => setIsAddDialogOpen(true)} disabled={creating}>
              <Plus className="mr-2 h-4 w-4" />
              Add Device
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Cpu className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Devices</p>
                  <p className="text-2xl font-bold">{devices.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Wifi className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Online</p>
                  <p className="text-2xl font-bold">{onlineCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-muted">
                  <WifiOff className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Offline</p>
                  <p className="text-2xl font-bold">{offlineCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-destructive/10">
                  <AlertTriangle className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Warnings</p>
                  <p className="text-2xl font-bold">{warningCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Devices Table */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Registered Devices</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search devices..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Device</TableHead>
                  <TableHead>Serial Number</TableHead>
                  <TableHead>Assigned Farm</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Seen</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredDevices.map((device) => (
                  <TableRow key={device.device_id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <Cpu className="h-4 w-4 text-primary" />
                        </div>
                        <span className="font-medium">{device.device_name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {device.unique_hardware_id}
                    </TableCell>
                    <TableCell>
                      {device.assigned_farm ? (
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-muted-foreground" />
                          <span>{device.assigned_farm.name}</span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-5 w-5 ml-1"
                            onClick={() => handleUnassignDevice(device)}
                            disabled={updating}
                          >
                            <X className="h-3 w-3 text-muted-foreground" />
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openAssignDialog(device)}
                          disabled={farms.length === 0}
                        >
                          Assign to Farm
                        </Button>
                      )}
                    </TableCell>
                    <TableCell>{getStatusBadge(device.status)}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatLastSeen(device.last_seen)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openAssignDialog(device)}
                          disabled={farms.length === 0}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => {
                            setSelectedDevice(device);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredDevices.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      <div className="text-muted-foreground">
                        No devices found. Add your first device to get started.
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Add Device Dialog */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Device</DialogTitle>
              <DialogDescription>
                Register a new IoT device. You can assign it to a farm after adding.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="device-name">Device Name</Label>
                <Input
                  id="device-name"
                  placeholder="e.g., ESP32 Multi-Sensor Hub"
                  value={newDevice.name}
                  onChange={(e) =>
                    setNewDevice({ ...newDevice, name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="serial-number">Serial Number</Label>
                <Input
                  id="serial-number"
                  placeholder="e.g., ESP32-SM-005"
                  value={newDevice.serialNumber}
                  onChange={(e) =>
                    setNewDevice({ ...newDevice, serialNumber: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button
                variant="outline"
                onClick={handleAddAnother}
                disabled={creating}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Another
              </Button>
              <Button onClick={handleAddDevice} disabled={creating}>
                {creating ? "Adding..." : "Add Device"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Remove Device</DialogTitle>
              <DialogDescription>
                Are you sure you want to remove "{selectedDevice?.device_name}"? This
                action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteDevice}
                disabled={deleting}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {deleting ? "Removing..." : "Remove Device"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Assign to Farm Dialog */}
        <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Assign Device to Farm</DialogTitle>
              <DialogDescription>
                Select a farm to assign "{selectedDevice?.device_name}" to.
                {selectedDevice?.assigned_farm && (
                  <span className="block mt-1 text-foreground">
                    Currently assigned to:{" "}
                    <strong>{selectedDevice.assigned_farm.name}</strong>
                  </span>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Label htmlFor="farm-select">Select Farm</Label>
              <Select value={selectedFarmId} onValueChange={setSelectedFarmId}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Choose a farm" />
                </SelectTrigger>
                <SelectContent>
                  {farms.map((farm) => (
                    <SelectItem key={farm.farm_id} value={farm.farm_id.toString()}>
                      {farm.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsAssignDialogOpen(false)}
                disabled={updating}
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssignDevice}
                disabled={!selectedFarmId || updating}
              >
                {updating ? "Assigning..." : "Assign Device"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </FarmerDashboardLayout>
  );
}
