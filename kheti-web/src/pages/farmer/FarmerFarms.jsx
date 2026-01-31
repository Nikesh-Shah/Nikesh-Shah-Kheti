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
  DialogTrigger,
} from "@/components/ui/dialog";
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { MapPin, Plus, Edit, Trash2, Eye, Loader2, Grid3x3 } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useGetFarmsByFarmerIdQuery, useCreateFarmMutation, useUpdateFarmMutation, useDeleteFarmMutation } from "@/store/api/farmApi";
import { toast } from "sonner";

export default function FarmerFarms() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState(null);
  
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    area: "",
    unit: "ropani",
  });

  const { data: farmsData, isLoading: farmsLoading } = useGetFarmsByFarmerIdQuery(user?.farmer?.farmer_id, {
    skip: !user?.farmer?.farmer_id,
  });
  
  const [createFarm, { isLoading: creating }] = useCreateFarmMutation();
  const [updateFarm, { isLoading: updating }] = useUpdateFarmMutation();
  const [deleteFarm, { isLoading: deleting }] = useDeleteFarmMutation();

  const farms = farmsData || [];

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddFarm = async (e) => {
    e.preventDefault();
    try {
      await createFarm({
        farmer_id: user.farmer.farmer_id,
        ...formData,
        area: parseFloat(formData.area) || null,
      }).unwrap();
      toast.success("Farm created successfully!");
      setShowAddDialog(false);
      setFormData({ name: "", location: "", area: "", unit: "ropani" });
    } catch (error) {
      toast.error(error.data?.error || "Failed to create farm");
    }
  };

  const handleEditClick = (farm) => {
    setSelectedFarm(farm);
    setFormData({
      name: farm.name,
      location: farm.location || "",
      area: farm.area?.toString() || "",
      unit: farm.unit || "ropani",
    });
    setShowEditDialog(true);
  };

  const handleUpdateFarm = async (e) => {
    e.preventDefault();
    try {
      await updateFarm({
        id: selectedFarm.farm_id,
        ...formData,
        area: parseFloat(formData.area) || null,
      }).unwrap();
      toast.success("Farm updated successfully!");
      setShowEditDialog(false);
      setSelectedFarm(null);
    } catch (error) {
      toast.error(error.data?.error || "Failed to update farm");
    }
  };

  const handleDeleteClick = (farm) => {
    setSelectedFarm(farm);
    setShowDeleteDialog(true);
  };

  const handleDeleteFarm = async () => {
    try {
      await deleteFarm(selectedFarm.farm_id).unwrap();
      toast.success("Farm deleted successfully!");
      setShowDeleteDialog(false);
      setSelectedFarm(null);
    } catch (error) {
      toast.error(error.data?.error || "Failed to delete farm");
    }
  };

  if (farmsLoading) {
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
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Farms</h1>
            <p className="text-muted-foreground mt-1">
              Manage your farms and their fields
            </p>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Farm
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleAddFarm}>
                <DialogHeader>
                  <DialogTitle>Add New Farm</DialogTitle>
                  <DialogDescription>
                    Create a new farm to organize your fields
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Farm Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="e.g., East Farm"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      name="location"
                      placeholder="e.g., Dhading, Ward 5"
                      value={formData.location}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="area">Area</Label>
                      <Input
                        id="area"
                        name="area"
                        type="number"
                        step="0.01"
                        placeholder="2"
                        value={formData.area}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit">Unit</Label>
                      <Select
                        value={formData.unit}
                        onValueChange={(value) =>
                          setFormData({ ...formData, unit: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="ropani">Ropani</SelectItem>
                          <SelectItem value="bigha">Bigha</SelectItem>
                          <SelectItem value="hectare">Hectare</SelectItem>
                          <SelectItem value="acre">Acre</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowAddDialog(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={creating}>
                    {creating ? "Creating..." : "Create Farm"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Farms Grid */}
        {farms.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {farms.map((farm) => (
              <Card key={farm.farm_id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-5 w-5 text-primary" />
                      <CardTitle className="text-xl">{farm.name}</CardTitle>
                    </div>
                  </div>
                  {farm.location && (
                    <CardDescription className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {farm.location}
                    </CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  {farm.area && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Area: </span>
                      <span className="font-semibold">
                        {farm.area} {farm.unit}
                      </span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Grid3x3 className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{farm.fields?.length || 0}</span>
                      <span className="text-muted-foreground">fields</span>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      className="flex-1"
                      onClick={() => navigate(`/farmer/farms/${farm.farm_id}`)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View Details
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEditClick(farm)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteClick(farm)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <MapPin className="h-16 w-16 text-muted-foreground opacity-50 mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Farms Yet</h3>
              <p className="text-muted-foreground text-center mb-6">
                Create your first farm to start organizing your fields and crops
              </p>
              <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Farm
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Edit Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent>
            <form onSubmit={handleUpdateFarm}>
              <DialogHeader>
                <DialogTitle>Edit Farm</DialogTitle>
                <DialogDescription>
                  Update farm information
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Farm Name *</Label>
                  <Input
                    id="edit-name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-location">Location</Label>
                  <Input
                    id="edit-location"
                    name="location"
                    value={formData.location}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-area">Area</Label>
                    <Input
                      id="edit-area"
                      name="area"
                      type="number"
                      step="0.01"
                      value={formData.area}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-unit">Unit</Label>
                    <Select
                      value={formData.unit}
                      onValueChange={(value) =>
                        setFormData({ ...formData, unit: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ropani">Ropani</SelectItem>
                        <SelectItem value="bigha">Bigha</SelectItem>
                        <SelectItem value="hectare">Hectare</SelectItem>
                        <SelectItem value="acre">Acre</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowEditDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={updating}>
                  {updating ? "Updating..." : "Update Farm"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete the farm "{selectedFarm?.name}" and all its fields and crops.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowDeleteDialog(false)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteFarm}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Farm"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </FarmerDashboardLayout>
  );
}
