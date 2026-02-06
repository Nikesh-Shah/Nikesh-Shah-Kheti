import React, { useState } from "react";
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
} from "lucide-react";

// All mock data and TypeScript interfaces removed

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

function getNotificationIcon(type) {
  switch (type) {
    case "water":
      return <Droplets className="h-4 w-4 text-blue-500" />;
    case "fertilizer":
      return <Sprout className="h-4 w-4 text-green-500" />;
    case "pest":
      return <Bug className="h-4 w-4 text-red-500" />;
    case "harvest":
      return <Scissors className="h-4 w-4 text-amber-500" />;
    default:
      return <Bell className="h-4 w-4 text-primary" />;
  }
}

// Props: crop, open, onOpenChange, guide, notifications
const CropDetailedGuide = ({
  crop,
  open,
  onOpenChange,
  guide,
  notifications,
  isGenerating,
  guideReady,
  handlePrint,
  toggleNotification,
}) => {
  // All mock data and state logic removed

  if (!guide) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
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
      <DialogContent className="max-w-4xl max-h-[90vh] p-0">
        <div className="print:bg-white">
          {/* Header */}
          <div className="sticky top-0 z-10 bg-background border-b px-6 py-4 print:border-0">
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
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="print:hidden"
              >
                <Printer className="mr-2 h-4 w-4" />
                Print Report
              </Button>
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
            <ScrollArea className="h-[calc(90vh-80px)]">
              <Tabs defaultValue="overview" className="px-6 py-4">
                <TabsList className="grid w-full grid-cols-5 print:hidden">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="stages">Growth Stages</TabsTrigger>
                  <TabsTrigger value="care">Care Schedule</TabsTrigger>
                  <TabsTrigger value="harvest">Harvest & Storage</TabsTrigger>
                  <TabsTrigger value="notifications">Notifications</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="mt-6 space-y-6">
                  {/* ...render overview from guide prop... */}
                </TabsContent>

                {/* Growth Stages Tab */}
                <TabsContent value="stages" className="mt-6 space-y-4">
                  {/* ...render stages from guide prop... */}
                </TabsContent>

                {/* Care Schedule Tab */}
                <TabsContent value="care" className="mt-6">
                  {/* ...render careSchedule from guide prop... */}
                </TabsContent>

                {/* Harvest & Storage Tab */}
                <TabsContent value="harvest" className="mt-6 space-y-6">
                  {/* ...render harvest and postHarvest from guide prop... */}
                </TabsContent>

                {/* Notifications Tab */}
                <TabsContent value="notifications" className="mt-6">
                  {/* ...render notifications from notifications prop... */}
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