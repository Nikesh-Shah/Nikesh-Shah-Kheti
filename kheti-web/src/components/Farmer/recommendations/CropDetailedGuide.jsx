import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import {
  Printer,
  Leaf,
  Droplets,
  Sun,
  Bug,
  Package,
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
  Circle,
  CheckCircle,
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

  // Track completion state
  const [completedTasks, setCompletedTasks] = useState({});

  // Load saved progress from localStorage
  useEffect(() => {
    if (crop && open) {
      const saved = localStorage.getItem(`crop-progress-${crop}`);
      if (saved) {
        try {
          // eslint-disable-next-line
          setCompletedTasks(JSON.parse(saved));
        } catch {
          // eslint-disable-next-line
          setCompletedTasks({});
        }
      } else {
        // eslint-disable-next-line
        setCompletedTasks({});
      }
    }
  }, [crop, open]);

  // Save progress to localStorage
  const toggleTask = (taskId) => {
    const newCompleted = {
      ...completedTasks,
      [taskId]: !completedTasks[taskId]
    };
    setCompletedTasks(newCompleted);
    localStorage.setItem(`crop-progress-${crop}`, JSON.stringify(newCompleted));
  };

  // Calculate completion percentage
  const calculateProgress = () => {
    if (!guide) return 0;
    
    const allTasks = [];
    
    // Add stage tasks
    if (guide.stages) {
      guide.stages.forEach((stage, stageIndex) => {
        if (stage.tasks) {
          stage.tasks.forEach((_, taskIndex) => {
            allTasks.push(`stage-${stageIndex}-${taskIndex}`);
          });
        }
      });
    }
    
    // Add care schedule tasks
    if (guide.careSchedule) {
      guide.careSchedule.forEach((_, index) => {
        allTasks.push(`care-${index}`);
      });
    }

    // Add harvest signs
    if (guide.harvest?.signs) {
      guide.harvest.signs.forEach((_, index) => {
        allTasks.push(`harvest-${index}`);
      });
    }

    const totalTasks = allTasks.length;
    if (totalTasks === 0) return 0;
    
    const completed = allTasks.filter(taskId => completedTasks[taskId]).length;
    return Math.round((completed / totalTasks) * 100);
  };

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
        <DialogContent className="!max-w-[900px] !w-[900px] max-h-[90vh]" style={{width: '900px', maxWidth: '90vw'}}>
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
        <DialogContent className="!max-w-[900px] !w-[900px]" style={{width: '900px', maxWidth: '90vw'}}>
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

  const progress = calculateProgress();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[900px] !w-[900px] max-h-[90vh] p-0 overflow-hidden rounded-lg" style={{width: '900px', maxWidth: '90vw'}}>
        <div className="print:bg-white">
          {/* Header with Progress */}
          <div className="sticky top-0 z-10 bg-background border-b px-6 py-4 print:border-0 rounded-t-lg">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Leaf className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-xl">
                    {guide.crop} - Growing Checklist
                  </DialogTitle>
                  <p className="text-sm text-muted-foreground">
                    Track your progress step-by-step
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
                  Print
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

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">Overall Progress</span>
                <span className="text-muted-foreground">{progress}% Complete</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </div>

          {/* Single Page Content */}
          <ScrollArea className="h-[calc(90vh-160px)]">
            <div className="px-6 py-6 space-y-6">
              
              {/* Overview Section */}
              {guide.overview && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Leaf className="h-5 w-5 text-primary" />
                      About {guide.crop}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {guide.overview.description}
                    </p>

                    {guide.overview.optimalConditions && (
                      <div className="grid gap-3 md:grid-cols-2 pt-3 border-t">
                        <div className="flex items-start gap-2">
                          <ThermometerSun className="h-4 w-4 text-red-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs font-medium">Temperature</p>
                            <p className="text-sm text-muted-foreground">
                              {guide.overview.optimalConditions.temperature}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Droplets className="h-4 w-4 text-blue-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs font-medium">Humidity</p>
                            <p className="text-sm text-muted-foreground">
                              {guide.overview.optimalConditions.humidity}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Package className="h-4 w-4 text-amber-700 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs font-medium">Soil</p>
                            <p className="text-sm text-muted-foreground">
                              {guide.overview.optimalConditions.soil}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <Droplets className="h-4 w-4 text-cyan-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-xs font-medium">Water</p>
                            <p className="text-sm text-muted-foreground">
                              {guide.overview.optimalConditions.water}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Growth Stages with Checkboxes */}
              {guide.stages && guide.stages.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sprout className="h-5 w-5 text-green-500" />
                      Growth Stages & Tasks
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {guide.stages.map((stage, stageIndex) => (
                      <div key={stageIndex} className="space-y-3">
                        <div className="flex items-center justify-between pb-2 border-b">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-sm">
                              Stage {stageIndex + 1}
                            </Badge>
                            <span className="font-semibold">{stage.name}</span>
                          </div>
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {stage.duration}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {stage.description}
                        </p>
                        
                        {/* Task Checklist */}
                        {stage.tasks && stage.tasks.length > 0 && (
                          <div className="space-y-2 pl-2">
                            {stage.tasks.map((task, taskIndex) => {
                              const taskId = `stage-${stageIndex}-${taskIndex}`;
                              const isCompleted = completedTasks[taskId];
                              
                              return (
                                <div 
                                  key={taskIndex}
                                  className={`flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50 ${
                                    isCompleted ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800' : 'bg-background'
                                  }`}
                                  onClick={() => toggleTask(taskId)}
                                >
                                  <Checkbox
                                    checked={isCompleted}
                                    onCheckedChange={() => toggleTask(taskId)}
                                    className="mt-0.5"
                                  />
                                  <div className="flex-1">
                                    <p className={`text-sm ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                                      {task}
                                    </p>
                                  </div>
                                  {isCompleted ? (
                                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                                  ) : (
                                    <Circle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {/* Care Schedule with Checkboxes */}
              {guide.careSchedule && guide.careSchedule.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sun className="h-5 w-5 text-amber-500" />
                      Care Schedule
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {guide.careSchedule.map((activity, index) => {
                      const taskId = `care-${index}`;
                      const isCompleted = completedTasks[taskId];
                      
                      return (
                        <div 
                          key={index}
                          className={`flex items-start gap-3 p-4 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50 ${
                            isCompleted ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800' : 'bg-background'
                          }`}
                          onClick={() => toggleTask(taskId)}
                        >
                          <Checkbox
                            checked={isCompleted}
                            onCheckedChange={() => toggleTask(taskId)}
                            className="mt-0.5"
                          />
                          <div className="p-2.5 rounded-lg bg-muted">
                            {getIconForActivity(activity.icon)}
                          </div>
                          <div className="flex-1 space-y-1">
                            <div className="flex items-start justify-between gap-2">
                              <h4 className={`font-semibold text-sm ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                                {activity.activity}
                              </h4>
                              <Badge variant="secondary" className="text-xs flex-shrink-0">
                                {activity.frequency}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              <span className="font-medium">Timing:</span> {activity.timing}
                            </p>
                            {activity.notes && (
                              <p className="text-xs text-muted-foreground border-l-2 border-primary pl-2 mt-1">
                                {activity.notes}
                              </p>
                            )}
                          </div>
                          {isCompleted ? (
                            <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                          )}
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              )}

              {/* Harvest Section with Checkboxes */}
              {guide.harvest && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Scissors className="h-5 w-5 text-amber-500" />
                      Harvesting Checklist
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {guide.harvest.signs && guide.harvest.signs.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-3">Signs of Readiness:</p>
                        <div className="space-y-2">
                          {guide.harvest.signs.map((sign, index) => {
                            const taskId = `harvest-${index}`;
                            const isCompleted = completedTasks[taskId];
                            
                            return (
                              <div 
                                key={index}
                                className={`flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50 ${
                                  isCompleted ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800' : 'bg-background'
                                }`}
                                onClick={() => toggleTask(taskId)}
                              >
                                <Checkbox
                                  checked={isCompleted}
                                  onCheckedChange={() => toggleTask(taskId)}
                                  className="mt-0.5"
                                />
                                <p className={`text-sm flex-1 ${isCompleted ? 'line-through text-muted-foreground' : ''}`}>
                                  {sign}
                                </p>
                                {isCompleted ? (
                                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                                ) : (
                                  <Circle className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    
                    {guide.harvest.method && (
                      <div className="pt-3 border-t">
                        <p className="text-sm font-medium mb-2">Harvest Method:</p>
                        <p className="text-sm text-muted-foreground leading-relaxed bg-muted p-3 rounded-lg">
                          {guide.harvest.method}
                        </p>
                      </div>
                    )}
                    
                    {guide.harvest.timing && (
                      <div className="flex items-start gap-2 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-800">
                        <Clock className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm font-medium">Best Timing:</p>
                          <p className="text-sm text-muted-foreground">{guide.harvest.timing}</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Post-Harvest & Storage */}
              {guide.postHarvest && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Warehouse className="h-5 w-5 text-purple-500" />
                      Post-Harvest & Storage
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {guide.postHarvest.handling && guide.postHarvest.handling.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Handling Steps:</p>
                        <ul className="space-y-2">
                          {guide.postHarvest.handling.map((step, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm p-2 rounded bg-muted/50">
                              <span className="font-medium text-primary mt-0.5 flex-shrink-0">{index + 1}.</span>
                              <span className="text-muted-foreground">{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {guide.postHarvest.storage && (
                      <div className="grid gap-3 md:grid-cols-2 pt-3 border-t">
                        {guide.postHarvest.storage.method && (
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Method</p>
                            <p className="text-sm">{guide.postHarvest.storage.method}</p>
                          </div>
                        )}
                        {guide.postHarvest.storage.temperature && (
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Temperature</p>
                            <p className="text-sm">{guide.postHarvest.storage.temperature}</p>
                          </div>
                        )}
                        {guide.postHarvest.storage.humidity && (
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Humidity</p>
                            <p className="text-sm">{guide.postHarvest.storage.humidity}</p>
                          </div>
                        )}
                        {guide.postHarvest.storage.shelfLife && (
                          <div className="p-3 bg-muted/50 rounded-lg">
                            <p className="text-xs font-medium text-muted-foreground mb-1">Shelf Life</p>
                            <p className="text-sm">{guide.postHarvest.storage.shelfLife}</p>
                          </div>
                        )}
                      </div>
                    )}

                    {guide.postHarvest.tips && guide.postHarvest.tips.length > 0 && (
                      <div className="pt-3 border-t">
                        <p className="text-sm font-medium mb-2 flex items-center gap-2">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          Tips for Better Results:
                        </p>
                        <ul className="space-y-2">
                          {guide.postHarvest.tips.map((tip, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                              <span className="text-primary mt-1">•</span>
                              <span className="text-muted-foreground">{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {guide.postHarvest.sellBy && (
                      <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-full bg-primary/20">
                            <TrendingUp className="h-5 w-5 text-primary" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Best Time to Sell</p>
                            <p className="text-sm text-muted-foreground">
                              {guide.postHarvest.sellBy}
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}

            </div>
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CropDetailedGuide;