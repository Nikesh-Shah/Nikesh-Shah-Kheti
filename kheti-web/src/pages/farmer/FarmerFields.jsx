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
import { Grid3x3, Plus, Edit, Trash2, Eye, Loader2, Activity, MapPin } from "lucide-react";
import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useGetFarmsByFarmerIdQuery } from "@/store/api/farmApi";
import {
  useGetFieldsByFarmIdQuery,
  useCreateFieldMutation,
  useUpdateFieldMutation,
  useDeleteFieldMutation,
} from "@/store/api/fieldApi";
import { toast } from "sonner";

export default function FarmerFields() {
  const { user } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const farmIdFromQuery = searchParams.get("farm_id");
  
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedField, setSelectedField] = useState(null);
  const [selectedFarmId, setSelectedFarmId] = useState(farmIdFromQuery || "");
  
  const [formData, setFormData] = useState({
    farm_id: farmIdFromQuery || "",
    name: "",
    area: "",
    unit: "ropani",
    soil_type: "",
    crop_type: "",
  });

  const { data: farmsData } = useGetFarmsByFarmerIdQuery(user?.farmer?.farmer_id, {
    skip: !user?.farmer?.farmer_id,
  });
  
  const farms = farmsData || [];
  
  // Get fields for selected farm
  const { data: fieldsData, isLoading: fieldsLoading } = useGetFieldsByFarmIdQuery(
    selectedFarmId,
    { skip: !selectedFarmId }
  );
  
  const [createField, { isLoading: creating }] = useCreateFieldMutation();
  const [updateField, { isLoading: updating }] = useUpdateFieldMutation();
  const [deleteField, { isLoading: deleting }] = useDeleteFieldMutation();

  const fields = fieldsData || [];

  // Set farm_id in formData when opening add dialog
  useEffect(() => {
    if (showAddDialog && selectedFarmId) {
      setFormData(prev => ({ ...prev, farm_id: selectedFarmId }));
    }
  }, [showAddDialog, selectedFarmId]);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddField = async (e) => {
    e.preventDefault();
    try {
      await createField({
        ...formData,
        area: parseFloat(formData.area) || null,
      }).unwrap();
      toast.success("Field created successfully!");
      setShowAddDialog(false);
      setFormData({
        farm_id: selectedFarmId,
        name: "",
        area: "",
        unit: "ropani",
        soil_type: "",
        crop_type: "",
      });
    } catch (error) {
      toast.error(error.data?.error || "Failed to create field");
    }
  };

  const handleEditClick = (field) => {
    setSelectedField(field);
    setFormData({
      farm_id: field.farm_id,
      name: field.name,
      area: field.area?.toString() || "",
      unit: field.unit || "ropani",
      soil_type: field.soil_type || "",
      crop_type: field.crop_type || "",
    });
    setShowEditDialog(true);
  };

  const handleUpdateField = async (e) => {
    e.preventDefault();
    try {
      await updateField({
        id: selectedField.field_id,
        ...formData,
        area: parseFloat(formData.area) || null,
      }).unwrap();
      toast.success("Field updated successfully!");
      setShowEditDialog(false);
      setSelectedField(null);
    } catch (error) {
      toast.error(error.data?.error || "Failed to update field");
    }
  };

  const handleDeleteClick = (field) => {
    setSelectedField(field);
    setShowDeleteDialog(true);
  };

  const handleDeleteField = async () => {
    try {
      await deleteField(selectedField.field_id).unwrap();
      toast.success("Field deleted successfully!");
      setShowDeleteDialog(false);
      setSelectedField(null);
    } catch (error) {
      toast.error(error.data?.error || "Failed to delete field");
    }
  };

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Fields</h1>
            <p className="text-muted-foreground mt-1">
              Manage fields across all your farms
            </p>
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button disabled={!selectedFarmId}>
                <Plus className="h-4 w-4 mr-2" />
                Add Field
              </Button>
            </DialogTrigger>
            <DialogContent>
              <form onSubmit={handleAddField}>
                <DialogHeader>
                  <DialogTitle>Add New Field</DialogTitle>
                  <DialogDescription>
                    Create a new field within a farm
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="farm_id">Farm *</Label>
                    <Select
                      value={formData.farm_id}
                      onValueChange={(value) =>
                        setFormData({ ...formData, farm_id: value })
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a farm" />
                      </SelectTrigger>
                      <SelectContent>
                        {farms.map((farm) => (
                          <SelectItem key={farm.farm_id} value={farm.farm_id}>
                            {farm.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="name">Field Name *</Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder="e.g., North Field"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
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
                        placeholder="0.5"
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
                  <div className="space-y-2">
                    <Label htmlFor="soil_type">Soil Type</Label>
                    <Input
                      id="soil_type"
                      name="soil_type"
                      placeholder="e.g., Loamy"
                      value={formData.soil_type}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="crop_type">Current Crop</Label>
                    <Input
                      id="crop_type"
                      name="crop_type"
                      placeholder="e.g., Rice"
                      value={formData.crop_type}
                      onChange={handleInputChange}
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
                    {creating ? "Creating..." : "Create Field"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Farm Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Farm</CardTitle>
            <CardDescription>Choose a farm to view its fields</CardDescription>
          </CardHeader>
          <CardContent>
            <Select value={selectedFarmId} onValueChange={setSelectedFarmId}>
              <SelectTrigger className="w-full max-w-md">
                <SelectValue placeholder="Select a farm" />
              </SelectTrigger>
              <SelectContent>
                {farms.map((farm) => (
                  <SelectItem key={farm.farm_id} value={farm.farm_id}>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {farm.name}
                      {farm.location && (
                        <span className="text-muted-foreground text-xs">
                          - {farm.location}
                        </span>
                      )}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Fields Display */}
        {selectedFarmId ? (
          fieldsLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
                <p className="text-muted-foreground">Loading fields...</p>
              </div>
            </div>
          ) : fields.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {fields.map((field) => {
                const hasActiveDevice = field.device_assignments?.some(
                  (da) => !da.removed_at
                );
                
                return (
                  <Card key={field.field_id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-xl">{field.name}</CardTitle>
                          <CardDescription className="flex items-center gap-1 mt-1">
                            <MapPin className="h-3 w-3" />
                            {field.farm?.name}
                          </CardDescription>
                        </div>
                        {hasActiveDevice && (
                          <Badge variant="outline" className="bg-green-50">
                            <Activity className="h-3 w-3 mr-1 text-green-600" />
                            Active
                          </Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2 text-sm">
                        {field.area && (
                          <div>
                            <span className="text-muted-foreground">Area: </span>
                            <span className="font-semibold">
                              {field.area} {field.unit}
                            </span>
                          </div>
                        )}
                        {field.soil_type && (
                          <div>
                            <span className="text-muted-foreground">Soil: </span>
                            <span>{field.soil_type}</span>
                          </div>
                        )}
                        {field.crop_type && (
                          <div>
                            <span className="text-muted-foreground">Crop: </span>
                            <Badge variant="secondary">{field.crop_type}</Badge>
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={() => navigate(`/farmer/fields/${field.field_id}`)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditClick(field)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteClick(field)}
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
                <Grid3x3 className="h-16 w-16 text-muted-foreground opacity-50 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Fields Yet</h3>
                <p className="text-muted-foreground text-center mb-6">
                  Add fields to this farm to start monitoring
                </p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Field
                </Button>
              </CardContent>
            </Card>
          )
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <MapPin className="h-16 w-16 text-muted-foreground opacity-50 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Select a Farm</h3>
              <p className="text-muted-foreground text-center">
                Choose a farm from the dropdown above to view its fields
              </p>
            </CardContent>
          </Card>
        )}

        {/* Edit Dialog */}
        <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
          <DialogContent>
            <form onSubmit={handleUpdateField}>
              <DialogHeader>
                <DialogTitle>Edit Field</DialogTitle>
                <DialogDescription>
                  Update field information
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-name">Field Name *</Label>
                  <Input
                    id="edit-name"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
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
                <div className="space-y-2">
                  <Label htmlFor="edit-soil-type">Soil Type</Label>
                  <Input
                    id="edit-soil-type"
                    name="soil_type"
                    value={formData.soil_type}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-crop-type">Current Crop</Label>
                  <Input
                    id="edit-crop-type"
                    name="crop_type"
                    value={formData.crop_type}
                    onChange={handleInputChange}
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
                  {updating ? "Updating..." : "Update Field"}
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
                This will permanently delete the field "{selectedField?.name}" and all its data.
                This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setShowDeleteDialog(false)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteField}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Field"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </FarmerDashboardLayout>
  );
}
