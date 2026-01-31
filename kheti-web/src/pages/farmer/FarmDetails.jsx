import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MapPin, Grid3x3, Plus, Edit, ArrowLeft, Loader2, Activity } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useGetFarmByIdQuery } from "@/store/api/farmApi";

export default function FarmDetails() {
  const { farm_id } = useParams();
  const navigate = useNavigate();
  
  const { data: farm, isLoading } = useGetFarmByIdQuery(farm_id);

  if (isLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading farm details...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  if (!farm) {
    return (
      <FarmerDashboardLayout>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <p className="text-muted-foreground mb-4">Farm not found</p>
            <Button onClick={() => navigate("/farmer/farms")}>
              Go Back to Farms
            </Button>
          </CardContent>
        </Card>
      </FarmerDashboardLayout>
    );
  }

  const fields = farm.fields || [];
  const activeFields = fields.filter(f => !f.deleted_at).length;
  const totalArea = fields
    .filter(f => !f.deleted_at && f.area)
    .reduce((sum, f) => sum + parseFloat(f.area || 0), 0);

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/farmer/farms")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-foreground">{farm.name}</h1>
            {farm.location && (
              <p className="text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="h-4 w-4" />
                {farm.location}
              </p>
            )}
          </div>
          <Button onClick={() => navigate(`/farmer/farms/edit/${farm_id}`)}>
            <Edit className="h-4 w-4 mr-2" />
            Edit Farm
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Area</CardTitle>
              <Grid3x3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {farm.area ? `${farm.area} ${farm.unit}` : "Not specified"}
              </div>
              {totalArea > 0 && (
                <p className="text-xs text-muted-foreground mt-1">
                  {totalArea.toFixed(2)} {farm.unit} in fields
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Fields</CardTitle>
              <Grid3x3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeFields}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {activeFields === 1 ? "field" : "fields"} in this farm
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Status</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <Badge variant={activeFields > 0 ? "default" : "secondary"}>
                  {activeFields > 0 ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Farm operational status
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Fields Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Fields in this Farm</CardTitle>
                <CardDescription>
                  Manage fields within {farm.name}
                </CardDescription>
              </div>
              <Button
                onClick={() => navigate(`/farmer/fields/add?farm_id=${farm_id}`)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Field
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {fields.length > 0 ? (
              <div className="space-y-4">
                {fields.filter(f => !f.deleted_at).map((field) => (
                  <div
                    key={field.field_id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors cursor-pointer"
                    onClick={() => navigate(`/farmer/fields/${field.field_id}`)}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold">{field.name}</h4>
                        {field.device_assignments?.some(
                          (da) => !da.removed_at
                        ) && (
                          <Badge variant="outline" className="text-xs">
                            <Activity className="h-3 w-3 mr-1" />
                            Device Active
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        {field.area && (
                          <span>
                            {field.area} {field.unit}
                          </span>
                        )}
                        {field.crop_type && (
                          <span>
                            <Badge variant="secondary">{field.crop_type}</Badge>
                          </span>
                        )}
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      View Details →
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Grid3x3 className="h-12 w-12 text-muted-foreground opacity-50 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No Fields Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Add fields to this farm to start monitoring
                </p>
                <Button
                  onClick={() => navigate(`/farmer/fields/add?farm_id=${farm_id}`)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Field
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => navigate("/farmer/fields")}
            >
              <Grid3x3 className="h-4 w-4 mr-2" />
              View All Fields
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/farmer/crops")}
            >
              View Crops
            </Button>
          </CardContent>
        </Card>
      </div>
    </FarmerDashboardLayout>
  );
}
