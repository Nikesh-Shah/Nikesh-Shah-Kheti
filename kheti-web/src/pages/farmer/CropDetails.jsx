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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Sprout, ArrowLeft, Loader2, MapPin, Calendar, Edit2 } from "lucide-react";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useGetCropByIdQuery, useUpdateCropMutation } from "@/store/api/cropApi";
import { toast } from "sonner";

const cropStatusConfig = {
  PLANNED: {
    label: "Planned",
    color: "bg-slate-100 text-slate-800",
    description: "Crop planning stage",
  },
  PLANTED: {
    label: "Planted",
    color: "bg-blue-100 text-blue-800",
    description: "Seeds/seedlings planted in field",
  },
  GROWING: {
    label: "Growing",
    color: "bg-green-100 text-green-800",
    description: "Crop is actively growing",
  },
  HARVESTING: {
    label: "Harvesting",
    color: "bg-yellow-100 text-yellow-800",
    description: "Harvest in progress",
  },
  HARVESTED: {
    label: "Harvested",
    color: "bg-orange-100 text-orange-800",
    description: "Harvest complete",
  },
  SOLD: {
    label: "Sold",
    color: "bg-purple-100 text-purple-800",
    description: "Crop sold to market",
  },
};

const statusTransitions = {
  PLANNED: ["PLANTED"],
  PLANTED: ["GROWING"],
  GROWING: ["HARVESTING"],
  HARVESTING: ["HARVESTED"],
  HARVESTED: ["SOLD"],
  SOLD: [],
};

