import { Button } from "@/components/ui/button";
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { SOIL_TYPES, CROP_OPTIONS } from "./Types";
import { useNavigate } from "react-router-dom";
import { Sparkles, Loader2 } from "lucide-react";
import { useState } from "react";

const LAND_UNITS = [
  { value: "Dhur", label: "Dhur" },
  { value: "kattha", label: "Kattha" },
  { value: "bigha", label: "Bigha" },
  { value: "acres", label: "Acres" },
  { value: "hectares", label: "Hectares" },
  { value: "sq_meters", label: "Square Meters" },
  { value: "sq_feet", label: "Square Feet" },
  { value: "ropani", label: "Ropani" },
];

export function FarmForm({ open, onOpenChange, farm, onFarmChange, onSave, isEdit, isSaving }) {
  const navigate = useNavigate();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleInputChange = (field, value) => {
    onFarmChange({ ...farm, [field]: value });
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  const handleGetRecommendation = () => {
    setIsNavigating(true);
    setTimeout(() => {
      handleClose();
      // Pass current farm data to recommendations page
      navigate("/farmer/recommendations", {
        state: { farmData: farm, fromFarmForm: true }
      });
    }, 300);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Farm" : "Add New Farm"}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Farm Name</Label>
            <Input
              id="name"
              placeholder="Enter farm name"
              value={farm.name || ""}
              onChange={(e) => handleInputChange("name", e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              placeholder="District, Region"
              value={farm.location || ""}
              onChange={(e) => handleInputChange("location", e.target.value)}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="area">Land Area</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input
                id="area"
                type="number"
                step="0.1"
                placeholder="0.0"
                value={farm.area || ""}
                onChange={(e) => handleInputChange("area", e.target.value)}
              />
              <Select
                value={farm.area_unit || "acres"}
                onValueChange={(value) => handleInputChange("area_unit", value)}
              >
                <SelectTrigger id="area_unit">
                  <SelectValue placeholder="Unit" />
                </SelectTrigger>
                <SelectContent>
                  {LAND_UNITS.map((unit) => (
                    <SelectItem key={unit.value} value={unit.value}>
                      {unit.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="soil_type">Soil Type</Label>
            <Select
              value={farm.soil_type || ""}
              onValueChange={(value) => handleInputChange("soil_type", value)}
            >
              <SelectTrigger id="soil_type">
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                {SOIL_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="current_crop">Crop</Label>
              <Button
                type="button"
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs text-primary hover:underline flex items-center gap-1"
                onClick={handleGetRecommendation}
                disabled={isNavigating}
              >
                {isNavigating ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Loading...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" />
                    Get AI Recommendation
                  </>
                )}
              </Button>
            </div>
            <Select
              value={farm.current_crop || ""}
              onValueChange={(value) => handleInputChange("current_crop", value)}
            >
              <SelectTrigger id="current_crop">
                <SelectValue placeholder="Select crop (optional)" />
              </SelectTrigger>
              <SelectContent>
                {CROP_OPTIONS.map((crop) => (
                  <SelectItem key={crop} value={crop}>
                    {crop}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Info about devices */}
          <div className="bg-muted/50 p-3 rounded-lg">
            <p className="text-sm text-muted-foreground">
              💡 After creating the farm, you can assign IoT devices from the{" "}
              <span className="font-medium text-foreground">Devices</span> page.
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={onSave} disabled={isSaving}>
            {isSaving ? "Saving..." : isEdit ? "Save Changes" : "Add Farm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
