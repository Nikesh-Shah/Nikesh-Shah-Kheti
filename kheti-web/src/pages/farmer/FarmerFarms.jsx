import { useState, useMemo, useEffect } from "react";
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Button } from "@/components/ui/button";
import { useLocation, useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Plus, Loader2 } from "lucide-react";
import { FarmCard } from "@/components/Farmer/farms/FarmCard";
import { FarmForm } from "@/components/Farmer/farms/FarmForm";
import { useSelector } from "react-redux";
import { toast } from "sonner";
import {
  useGetFarmsByFarmerIdQuery,
  useCreateFarmMutation,
  useUpdateFarmMutation,
  useDeleteFarmMutation,
} from "@/store/api/farmApi";
import { 
  useGetDevicesByFarmerIdQuery,
  useUpdateDeviceMutation 
} from "@/store/api/deviceApi";

export default function FarmerFarms() {
  const { user } = useSelector((state) => state.auth);
  
  // Fetch farms and devices
  const { data: farmsData, isLoading, refetch: refetchFarms } = useGetFarmsByFarmerIdQuery(
    user?.farmer?.farmer_id,
    {
      skip: !user?.farmer?.farmer_id,
      refetchOnMountOrArgChange: true,
    }
  );
  
  const { data: devicesData, isLoading: devicesLoading } = useGetDevicesByFarmerIdQuery(
    user?.farmer?.farmer_id,
    { skip: !user?.farmer?.farmer_id }
  );
  
  // Mutations
  const [createFarm, { isLoading: creating }] = useCreateFarmMutation();
  const [updateFarm, { isLoading: updating }] = useUpdateFarmMutation();
  const [deleteFarm, { isLoading: deleting }] = useDeleteFarmMutation();
  const [updateDevice, { isLoading: updatingDevice }] = useUpdateDeviceMutation();

  const location = useLocation();
  const navigate = useNavigate();
  const farms = useMemo(() => farmsData || [], [farmsData]);
  const devices = useMemo(() => devicesData || [], [devicesData]);

  // Farm dialogs
  const [isFarmFormOpen, setIsFarmFormOpen] = useState(false);
  const [isEditingFarm, setIsEditingFarm] = useState(false);
  const [currentFarm, setCurrentFarm] = useState({});
  const [deleteFarmConfirm, setDeleteFarmConfirm] = useState(null);

  // Handle return from recommendations with applied crop
  useEffect(() => {
    if (location.state?.returnToFarm && location.state?.farmData) {
      setCurrentFarm(location.state.farmData);
      setIsEditingFarm(false);
      setIsFarmFormOpen(true);
      // Clear state so dialog doesn't re-open on refresh/navigation.
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  // Ensure latest farms are fetched when landing here from Apply to Farm action.
  useEffect(() => {
    if (location.state?.refreshFarms) {
      refetchFarms();
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate, refetchFarms]);

  // Farm handlers
  const handleAddFarm = async () => {
    if (!currentFarm.name || !currentFarm.location) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await createFarm({
        farmer_id: user.farmer.farmer_id,
        name: currentFarm.name,
        location: currentFarm.location,
        area: parseFloat(currentFarm.area) || 0,
        area_unit: currentFarm.area_unit || "acres",
        soil_type: currentFarm.soil_type || null,
        current_crop: currentFarm.current_crop || null,
      }).unwrap();

      toast.success("Farm created successfully!");
      setCurrentFarm({});
      setIsFarmFormOpen(false);
    } catch (error) {
      console.error("Failed to create farm:", error);
      toast.error(error.data?.error || "Failed to create farm");
    }
  };

  const handleEditFarm = async () => {
    if (!currentFarm.farm_id) return;

    try {
      await updateFarm({
        id: currentFarm.farm_id,
        data: {
          name: currentFarm.name,
          location: currentFarm.location,
          area: parseFloat(currentFarm.area) || 0,
          area_unit: currentFarm.area_unit || "acres",
          soil_type: currentFarm.soil_type,
          current_crop: currentFarm.current_crop,
        },
      }).unwrap();

      toast.success("Farm updated successfully!");
      setCurrentFarm({});
      setIsEditingFarm(false);
      setIsFarmFormOpen(false);
    } catch (error) {
      console.error("Failed to update farm:", error);
      toast.error(error.data?.error || "Failed to update farm");
    }
  };

  const handleDeleteFarm = async () => {
    if (!deleteFarmConfirm) return;

    try {
      await deleteFarm(deleteFarmConfirm.farm_id).unwrap();
      toast.success("Farm deleted successfully!");
      setDeleteFarmConfirm(null);
    } catch (error) {
      console.error("Failed to delete farm:", error);
      toast.error(error.data?.error || "Failed to delete farm");
    }
  };

  // Handle device assignment to farm
  const handleAssignDevice = async (deviceId, farmId) => {
    try {
      const device = devices.find(d => d.device_id === deviceId);
      if (!device) {
        toast.error("Device not found");
        return;
      }

      // Check if device is already assigned to another farm
      if (device.assigned_farm_id && device.assigned_farm_id !== farmId) {
        const previousFarm = farms.find(f => f.farm_id === device.assigned_farm_id);
        toast.info(`Moving device from ${previousFarm?.name || 'previous farm'}...`);
      }

      await updateDevice({
        id: deviceId,
        assigned_farm_id: farmId,
      }).unwrap();

      toast.success(`${device.device_name} assigned to farm successfully!`);
    } catch (error) {
      console.error("Failed to assign device:", error);
      toast.error(error?.data?.error || "Failed to assign device");
    }
  };

  const openAddFarmDialog = () => {
    setCurrentFarm({});
    setIsEditingFarm(false);
    setIsFarmFormOpen(true);
  };

  const openEditFarmDialog = (farm) => {
    setCurrentFarm({ ...farm });
    setIsEditingFarm(true);
    setIsFarmFormOpen(true);
  };

  if (isLoading || devicesLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading farms...</p>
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
            <h1 className="text-3xl font-bold text-foreground">My Farms</h1>
            <p className="text-muted-foreground">
              Manage your farms and assign devices to track your agricultural operations
            </p>
          </div>
          <Button onClick={openAddFarmDialog} disabled={creating}>
            <Plus className="mr-2 h-4 w-4" />
            Add Farm
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {farms.map((farm) => (
            <FarmCard
              key={farm.farm_id}
              farm={farm}
              onEdit={openEditFarmDialog}
              onDelete={setDeleteFarmConfirm}
              availableDevices={devices}
              onAssignDevice={handleAssignDevice}
              isAssigning={updatingDevice}
            />
          ))}
        </div>

        {farms.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              No farms added yet. Start by adding your first farm.
            </p>
            <Button onClick={openAddFarmDialog}>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Farm
            </Button>
          </div>
        )}

        {/* Farm Form Dialog */}
        <FarmForm
          open={isFarmFormOpen}
          onOpenChange={(open) => {
            setIsFarmFormOpen(open);
            if (!open) {
              setCurrentFarm({});
              setIsEditingFarm(false);
            }
          }}
          farm={currentFarm}
          onFarmChange={setCurrentFarm}
          onSave={isEditingFarm ? handleEditFarm : handleAddFarm}
          isEdit={isEditingFarm}
          isSaving={creating || updating}
        />

        {/* Delete Farm Confirmation */}
        <AlertDialog
          open={!!deleteFarmConfirm}
          onOpenChange={(open) => !open && setDeleteFarmConfirm(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Farm</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete "{deleteFarmConfirm?.name}"?
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteFarm}
                disabled={deleting}
                className="bg-destructive text-white hover:bg-destructive/90"
              >
                {deleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </FarmerDashboardLayout>
  );
}