export default function CropDetails() {
  const { crop_id } = useParams();
  const navigate = useNavigate();
  
  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  
  const { data: crop, isLoading } = useGetCropByIdQuery(crop_id);
  const [updateCrop, { isLoading: updating }] = useUpdateCropMutation();

  const currentStatusConfig = crop
    ? cropStatusConfig[crop.status] || cropStatusConfig.PLANNED
    : cropStatusConfig.PLANNED;
  
  const availableTransitions = crop ? statusTransitions[crop.status] || [] : [];

  const handleStatusUpdate = async () => {
    if (!newStatus) return;
    try {
      await updateCrop({
        id: crop_id,
        status: newStatus,
      }).unwrap();
      toast.success(`Crop status updated to ${cropStatusConfig[newStatus].label}`);
      setShowStatusDialog(false);
      setNewStatus("");
    } catch (error) {
      toast.error(error.data?.error || "Failed to update crop status");
    }
  };

  if (isLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading crop details...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  if (!crop) {
    return (
      <FarmerDashboardLayout>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-muted-foreground mb-4">Crop not found</p>
            <Button onClick={() => navigate("/farmer/crops")}>
              Go Back to Crops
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
            onClick={() => navigate("/farmer/crops")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-foreground">{crop.crop_name}</h1>
              <Badge className={currentStatusConfig.color}>
                {currentStatusConfig.label}
              </Badge>
            </div>
            {crop.crop_variety && (
              <p className="text-muted-foreground mt-1">{crop.crop_variety}</p>
            )}
          </div>
          <Button
            onClick={() => navigate(`/farmer/crops/edit/${crop_id}`)}
            variant="outline"
          >
            <Edit2 className="h-4 w-4 mr-2" />
            Edit Crop
          </Button>
        </div>

        {/* Status & Quick Info */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Current Status</CardTitle>
              <CardDescription>{currentStatusConfig.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border rounded-lg bg-accent/50">
                <Badge className={`${currentStatusConfig.color} text-base px-4 py-2`}>
                  {currentStatusConfig.label}
                </Badge>
              </div>
              
              {availableTransitions.length > 0 && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Next possible status:
                  </p>
                  <Dialog open={showStatusDialog} onOpenChange={setShowStatusDialog}>
                    <DialogTrigger asChild>
                      <Button className="w-full">Update Status</Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Update Crop Status</DialogTitle>
                        <DialogDescription>
                          Move the crop to the next stage in its lifecycle
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="new-status">New Status</Label>
                          <Select value={newStatus} onValueChange={setNewStatus}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select new status" />
                            </SelectTrigger>
                            <SelectContent>
                              {availableTransitions.map((status) => (
                                <SelectItem key={status} value={status}>
                                  {cropStatusConfig[status].label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          variant="outline"
                          onClick={() => setShowStatusDialog(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleStatusUpdate}
                          disabled={updating || !newStatus}
                        >
                          {updating ? "Updating..." : "Update Status"}
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              )}
              
              {availableTransitions.length === 0 && crop.status === "SOLD" && (
                <p className="text-sm text-muted-foreground">
                  This crop has completed its lifecycle.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Field Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Field</p>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <p className="font-semibold">{crop.field?.name}</p>
                </div>
              </div>
              <Separator />
              <div>
                <p className="text-sm text-muted-foreground mb-1">Farm</p>
                <p className="font-semibold">{crop.field?.farm?.name}</p>
                {crop.field?.farm?.location && (
                  <p className="text-sm text-muted-foreground">
                    {crop.field.farm.location}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => navigate(`/farmer/fields/${crop.field_id}`)}
              >
                View Field Details
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Timeline */}
        <Card>
          <CardHeader>
            <CardTitle>Crop Timeline</CardTitle>
            <CardDescription>Key dates in the crop lifecycle</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {crop.planting_date && (
                <div className="flex items-start gap-4 p-4 border rounded-lg">
                  <div className="p-2 bg-primary/10 rounded">
                    <Calendar className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">Planting Date</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(crop.planting_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              )}
              
              {crop.expected_harvest_date && (
                <div className="flex items-start gap-4 p-4 border rounded-lg">
                  <div className="p-2 bg-orange-100 rounded">
                    <Calendar className="h-5 w-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Expected Harvest Date</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(crop.expected_harvest_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                    {crop.status !== "HARVESTED" && crop.status !== "SOLD" && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {Math.ceil(
                          (new Date(crop.expected_harvest_date) - new Date()) /
                            (1000 * 60 * 60 * 24)
                        )}{" "}
                        days remaining
                      </p>
                    )}
                  </div>
                </div>
              )}
              
              {crop.actual_harvest_date && (
                <div className="flex items-start gap-4 p-4 border rounded-lg bg-green-50">
                  <div className="p-2 bg-green-100 rounded">
                    <Calendar className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Actual Harvest Date</p>
                    <p className="text-sm text-muted-foreground">
                      {new Date(crop.actual_harvest_date).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Status History */}
        <Card>
          <CardHeader>
            <CardTitle>Status History</CardTitle>
            <CardDescription>Track crop progress through lifecycle stages</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(cropStatusConfig).map(([status, config], index) => {
                const isPast = 
                  Object.keys(cropStatusConfig).indexOf(crop.status) >=
                  Object.keys(cropStatusConfig).indexOf(status);
                const isCurrent = crop.status === status;
                
                return (
                  <div
                    key={status}
                    className={`flex items-center gap-4 p-3 border rounded-lg transition-all ${
                      isCurrent
                        ? "border-primary bg-primary/5"
                        : isPast
                        ? "bg-accent/50"
                        : "opacity-50"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                        isCurrent
                          ? "bg-primary text-primary-foreground"
                          : isPast
                          ? "bg-green-100 text-green-800"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{config.label}</p>
                      <p className="text-sm text-muted-foreground">
                        {config.description}
                      </p>
                    </div>
                    {isCurrent && (
                      <Badge variant="outline" className="bg-primary/10">
                        Current
                      </Badge>
                    )}
                    {isPast && !isCurrent && (
                      <Badge variant="outline" className="bg-green-50">
                        Completed
                      </Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Additional Notes */}
        {crop.notes && (
          <Card>
            <CardHeader>
              <CardTitle>Notes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground whitespace-pre-wrap">{crop.notes}</p>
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
              onClick={() => navigate(`/farmer/fields/${crop.field_id}`)}
            >
              <MapPin className="h-4 w-4 mr-2" />
              View Field
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate(`/farmer/farms/${crop.field?.farm_id}`)}
            >
              View Farm
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/farmer/crops")}
            >
              <Sprout className="h-4 w-4 mr-2" />
              View All Crops
            </Button>
          </CardContent>
        </Card>
      </div>
    </FarmerDashboardLayout>
  );
}
