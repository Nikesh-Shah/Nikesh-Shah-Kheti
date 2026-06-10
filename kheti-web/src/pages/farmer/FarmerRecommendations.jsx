/* eslint-disable react-hooks/set-state-in-effect */
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import CropDetailedGuide from "@/components/Farmer/recommendations/CropDetailedGuide";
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
  Check,
  ArrowLeft,
  Trash2,
} from "lucide-react";
import { useState, useMemo, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { 
  useGetCropPredictionMutation, 
  useGetPredictionsByFarmerQuery,
  useGetMyDistrictRainfallQuery,
  useLazyGetCropGrowingTipsQuery,
  useDeletePredictionMutation
} from "@/store/api/mlApi";
import { useGetDevicesByFarmerIdQuery } from "@/store/api/deviceApi";
import { useGetAllSensorReadingsQuery } from "@/store/api/sensorReadingApi";
import { 
  useGetFarmsByFarmerIdQuery,
  useUpdateFarmMutation 
} from "@/store/api/farmApi";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function FarmerRecommendations() {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const navigate = useNavigate();
  const [selectedDeviceId, setSelectedDeviceId] = useState("");
  const [showResults, setShowResults] = useState(true); // Always show results section (will show historical or new predictions)
  const [predictionResult, setPredictionResult] = useState(null);
  const [applyToFarmDialog, setApplyToFarmDialog] = useState(false);
  const [selectedFarmId, setSelectedFarmId] = useState("");
  const [cropToApply, setCropToApply] = useState("");
  const [detailedGuideOpen, setDetailedGuideOpen] = useState(false);
  const [selectedCropForGuide, setSelectedCropForGuide] = useState("");
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [predictionToDelete, setPredictionToDelete] = useState(null);
  const [lastAppliedInfo, setLastAppliedInfo] = useState(null);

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
  const devicesQueryOptions = useMemo(() => ({ skip: !user?.farmer?.farmer_id }), [user?.farmer?.farmer_id]);
  const { data: devicesData, isLoading: devicesLoading } = useGetDevicesByFarmerIdQuery(user?.farmer?.farmer_id, devicesQueryOptions);

  const { data: sensorReadingsData } = useGetAllSensorReadingsQuery();
  const { data: predictionsData, isLoading: predictionsLoading } = useGetPredictionsByFarmerQuery();

  const rainfallQueryOptions = useMemo(() => ({ skip: !user?.farmer?.farmer_id }), [user?.farmer?.farmer_id]);
  const { data: districtRainfallData } = useGetMyDistrictRainfallQuery(undefined, rainfallQueryOptions);

  const [getCropPrediction, { isLoading: isPredicting }] = useGetCropPredictionMutation();

  const farmsQueryOptions = useMemo(() => ({ skip: !user?.farmer?.farmer_id }), [user?.farmer?.farmer_id]);
  const { data: farmsData, refetch: refetchFarms } = useGetFarmsByFarmerIdQuery(user?.farmer?.farmer_id, farmsQueryOptions);
  const [updateFarm, { isLoading: isUpdatingFarm }] = useUpdateFarmMutation();
  const [getCropGrowingTips] = useLazyGetCropGrowingTipsQuery();
  const [cropTips, setCropTips] = useState({});
  const [deletePrediction, { isLoading: isDeleting }] = useDeletePredictionMutation();

  const districtMonthlyRainfall = districtRainfallData?.data?.rainfall;
  const districtRainfallMonth = districtRainfallData?.data?.month;
  const districtRainfallDistrict = districtRainfallData?.data?.district;

  const getReadingTime = (reading) =>
    reading?.received_at ?? reading?.receivedAt ?? reading?.timestamp ?? reading?.createdAt ?? reading?.created_at;

  const getReadingPh = (reading) => reading?.ph ?? reading?.pH;
  const getReadingMoisture = (reading) => reading?.moisture ?? reading?.soilMoisture ?? reading?.rainfall;
  const getReadingEc = (reading) => reading?.ec ?? reading?.EC;

  const isRainfallAutoFilled = useMemo(() => {
    const hasDistrictMonthlyRainfall = districtRainfallData?.data?.rainfall !== undefined && districtRainfallData?.data?.rainfall !== null;
    return Boolean(hasDistrictMonthlyRainfall);
  }, [districtRainfallData]);

  const myDevices = useMemo(() => 
    devicesData || [],
    [devicesData]
  );

  const allSensorReadings = useMemo(() => 
    Array.isArray(sensorReadingsData) ? sensorReadingsData : (sensorReadingsData?.data || []),
    [sensorReadingsData]
  );

  const latestSelectedDeviceReading = useMemo(() => {
    if (!selectedDeviceId || allSensorReadings.length === 0) return null;

    const deviceReadings = allSensorReadings
      .filter((r) => (r.device_id ?? r.deviceId) === parseInt(selectedDeviceId))
      .sort((a, b) => new Date(getReadingTime(b)) - new Date(getReadingTime(a)));

    return deviceReadings[0] || null;
  }, [selectedDeviceId, allSensorReadings]);

  const myPredictions = useMemo(() => 
    predictionsData?.data?.predictions || [],
    [predictionsData]
  );

  const myFarms = useMemo(() => 
    farmsData || [],
    [farmsData]
  );

  // Auto-fill form when device is selected
  useEffect(() => {
    if (!latestSelectedDeviceReading) return;

    setFormData((prev) => ({
      nitrogen: latestSelectedDeviceReading.nitrogen?.toString() || "",
      phosphorus: latestSelectedDeviceReading.phosphorus?.toString() || "",
      potassium: latestSelectedDeviceReading.potassium?.toString() || "",
      pH: getReadingPh(latestSelectedDeviceReading)?.toString() || "",
      temperature: latestSelectedDeviceReading.temperature?.toString() || "",
      humidity: latestSelectedDeviceReading.humidity?.toString() || "",
      rainfall: prev.rainfall,
    }));
  }, [latestSelectedDeviceReading]);

  // Auto-fill rainfall using current month and farmer district data.
  useEffect(() => {
    const monthlyRainfall = districtRainfallData?.data?.rainfall;
    if (monthlyRainfall === undefined || monthlyRainfall === null) {
      return;
    }

    setFormData((prev) => ({
      ...prev,
      rainfall: monthlyRainfall.toString(),
    }));
  }, [districtRainfallData]);

  // Auto-show results if historical predictions exist
  useEffect(() => {
    if (myPredictions.length > 0) {
      setShowResults(true);
    }
  }, [myPredictions]);

  const handlePredict = async () => {
    if (!formData.nitrogen || !formData.phosphorus || !formData.potassium || !formData.pH || 
        !formData.temperature || !formData.humidity || !formData.rainfall) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const result = await getCropPrediction({
        nitrogen: parseFloat(formData.nitrogen),
        phosphorus: parseFloat(formData.phosphorus),
        potassium: parseFloat(formData.potassium),
        ph: parseFloat(formData.pH),
        temperature: parseFloat(formData.temperature),
        humidity: parseFloat(formData.humidity),
        rainfall: parseFloat(formData.rainfall),
        farmerId: user?.farmer?.farmer_id,
      }).unwrap();
      
      // Map backend response to frontend format
      const mappedResult = {
        predictedCrop: result.data.recommended_crop,
        confidence: result.data.confidence || 0.85, // Default confidence if not provided
        soilType: 'Based on input data',
        modelAccuracy: result.data.model_accuracy || null,
        growing_tips: result.data.growing_tips || [],
      };
      
      setPredictionResult(mappedResult);
      setShowResults(true);
    } catch (error) {
      console.error('Prediction failed:', error);
      toast.error(error?.data?.message || 'Failed to get crop prediction. Please try again.');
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

  const handleApplyToFarm = async () => {
    // If coming from farm form, just return with the crop filled
    if (location.state?.fromFarmForm) {
      const farmData = {
        ...location.state.farmData,
        current_crop: cropToApply,
      };
      toast.success(`${cropToApply} selected! Complete your farm details.`);
      navigate("/farmer/farms", {
        state: { returnToFarm: true, farmData }
      });
      return;
    }

    // Otherwise, update existing farm
    if (!selectedFarmId || !cropToApply) {
      toast.error('Please select a farm');
      return;
    }

    try {
      const farm = myFarms.find(f => f.farm_id === parseInt(selectedFarmId));
      if (!farm) {
        toast.error('Farm not found');
        return;
      }

      await updateFarm({
        id: farm.farm_id,
        data: {
          name: farm.name,
          location: farm.location,
          area: farm.area,
          area_unit: farm.area_unit,
          soil_type: farm.soil_type,
          current_crop: cropToApply,
        },
      }).unwrap();

      await refetchFarms();

      setLastAppliedInfo({
        farmId: farm.farm_id,
        farmName: farm.name,
        crop: cropToApply,
      });

      toast.success(`${cropToApply} has been applied to ${farm.name}!`);
      setApplyToFarmDialog(false);
      setSelectedFarmId("");
      setCropToApply("");

      // Navigate to farms so user can immediately verify updated crop assignment.
      navigate("/farmer/farms", {
        state: {
          refreshFarms: true,
          updatedFarmId: farm.farm_id,
        },
      });
    } catch (error) {
      console.error('Failed to update farm:', error);
      toast.error(error?.data?.error || 'Failed to update farm');
    }
  };

  const openApplyDialog = (cropName) => {
    setCropToApply(cropName);
    setApplyToFarmDialog(true);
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
        growingTips: predictionResult.growing_tips || [],
        recId: predictionResult.rec_id,
      }];
    }
    
    // Show historical predictions
    return [...myPredictions]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 3)
      .map(pred => ({
        crop: pred.recommended_crop || 'Unknown',
        confidence: Math.round((pred.confidence || 0.85) * 100),
        season: new Date(pred.created_at).toLocaleDateString(),
        soilType: 'Historical data',
        inputData: {
          nitrogen: pred.input_data?.nitrogen || 0,
          phosphorus: pred.input_data?.phosphorus || 0,
          potassium: pred.input_data?.potassium || 0,
          pH: pred.input_data?.ph || 0,
          temperature: pred.input_data?.temperature || 0,
          humidity: pred.input_data?.humidity || 0,
          rainfall: pred.input_data?.rainfall || 0,
        },
        growingTips: pred.growing_tips || [],
        recId: pred.rec_id,
      }));
  }, [predictionResult, myPredictions, formData]);

  const handleDeletePrediction = async () => {
    if (!predictionToDelete) return;

    try {
      await deletePrediction(predictionToDelete).unwrap();
      toast.success('Prediction deleted successfully');
      setDeleteDialog(false);
      setPredictionToDelete(null);
    } catch (error) {
      console.error('Failed to delete prediction:', error);
      toast.error(error?.data?.message || 'Failed to delete prediction');
    }
  };

  const openDeleteDialog = (recId) => {
    setPredictionToDelete(recId);
    setDeleteDialog(true);
  };

  // Fetch crop tips from Gemini API - now only for fallback if tips not stored
  const fetchCropTips = useCallback(async (cropName) => {
    if (!cropName) return [];
    
    // Check if we already have tips for this crop
    if (cropTips[cropName]) {
      return cropTips[cropName];
    }

    try {
      const result = await getCropGrowingTips(cropName).unwrap();
      const tips = result?.data?.tips || [];
      setCropTips(prev => ({ ...prev, [cropName]: tips }));
      return tips;
    } catch (error) {
      console.error('Failed to fetch crop tips:', error);
      // Return fallback tips
      const fallbackTips = [
        'Maintain optimal soil pH levels',
        'Ensure proper drainage',
        'Follow recommended fertilizer schedule',
      ];
      setCropTips(prev => ({ ...prev, [cropName]: fallbackTips }));
      return fallbackTips;
    }
  }, [cropTips, getCropGrowingTips]);

  const recommendationCropKeys = useMemo(
    () => topRecommendations.map((r) => r.crop).join(','),
    [topRecommendations]
  );

  // Load tips for all recommendations (both new and historical)
  useEffect(() => {
    const loadTips = async () => {
      for (const rec of topRecommendations) {
        if (rec.crop && !cropTips[rec.crop]) {
          await fetchCropTips(rec.crop);
        }
      }
    };
    
    if (topRecommendations.length > 0) {
      loadTips();
    }
  }, [recommendationCropKeys, topRecommendations, cropTips, fetchCropTips]);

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
        <div className="flex items-center gap-4">
          {location.state?.fromFarmForm && (
            <Button variant="ghost" size="icon" onClick={() => navigate("/farmer/farms")}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
          )}
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-primary" />
              AI Crop Recommendations
            </h1>
            <p className="text-muted-foreground">
              {location.state?.fromFarmForm 
                ? "Get AI-powered crop suggestions for your new farm"
                : "Get AI-powered crop suggestions based on your soil and climate data"}
            </p>
          </div>
        </div>

        {location.state?.fromFarmForm && (
          <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
            <p className="text-sm flex items-center gap-2">
              <Info className="h-4 w-4 text-primary" />
              <span>
                Select a recommended crop below by clicking <strong>"Use This Crop"</strong> to continue adding your farm.
              </span>
            </p>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Input Form */}
          <Card className="lg:col-span-1 h-fit self-start">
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
                      <SelectItem key={device.device_id} value={device.device_id.toString()}>
                        {device.device_name || `Device ${device.device_id}`}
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

              {selectedDeviceId && latestSelectedDeviceReading && (
                <div className="p-3 border border-border rounded-lg bg-card space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">Latest Sensor Snapshot</p>
                  </div>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <p>Nitrogen: <span className="text-foreground font-medium">{Number(latestSelectedDeviceReading.nitrogen ?? 0).toFixed(2)}</span></p>
                    <p>Phosphorus: <span className="text-foreground font-medium">{Number(latestSelectedDeviceReading.phosphorus ?? 0).toFixed(2)}</span></p>
                    <p>Potassium: <span className="text-foreground font-medium">{Number(latestSelectedDeviceReading.potassium ?? 0).toFixed(2)}</span></p>
                    <p>Temperature: <span className="text-foreground font-medium">{Number(latestSelectedDeviceReading.temperature ?? 0).toFixed(2)}</span></p>
                    <p>Humidity: <span className="text-foreground font-medium">{Number(latestSelectedDeviceReading.humidity ?? 0).toFixed(2)}</span></p>
                    <p>pH: <span className="text-foreground font-medium">{Number(getReadingPh(latestSelectedDeviceReading) ?? 0).toFixed(2)}</span></p>
                    <p>Rainfall (Sensor): <span className="text-foreground font-medium">{Number(latestSelectedDeviceReading.rainfall ?? 0).toFixed(2)}</span></p>
                    <p>Moisture: <span className="text-foreground font-medium">{Number(getReadingMoisture(latestSelectedDeviceReading) ?? 0).toFixed(2)}</span></p>
                    <p>
                      Rainfall (District{districtRainfallMonth ? ` - ${districtRainfallMonth}` : ''}):
                      <span className="text-foreground font-medium"> {districtMonthlyRainfall !== undefined && districtMonthlyRainfall !== null ? Number(districtMonthlyRainfall).toFixed(2) : 'N/A'}</span>
                      {districtRainfallDistrict ? <span className="text-[10px] text-muted-foreground"> ({districtRainfallDistrict})</span> : null}
                    </p>
                    <p className="col-span-2">EC: <span className="text-foreground font-medium">{getReadingEc(latestSelectedDeviceReading) !== undefined && getReadingEc(latestSelectedDeviceReading) !== null ? Number(getReadingEc(latestSelectedDeviceReading)).toFixed(2) : 'N/A'}</span></p>
                  </div>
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
                  disabled={isRainfallAutoFilled}
                />
                {isRainfallAutoFilled && (
                  <p className="text-xs text-muted-foreground">
                    Rainfall is auto-filled from your district/month data and cannot be edited manually.
                  </p>
                )}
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
                    {predictionResult ? 'Top Crop Recommendations' : 'Recent Predictions'}
                  </h2>
                  <Button variant="outline" size="sm" onClick={handleExportReport}>
                    <Download className="mr-2 h-4 w-4" />
                    Export Report
                  </Button>
                </div>

                {topRecommendations.map((rec, index) => (
                  <Card key={index} className="relative">
                    {!predictionResult && rec.recId && (
                      <button
                        onClick={() => openDeleteDialog(rec.recId)}
                        disabled={isDeleting}
                        className="absolute top-4 right-4 p-2 rounded-full hover:bg-green-100 dark:hover:bg-green-950 transition-colors group"
                        title="Delete prediction"
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground group-hover:text-red-500 transition-colors" />
                      </button>
                    )}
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
                              Best for {rec.season}
                            </p>
                              {lastAppliedInfo && (lastAppliedInfo.crop || '').toLowerCase() === (rec.crop || '').toLowerCase() && (
                                <Badge variant="secondary" className="mt-2 text-xs">
                                  Applied to {lastAppliedInfo.farmName}
                                </Badge>
                              )}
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

                        {predictionResult && (
                          <div className="p-3 bg-primary/5 rounded-lg border border-primary/20">
                            <p className="text-xs text-muted-foreground mb-1">Prediction Confidence</p>
                            <p className="text-2xl font-bold text-primary">
                              {rec.confidence}% Match
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              AI model confidence in this recommendation
                            </p>
                          </div>
                        )}

                        <div>
                          <p className="text-sm text-muted-foreground mb-2">
                            Growing Tips:
                          </p>
                          {rec.growingTips && rec.growingTips.length > 0 ? (
                            <ul className="text-sm space-y-1">
                              {rec.growingTips.map((tip, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-primary mt-1">•</span>
                                  {tip}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="text-sm text-muted-foreground italic">
                              No tips available for this crop
                            </div>
                          )}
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

                        <div className="flex gap-2">
                          {location.state?.fromFarmForm ? (
                            <>
                              <Button 
                                className="flex-1"
                                onClick={() => openApplyDialog(rec.crop)}
                              >
                                <Check className="mr-2 h-4 w-4" />
                                Use This Crop
                              </Button>
                              <Button 
                                variant="outline"
                                onClick={() => {
                                  setSelectedCropForGuide(rec.crop);
                                  setDetailedGuideOpen(true);
                                }}
                              >
                                View Detailed Guide
                              </Button>
                            </>
                          ) : (
                            <>
                              {predictionResult && (
                                <Button 
                                  className="flex-1" 
                                  onClick={() => openApplyDialog(rec.crop)}
                                  disabled={isUpdatingFarm || myFarms.length === 0}
                                >
                                  <Check className="mr-2 h-4 w-4" />
                                  {myFarms.length === 0 ? 'No Farms Available' : 'Apply to Farm'}
                                </Button>
                              )}
                              <Button 
                                variant="outline" 
                                className={predictionResult ? "" : "w-full"}
                                onClick={() => {
                                  setSelectedCropForGuide(rec.crop);
                                  setDetailedGuideOpen(true);
                                }}
                              >
                                View Detailed Guide
                              </Button>
                            </>
                          )}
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

        {/* Apply to Farm Dialog */}
        <Dialog open={applyToFarmDialog} onOpenChange={setApplyToFarmDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Apply Crop to Farm</DialogTitle>
              <DialogDescription>
                {location.state?.fromFarmForm ? (
                  <>
                    Apply <strong className="capitalize">{cropToApply}</strong> and return to complete farm details
                  </>
                ) : (
                  <>
                    Select a farm to apply the recommended crop: <strong className="capitalize">{cropToApply}</strong>
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {location.state?.fromFarmForm ? (
                <div className="p-3 bg-primary/10 rounded-lg">
                  <p className="text-sm">
                    ✓ Crop <strong className="capitalize">{cropToApply}</strong> will be applied to your new farm. 
                    You'll return to the form to complete other details.
                  </p>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="farm">Select Farm</Label>
                    <Select value={selectedFarmId} onValueChange={setSelectedFarmId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a farm" />
                      </SelectTrigger>
                      <SelectContent>
                        {myFarms.map((farm) => (
                          <SelectItem key={farm.farm_id} value={farm.farm_id.toString()}>
                            {farm.name} {farm.current_crop && `(Currently: ${farm.current_crop})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {selectedFarmId && myFarms.find(f => f.farm_id === parseInt(selectedFarmId))?.current_crop && (
                    <div className="p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                      <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        ⚠️ This farm already has a crop set. Applying will replace it.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setApplyToFarmDialog(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleApplyToFarm} 
                disabled={isUpdatingFarm || (!location.state?.fromFarmForm && !selectedFarmId)}
              >
                {isUpdatingFarm ? 'Applying...' : location.state?.fromFarmForm ? 'Apply & Return' : 'Apply to Farm'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Prediction</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this prediction? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => {
                  setDeleteDialog(false);
                  setPredictionToDelete(null);
                }}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDeletePrediction}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Crop Detailed Guide Dialog */}
        <CropDetailedGuide
          crop={selectedCropForGuide}
          open={detailedGuideOpen}
          onOpenChange={setDetailedGuideOpen}
        />
      </div>
    </FarmerDashboardLayout>
  );
}
