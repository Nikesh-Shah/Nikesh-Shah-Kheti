import React, {useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Printer,
  Leaf,
  Droplets,
  Sun,
  Bug,
  Package,
  Calendar,
  Bell,
  Clock,
  ThermometerSun,
  Sprout,
  Scissors,
  Warehouse,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  X,
} from "lucide-react";
import { useGetDetailedCropGuideQuery } from "@/store/api/mlApi";
import { toast } from "sonner";

function getIconForActivity(icon) {
  switch (icon) {
    case "water":
      return <Droplets className="h-4 w-4 text-blue-500" />;
    case "fertilizer":
      return <Sprout className="h-4 w-4 text-green-500" />;
    case "pest":
      return <Bug className="h-4 w-4 text-red-500" />;
    case "prune":
      return <Scissors className="h-4 w-4 text-amber-500" />;
    default:
      return <Leaf className="h-4 w-4 text-primary" />;
  }
}


// Props: crop, open, onOpenChange
const CropDetailedGuide = ({ crop, open, onOpenChange }) => {
  
  // Fetch detailed guide from API
  const { data: guideData, isLoading: isGenerating, error } = useGetDetailedCropGuideQuery(crop, {
    skip: !crop || !open,
  });

  const guide = guideData?.data;

  useEffect(() => {
    if (error) {
      toast.error('Failed to load crop guide');
    }
  }, [error]);

  const handlePrint = () => {
    window.print();
  };



  if (!open) return null;

  if (isGenerating) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="!max-w-[1200px] !w-[1200px] max-h-[90vh]" style={{width: '1200px', maxWidth: '90vw'}}>
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
            <p className="text-lg font-medium">Generating Detailed Guide...</p>
            <p className="text-sm text-muted-foreground">
              Powered by Google Gemini AI
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  if (!guide) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="!max-w-[1200px] !w-[1200px]" style={{width: '1200px', maxWidth: '90vw'}}>
          <DialogHeader>
            <DialogTitle>Guide Not Available</DialogTitle>
          </DialogHeader>
          <div className="text-center py-8">
            <AlertTriangle className="h-16 w-16 text-amber-500 mx-auto mb-4" />
            <p className="text-muted-foreground">
              Detailed guide for {crop} is not available yet. Please check back
              later.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[700px] !w-[700px] max-h-[90vh] p-0 overflow-hidden rounded-lg" style={{width: '700px', maxWidth: '100vw'}}>
        <div className="print:bg-white">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-background border-b px-6 py-4 print:border-0 rounded-t-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Leaf className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-xl">
                    {guide.crop} - Complete Growing Guide
                  </DialogTitle>
                  <p className="text-sm text-muted-foreground">
                    AI-Generated Comprehensive Farming Guide
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrint}
                  className="print:hidden"
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Print Report
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onOpenChange(false)}
                  className="print:hidden h-8 w-8 rounded-full"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {isGenerating ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
              <p className="text-lg font-medium">Generating Detailed Guide...</p>
              <p className="text-sm text-muted-foreground">
                Powered by Google Gemini AI
              </p>
            </div>
          ) : (
            <ScrollArea className="h-[calc(90vh-120px)]">
              <Tabs defaultValue="overview" className="px-6 py-4 pb-6">
                <TabsList className="grid w-full grid-cols-4 print:hidden">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="stages">Growth Stages</TabsTrigger>
                  <TabsTrigger value="care">Care Schedule</TabsTrigger>
                  <TabsTrigger value="harvest">Harvest & Storage</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="mt-6 space-y-6">
                  {guide.overview && (
                    <>
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Leaf className="h-5 w-5 text-primary" />
                            About {guide.crop}
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <p className="text-sm text-muted-foreground leading-relaxed">
                            {guide.overview.description}
                          </p>
                        </CardContent>
                      </Card>

                      {guide.overview.optimalConditions && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Sun className="h-5 w-5 text-amber-500" />
                              Optimal Growing Conditions
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="grid gap-6 md:grid-cols-2">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <ThermometerSun className="h-4 w-4 text-red-500" />
                                <span className="text-sm font-medium">Temperature</span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {guide.overview.optimalConditions.temperature}
                              </p>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Droplets className="h-4 w-4 text-blue-500" />
                                <span className="text-sm font-medium">Humidity</span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {guide.overview.optimalConditions.humidity}
                              </p>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Package className="h-4 w-4 text-amber-700" />
                                <span className="text-sm font-medium">Soil</span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {guide.overview.optimalConditions.soil}
                              </p>
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <Droplets className="h-4 w-4 text-cyan-500" />
                                <span className="text-sm font-medium">Water</span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {guide.overview.optimalConditions.water}
                              </p>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </>
                  )}
                </TabsContent>

                {/* Growth Stages Tab */}
                <TabsContent value="stages" className="mt-6 space-y-4">
                  {guide.stages && guide.stages.length > 0 ? (
                    guide.stages.map((stage, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                              <Badge variant="outline" className="text-sm">
                                Stage {index + 1}
                              </Badge>
                              {stage.name}
                            </CardTitle>
                            <Badge variant="secondary" className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {stage.duration}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-sm text-muted-foreground">
                            {stage.description}
                          </p>
                          <div>
                            <p className="text-sm font-medium mb-2">Key Tasks:</p>
                            <ul className="space-y-2">
                              {stage.tasks && stage.tasks.map((task, taskIndex) => (
                                <li key={taskIndex} className="flex items-start gap-2 text-sm">
                                  <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                                  <span className="text-muted-foreground">{task}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No growth stages information available
                    </div>
                  )}
                </TabsContent>

                {/* Care Schedule Tab */}
                <TabsContent value="care" className="mt-6">
                  {guide.careSchedule && guide.careSchedule.length > 0 ? (
                    <div className="space-y-4">
                      {guide.careSchedule.map((activity, index) => (
                        <Card key={index}>
                          <CardContent className="pt-6">
                            <div className="flex items-start gap-4">
                              <div className="p-3 rounded-lg bg-muted">
                                {getIconForActivity(activity.icon)}
                              </div>
                              <div className="flex-1 space-y-2">
                                <div className="flex items-start justify-between">
                                  <h4 className="font-semibold">{activity.activity}</h4>
                                  <Badge variant="secondary" className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {activity.frequency}
                                  </Badge>
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  <span className="font-medium">Timing:</span> {activity.timing}
                                </p>
                                {activity.notes && (
                                  <p className="text-sm text-muted-foreground border-l-2 border-primary pl-3">
                                    {activity.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No care schedule information available
                    </div>
                  )}
                </TabsContent>

                {/* Harvest & Storage Tab */}
                <TabsContent value="harvest" className="mt-6 space-y-6">
                  {/* Harvest Section */}
                  {guide.harvest && (
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Scissors className="h-5 w-5 text-amber-500" />
                          Harvesting
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {guide.harvest.signs && guide.harvest.signs.length > 0 && (
                          <div>
                            <p className="text-sm font-medium mb-2">Signs of Readiness:</p>
                            <ul className="space-y-2">
                              {guide.harvest.signs.map((sign, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm">
                                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                  <span className="text-muted-foreground">{sign}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {guide.harvest.method && (
                          <div>
                            <p className="text-sm font-medium mb-2">Method:</p>
                            <p className="text-sm text-muted-foreground leading-relaxed">
                              {guide.harvest.method}
                            </p>
                          </div>
                        )}
                        {guide.harvest.timing && (
                          <div>
                            <p className="text-sm font-medium mb-2">Best Timing:</p>
                            <p className="text-sm text-muted-foreground">{guide.harvest.timing}</p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  )}

                  {/* Post-Harvest Section */}
                  {guide.postHarvest && (
                    <>
                      <Card>
                        <CardHeader>
                          <CardTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5 text-blue-500" />
                            Post-Harvest Handling
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          {guide.postHarvest.handling && guide.postHarvest.handling.length > 0 && (
                            <ul className="space-y-2">
                              {guide.postHarvest.handling.map((step, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm">
                                  <span className="font-medium text-primary mt-0.5">{index + 1}.</span>
                                  <span className="text-muted-foreground">{step}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </CardContent>
                      </Card>

                      {guide.postHarvest.storage && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <Warehouse className="h-5 w-5 text-purple-500" />
                              Storage Guidelines
                            </CardTitle>
                          </CardHeader>
                          <CardContent className="grid gap-6 md:grid-cols-2">
                            {guide.postHarvest.storage.method && (
                              <div className="space-y-1">
                                <p className="text-sm font-medium">Method</p>
                                <p className="text-sm text-muted-foreground">
                                  {guide.postHarvest.storage.method}
                                </p>
                              </div>
                            )}
                            {guide.postHarvest.storage.temperature && (
                              <div className="space-y-1">
                                <p className="text-sm font-medium">Temperature</p>
                                <p className="text-sm text-muted-foreground">
                                  {guide.postHarvest.storage.temperature}
                                </p>
                              </div>
                            )}
                            {guide.postHarvest.storage.humidity && (
                              <div className="space-y-1">
                                <p className="text-sm font-medium">Humidity</p>
                                <p className="text-sm text-muted-foreground">
                                  {guide.postHarvest.storage.humidity}
                                </p>
                              </div>
                            )}
                            {guide.postHarvest.storage.shelfLife && (
                              <div className="space-y-1">
                                <p className="text-sm font-medium">Shelf Life</p>
                                <p className="text-sm text-muted-foreground">
                                  {guide.postHarvest.storage.shelfLife}
                                </p>
                              </div>
                            )}
                          </CardContent>
                        </Card>
                      )}

                      {guide.postHarvest.tips && guide.postHarvest.tips.length > 0 && (
                        <Card>
                          <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                              <TrendingUp className="h-5 w-5 text-green-500" />
                              Tips for Better Results
                            </CardTitle>
                          </CardHeader>
                          <CardContent>
                            <ul className="space-y-2">
                              {guide.postHarvest.tips.map((tip, index) => (
                                <li key={index} className="flex items-start gap-2 text-sm">
                                  <span className="text-primary mt-1">•</span>
                                  <span className="text-muted-foreground">{tip}</span>
                                </li>
                              ))}
                            </ul>
                          </CardContent>
                        </Card>
                      )}

                      {guide.postHarvest.sellBy && (
                        <Card className="bg-primary/5 border-primary/20">
                          <CardContent className="pt-6">
                            <div className="flex items-center gap-3">
                              <div className="p-2 rounded-full bg-primary/10">
                                <TrendingUp className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="text-sm font-medium">Best Time to Sell</p>
                                <p className="text-sm text-muted-foreground">
                                  {guide.postHarvest.sellBy}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}
                    </>
                  )}
                </TabsContent>
              </Tabs>
            </ScrollArea>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CropDetailedGuide;