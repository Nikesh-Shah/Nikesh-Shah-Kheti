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
import { Textarea } from "@/components/ui/textarea";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sprout, Plus, Edit, Trash2, Eye, Loader2, MapPin, Calendar } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { useGetFarmsByFarmerIdQuery } from "@/store/api/farmApi";
import {
  useGetCropsByFarmerIdQuery,
  useCreateCropMutation,
  useUpdateCropMutation,
  useDeleteCropMutation,
} from "@/store/api/cropApi";
import { toast } from "sonner";

const cropStatusConfig = {
  PLANNED: { label: "Planned", color: "bg-slate-100 text-slate-800" },
  PLANTED: { label: "Planted", color: "bg-blue-100 text-blue-800" },
  GROWING: { label: "Growing", color: "bg-green-100 text-green-800" },
  HARVESTING: { label: "Harvesting", color: "bg-yellow-100 text-yellow-800" },
  HARVESTED: { label: "Harvested", color: "bg-orange-100 text-orange-800" },
  SOLD: { label: "Sold", color: "bg-purple-100 text-purple-800" },
};

export default function FarmerCrops() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [activeTab, setActiveTab] = useState("all");
  
  const [formData, setFormData] = useState({
    field_id: "",
    crop_name: "",
    crop_variety: "",
    planting_date: "",
    expected_harvest_date: "",
    status: "PLANNED",
    notes: "",
  });

  const { data: farmsData } = useGetFarmsByFarmerIdQuery(user?.farmer?.farmer_id, {
    skip: !user?.farmer?.farmer_id,
  });
  
  const { data: cropsData, isLoading: cropsLoading } = useGetCropsByFarmerIdQuery(
    user?.farmer?.farmer_id,
    { skip: !user?.farmer?.farmer_id }
  );
  
  const [createCrop, { isLoading: creating }] = useCreateCropMutation();
  const [updateCrop, { isLoading: updating }] = useUpdateCropMutation();
  const [deleteCrop, { isLoading: deleting }] = useDeleteCropMutation();

  const farms = farmsData || [];
  const crops = cropsData || [];

  // Get all fields from all farms
  const allFields = farms.flatMap((farm) => 
    (farm.fields || []).map((field) => ({
      ...field,
      farmName: farm.name,
    }))
  );

  // Filter crops by status
  const filteredCrops = activeTab === "all" 
    ? crops 
    : crops.filter((crop) => crop.status === activeTab.toUpperCase());

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddCrop = async (e) => {
    e.preventDefault();
    try {
      await createCrop({
        ...formData,
        planting_date: formData.planting_date || null,
        expected_harvest_date: formData.expected_harvest_date || null,
      }).unwrap();
      toast.success("Crop created successfully!");
      setShowAddDialog(false);
      setFormData({
        field_id: "",
        crop_name: "",
        crop_variety: "",
        planting_date: "",
        expected_harvest_date: "",
        status: "PLANNED",
        notes: "",
      });
    } catch (error) {
      toast.error(error.data?.error || "Failed to create crop");
    }
  };

  const handleEditClick = (crop) => {
    setSelectedCrop(crop);
    setFormData({
      field_id: crop.field_id,
      crop_name: crop.crop_name,
      crop_variety: crop.crop_variety || "",
      planting_date: crop.planting_date?.split("T")[0] || "",
      expected_harvest_date: crop.expected_harvest_date?.split("T")[0] || "",
      status: crop.status,
      notes: crop.notes || "",
    });
    setShowEditDialog(true);
  };

  const handleUpdateCrop = async (e) => {
    e.preventDefault();
    try {
      await updateCrop({
        id: selectedCrop.crop_id,
        ...formData,
        planting_date: formData.planting_date || null,
        expected_harvest_date: formData.expected_harvest_date || null,
      }).unwrap();
      toast.success("Crop updated successfully!");
      setShowEditDialog(false);
      setSelectedCrop(null);
    } catch (error) {
      toast.error(error.data?.error || "Failed to update crop");
    }
  };

  const handleDeleteClick = (crop) => {
    setSelectedCrop(crop);
    setShowDeleteDialog(true);
  };

  const handleDeleteCrop = async () => {
    try {
      await deleteCrop(selectedCrop.crop_id).unwrap();
      toast.success("Crop deleted successfully!");
      setShowDeleteDialog(false);
      setSelectedCrop(null);
    } catch (error) {
      toast.error(error.data?.error || "Failed to delete crop");
    }
  };

  if (cropsLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading crops...</p>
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
            <h1 className="text-3xl font-bold text-foreground">My Crops</h1>
            <p className="text-muted-foreground mt-1">
              Track crop lifecycle from planning to harvest
            </p>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Crop
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <form onSubmit={handleAddCrop}>
                <DialogHeader>
                  <DialogTitle>Add New Crop</DialogTitle>
                  <DialogDescription>
                    Start tracking a new crop lifecycle
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="field_id">Field *</Label>
                    <Select
                      value={formData.field_id}
                      onValueChange={(value) =>
                        setFormData({ ...formData, field_id: value })
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a field" />
                      </SelectTrigger>
                      <SelectContent>
                        {allFields.map((field) => (
                          <SelectItem key={field.field_id} value={field.field_id}>
                            {field.name} ({field.farmName})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="crop_name">Crop Name *</Label>
                      <Input
                        id="crop_name"
                        name="crop_name"
                        placeholder="e.g., Rice"
                        value={formData.crop_name}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="crop_variety">Variety</Label>
                      <Input
                        id="crop_variety"
                        name="crop_variety"
                        placeholder="e.g., Basmati"
                        value={formData.crop_variety}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="planting_date">Planting Date</Label>
                      <Input
                        id="planting_date"
                        name="planting_date"
                        type="date"
                        value={formData.planting_date}
                        onChange={handleInputChange}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expected_harvest_date">Expected Harvest</Label>
                      <Input
                        id="expected_harvest_date"
                        name="expected_harvest_date"
                        type="date"
                        value={formData.expected_harvest_date}
                        onChange={handleInputChange}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="status">Status *</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) =>
                        setFormData({ ...formData, status: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(cropStatusConfig).map(([key, config]) => (
                          <SelectItem key={key} value={key}>
                            {config.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                      id="notes"
                      name="notes"
                      placeholder="Any additional notes..."
                      value={formData.notes}
                      onChange={handleInputChange}
                      rows={3}
                    />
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
                    {creating ? "Creating..." : "Create Crop"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Status Filter Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All ({crops.length})</TabsTrigger>
            <TabsTrigger value="planned">
              Planned ({crops.filter((c) => c.status === "PLANNED").length})
            </TabsTrigger>
            <TabsTrigger value="growing">
              Growing ({crops.filter((c) => c.status === "GROWING").length})
            </TabsTrigger>
            <TabsTrigger value="harvesting">
              Harvesting ({crops.filter((c) => c.status === "HARVESTING").length})
            </TabsTrigger>
            <TabsTrigger value="harvested">
              Harvested ({crops.filter((c) => c.status === "HARVESTED").length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredCrops.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredCrops.map((crop) => {
                  const statusConfig = cropStatusConfig[crop.status] || cropStatusConfig.PLANNED;
                  
                  return (
                    <Card key={crop.crop_id} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-2">
                            <Sprout className="h-5 w-5 text-primary" />
                            <CardTitle className="text-xl">{crop.crop_name}</CardTitle>
                          </div>
                          <Badge className={statusConfig.color}>
                            {statusConfig.label}
                          </Badge>
                        </div>
                        {crop.crop_variety && (
                          <CardDescription>{crop.crop_variety}</CardDescription>
                        )}
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="text-sm space-y-2">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            <span>{crop.field?.name}</span>
                          </div>
                          {crop.planting_date && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>
                                Planted: {new Date(crop.planting_date).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                          {crop.expected_harvest_date && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="h-4 w-4" />
                              <span>
                                Harvest: {new Date(crop.expected_harvest_date).toLocaleDateString()}
                              </span>
                            </div>
                          )}
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            className="flex-1"
                            onClick={() => navigate(`/farmer/crops/${crop.crop_id}`)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditClick(crop)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteClick(crop)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Sprout className="h-16 w-16 text-muted-foreground opacity-50 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Crops Found</h3>
                  <p className="text-muted-foreground text-center mb-6">
                    {activeTab === "all" 
                      ? "Start tracking your crops by adding your first crop"
                      : `No crops in ${activeTab} status`}
                  </p>
                  {activeTab === "all" && (
                    <Button onClick={() => setShowAddDialog(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Crop
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Edit Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent className="max-w-2xl">
            <form onSubmit={handleUpdateCrop}>
              <DialogHeader>
                <DialogTitle>Edit Crop</DialogTitle>
                <DialogDescription>
                  Update crop information
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-crop-name">Crop Name *</Label>
                    <Input
                      id="edit-crop-name"
                      name="crop_name"
                      value={formData.crop_name}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-crop-variety">Variety</Label>
                    <Input
                      id="edit-crop-variety"
                      name="crop_variety"
                      value={formData.crop_variety}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-planting-date">Planting Date</Label>
                    <Input
                      id="edit-planting-date"
                      name="planting_date"
                      type="date"
                      value={formData.planting_date}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-expected-harvest-date">Expected Harvest</Label>
                    <Input
                      id="edit-expected-harvest-date"
                      name="expected_harvest_date"
                      type="date"
                      value={formData.expected_harvest_date}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-status">Status *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(cropStatusConfig).map(([key, config]) => (
                        <SelectItem key={key} value={key}>
                          {config.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-notes">Notes</Label>
                  <Textarea
                    id="edit-notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows={3}
                  />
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
                  {updating ? "Updating..." : "Update Crop"}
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
                This will permanently delete the crop "{selectedCrop?.crop_name}".
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowDeleteDialog(false)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteCrop}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Crop"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </FarmerDashboardLayout>
  );
}
