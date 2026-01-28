import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sparkles,
  Leaf,
  ThermometerSun,
  Droplets,
  FlaskConical,
  CloudRain,
  Download,
  RefreshCw,
  Info,
  Loader2,
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useSelector } from "react-redux";
import { 
  useGetCropPredictionMutation, 
  useGetPredictionsByFarmerQuery 
} from "@/store/api/mlApi";
import { useGetDevicesByFarmerIdQuery } from "@/store/api/deviceApi";
import { useGetAllSensorReadingsQuery } from "@/store/api/sensorReadingApi";

export default function FarmerRecommendations() {
  const { user } = useSelector((state) => state.auth);
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [predictionResult, setPredictionResult] = useState(null);

  // Form state
  const [formData, setFormData] = useState({
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    pH: "",
    temperature: "",
    humidity: "",
    rainfall: "",
  });

  // API hooks
  const { data: devicesData, isLoading: devicesLoading } = useGetDevicesByFarmerIdQuery(user?.id, {
    skip: !user?.id,
  });
  const { data: sensorReadingsData } = useGetAllSensorReadingsQuery();
  const { data: predictionsData, isLoading: predictionsLoading } = useGetPredictionsByFarmerQuery(user?.id, {
    skip: !user?.id,
  });
  const [getCropPrediction, { isLoading: isPredicting }] = useGetCropPredictionMutation();

  const myDevices = useMemo(() => 
    devicesData?.data || [],
    [devicesData]
  );

  const allSensorReadings = useMemo(() => 
    sensorReadingsData?.data || [],
    [sensorReadingsData]
  );

  const myPredictions = useMemo(() => 
    predictionsData?.data || [],
    [predictionsData]
  );

  // Auto-fill form when device is selected
  useEffect(() => {
    if (selectedDeviceId && allSensorReadings.length > 0) {
      const deviceReadings = allSensorReadings
        .filter(r => r.deviceId === parseInt(selectedDeviceId))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      
      if (deviceReadings.length > 0) {
        const latest = deviceReadings[0];
        setFormData({
          nitrogen: latest.nitrogen?.toString() || "",
          phosphorus: latest.phosphorus?.toString() || "",
          potassium: latest.potassium?.toString() || "",
          pH: latest.pH?.toString() || "",
          temperature: latest.temperature?.toString() || "",
          humidity: latest.humidity?.toString() || "",
          rainfall: latest.rainfall?.toString() || "",
        });
      }
    }
  }, [selectedDeviceId, allSensorReadings]);

  const handlePredict = async () => {
    if (!formData.nitrogen || !formData.phosphorus || !formData.potassium || !formData.pH || 
        !formData.temperature || !formData.humidity || !formData.rainfall) {
      alert('Please fill in all fields');
      return;
    }

    try {
      const result = await getCropPrediction({
        nitrogen: parseFloat(formData.nitrogen),
        phosphorus: parseFloat(formData.phosphorus),
        potassium: parseFloat(formData.potassium),
        pH: parseFloat(formData.pH),
        temperature: parseFloat(formData.temperature),
        humidity: parseFloat(formData.humidity),
        rainfall: parseFloat(formData.rainfall),
        farmerId: user?.id,
      }).unwrap();
      
      setPredictionResult(result.data);
      setShowResults(true);
    } catch (error) {
      console.error('Prediction failed:', error);
      alert(error?.data?.message || 'Failed to get crop prediction. Please try again.');
    }
  };

  const handleExportReport = () => {
    const report = {
      farmer: user?.name,
      date: new Date().toLocaleDateString(),
      inputData: formData,
      prediction: predictionResult,
      historicalPredictions: myPredictions,
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crop-recommendations-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Get top 3 crops from prediction or historical data
  const topRecommendations = useMemo(() => {
    if (predictionResult) {
      return [{
        crop: predictionResult.predictedCrop || 'Unknown',
        confidence: Math.round((predictionResult.confidence || 0) * 100),
        season: 'Based on current conditions',
        soilType: predictionResult.soilType || 'Unknown',
        inputData: formData,
      }];
    }
    
    // Show historical predictions
    return myPredictions
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 3)
      .map(pred => ({
        crop: pred.predictedCrop || 'Unknown',
        confidence: Math.round((pred.confidence || 0) * 100),
        season: new Date(pred.createdAt).toLocaleDateString(),
        soilType: pred.soilType || 'Unknown',
        inputData: {
          nitrogen: pred.nitrogen,
          phosphorus: pred.phosphorus,
          potassium: pred.potassium,
          pH: pred.pH,
          temperature: pred.temperature,
          humidity: pred.humidity,
          rainfall: pred.rainfall,
        },
      }));
  }, [predictionResult, myPredictions, formData]);

  const getCropTips = (cropName) => {
    const tips = {
      'rice': [
        'Requires standing water during growth',
        'Best suited for clay-loamy soil',
        'Transplant seedlings at 25-30 days',
      ],
      'maize': [
        'Well-drained fertile soil preferred',
        'Regular irrigation needed',
        'Harvest when kernels are dry',
      ],
      'wheat': [
        'Cool climate preferred',
        'Moderate irrigation required',
        'Sow seeds in November',
      ],
      'cotton': [
        'Warm climate with adequate sunshine',
        'Deep black cotton soil is ideal',
        'Water requirement is moderate',
      ],
      'sugarcane': [
        'Requires hot and humid climate',
        'Deep fertile soil with good drainage',
        'Irrigation at regular intervals',
      ],
    };
    
    const cropKey = cropName?.toLowerCase() || '';
    return tips[cropKey] || [
      'Maintain optimal soil pH levels',
      'Ensure proper drainage',
      'Follow recommended fertilizer schedule',
    ];
  };

  if (devicesLoading || predictionsLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading recommendations...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" />
            AI Crop Recommendations
          </h1>
          <p className="text-muted-foreground">
            Get AI-powered crop suggestions based on your soil and climate data
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Input Form */}
          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Soil & Climate Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="device">Select Device</Label>
                <Select value={selectedDeviceId} onValueChange={setSelectedDeviceId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a device" />
                  </SelectTrigger>
                  <SelectContent>
                    {myDevices.map((device) => (
                      <SelectItem key={device.id} value={device.id.toString()}>
                        {device.name || `Device ${device.id}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedDeviceId && (
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm font-medium mb-2 flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    Auto-filled from sensors
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Data is automatically populated from your IoT sensors. You can
                    modify values if needed.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4" />
                    Nitrogen (N)
                  </Label>
                  <Input 
                    type="number" 
                    value={formData.nitrogen}
                    onChange={(e) => setFormData({ ...formData, nitrogen: e.target.value })}
                    placeholder="0-140"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4" />
                    Phosphorus (P)
                  </Label>
                  <Input 
                    type="number" 
                    value={formData.phosphorus}
                    onChange={(e) => setFormData({ ...formData, phosphorus: e.target.value })}
                    placeholder="5-145"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4" />
                    Potassium (K)
                  </Label>
                  <Input 
                    type="number" 
                    value={formData.potassium}
                    onChange={(e) => setFormData({ ...formData, potassium: e.target.value })}
                    placeholder="5-205"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4" />
                    pH Level
                  </Label>
                  <Input 
                    type="number" 
                    step="0.1"
                    value={formData.pH}
                    onChange={(e) => setFormData({ ...formData, pH: e.target.value })}
                    placeholder="3.5-9.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <ThermometerSun className="h-4 w-4" />
                    Temperature (°C)
                  </Label>
                  <Input 
                    type="number" 
                    value={formData.temperature}
                    onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                    placeholder="8-43"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Droplets className="h-4 w-4" />
                    Humidity (%)
                  </Label>
                  <Input 
                    type="number" 
                    value={formData.humidity}
                    onChange={(e) => setFormData({ ...formData, humidity: e.target.value })}
                    placeholder="14-100"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <CloudRain className="h-4 w-4" />
                  Rainfall (mm)
                </Label>
                <Input 
                  type="number" 
                  value={formData.rainfall}
                  onChange={(e) => setFormData({ ...formData, rainfall: e.target.value })}
                  placeholder="20-300"
                />
              </div>

              <Button
                className="w-full"
                onClick={handlePredict}
                disabled={isPredicting}
              >
                {isPredicting ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Get Recommendations
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          <div className="lg:col-span-2 space-y-4">
            {showResults && topRecommendations.length > 0 ? (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold">
                    {predictionResult ? 'AI Prediction Result' : 'Recent Predictions'}
                  </h2>
                  <Button variant="outline" size="sm" onClick={handleExportReport}>
                    <Download className="mr-2 h-4 w-4" />
                    Export Report
                  </Button>
                </div>

                {topRecommendations.map((rec, index) => (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-3 rounded-lg bg-primary/10">
                            <Leaf className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold capitalize">
                              {rec.crop}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {rec.season}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant={
                            rec.confidence >= 90
                              ? "default"
                              : rec.confidence >= 70
                              ? "secondary"
                              : "outline"
                          }
                          className="text-lg px-3 py-1"
                        >
                          {rec.confidence}% Match
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Confidence Score</span>
                            <span>{rec.confidence}%</span>
                          </div>
                          <Progress value={rec.confidence} className="h-2" />
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Soil Type</p>
                            <p className="font-medium capitalize">{rec.soilType}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">pH Level</p>
                            <p className="font-medium">{rec.inputData.pH}</p>
                          </div>
                        </div>

                        <div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Growing Tips:
                          </p>
                          <ul className="text-sm space-y-1">
                            {getCropTips(rec.crop).map((tip, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-primary mt-1">•</span>
                                {tip}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t">
                          <div>
                            <p className="text-muted-foreground">NPK</p>
                            <p className="font-medium">
                              {rec.inputData.nitrogen}-{rec.inputData.phosphorus}-{rec.inputData.potassium}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Temp</p>
                            <p className="font-medium">{rec.inputData.temperature}°C</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Rainfall</p>
                            <p className="font-medium">{rec.inputData.rainfall}mm</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </>
            ) : (
              <Card className="h-[400px] flex items-center justify-center">
                <div className="text-center">
                  <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">
                    No Recommendations Yet
                  </h3>
                  <p className="text-muted-foreground max-w-md">
                    {myDevices.length === 0 
                      ? 'Please add a device first to get sensor data'
                      : 'Fill in the soil and climate data to get AI-powered crop recommendations'
                    }
                  </p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </FarmerDashboardLayout>
  );
}
