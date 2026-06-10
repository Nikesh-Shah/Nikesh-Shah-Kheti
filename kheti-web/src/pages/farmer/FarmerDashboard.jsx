/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/preserve-manual-memoization */
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  MapPin, 
  Droplets, 
  Thermometer, 
  Wind, 
  Activity,
  Package,
  ShoppingCart,
  TrendingUp,
  Plus,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  Brain,
  Loader2,
  DollarSign,
  IndianRupee,
  Bell
} from "lucide-react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useMemo, useState, useEffect } from "react";
import { getSocket } from "@/config/socket";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { useGetDevicesByFarmerIdQuery } from "@/store/api/deviceApi";
import { useGetAllSensorReadingsQuery } from "@/store/api/sensorReadingApi";
import { useGetPredictionsByFarmerQuery } from "@/store/api/mlApi";
import { useGetUserNotificationsQuery } from "@/store/api/notificationApi";

const FarmerDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const socket = getSocket();

  const getDeviceId = (device) => device?.device_id ?? device?.id;
  const getDeviceName = (device) => device?.device_name ?? device?.name ?? 'Unknown Device';
  const getReadingDeviceId = (reading) => reading?.device_id ?? reading?.deviceId;
  // Prefer server receive time to keep dashboard updates in sync with live POSTs.
  const getReadingTime = (reading) => reading?.received_at ?? reading?.receivedAt ?? reading?.timestamp ?? reading?.createdAt;
  const getPhValue = (reading) => reading?.ph ?? reading?.pH;
  const getMoistureValue = (reading) => reading?.moisture ?? reading?.soilMoisture ?? reading?.rainfall ?? 0;
  
  // State for real-time socket notifications only
  const [socketNotifications, setSocketNotifications] = useState([]);
  
  // Fetch data from APIs
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const devicesQueryOptions = useMemo(() => ({
    skip: !user?.farmer?.farmer_id,
    pollingInterval: 10000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  }), [user?.farmer?.farmer_id]);
  const { data: devicesData, isLoading: devicesLoading } = useGetDevicesByFarmerIdQuery(user?.farmer?.farmer_id, devicesQueryOptions);

  const sensorQueryOptions = useMemo(() => ({
    pollingInterval: 5000,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  }), []);
  const { data: sensorReadingsData, isLoading: sensorLoading } = useGetAllSensorReadingsQuery(undefined, sensorQueryOptions);

  const { data: predictionsData, isLoading: predictionsLoading } = useGetPredictionsByFarmerQuery();

  const notificationsQueryOptions = useMemo(() => ({ skip: !user?.id, pollingInterval: 30000 }), [user?.id]);
  const { data: notificationsData, isLoading: notificationsLoading } = useGetUserNotificationsQuery(user?.id, notificationsQueryOptions);

  // Filter data for current farmer
  const myProducts = useMemo(() => 
    productsData?.filter(p => p.farmer_id === user?.farmer?.farmer_id) || [],
    [productsData, user?.farmer?.farmer_id]
  );

  const myProductIds = useMemo(() => 
    myProducts.map(p => p.product_id),
    [myProducts]
  );

  const myOrders = useMemo(() => 
    ordersData?.filter(o => 
      o.order_items?.some(item => myProductIds.includes(item.product_id))
    ) || [],
    [ordersData, myProducts]
  );

  const myDevices = useMemo(() => 
    devicesData || [],
    [devicesData]
  );

  const allSensorReadings = useMemo(() => 
    sensorReadingsData || [],
    [sensorReadingsData]
  );

  const myPredictions = useMemo(() => 
    predictionsData?.data?.predictions || [],
    [predictionsData]
  );

  // Combine API notifications with socket notifications
  const notifications = useMemo(() => {
    const apiNotifications = notificationsData?.data || [];
    return [...socketNotifications, ...apiNotifications].slice(0, 10);
  }, [notificationsData, socketNotifications]);

  // Request browser notification permission
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Socket.IO real-time notifications and critical alerts
  useEffect(() => {
    if (!socket) return;

    // Listen for general notifications
    const handleNotification = (notification) => {
      setSocketNotifications((prev) => [notification, ...prev].slice(0, 10)); // Keep last 10
    };

    // Listen for critical sensor alerts
    const handleSensorAlert = (alert) => {
      console.log('🚨 Critical sensor alert:', alert);
      
      // Add to notifications with special styling
      const alertNotification = {
        type: alert.type,
        title: alert.severity === 'high' ? '🚨 Critical Alert' : '⚠️ Warning',
        message: alert.message,
        createdAt: new Date(),
        data: alert,
      };
      
      setSocketNotifications((prev) => [alertNotification, ...prev].slice(0, 10));
      
      // Optional: Browser notification for critical alerts
      if (alert.severity === 'high' && 'Notification' in window && Notification.permission === 'granted') {
        new Notification(alert.message, {
          icon: '/logo.png',
          badge: '/logo.png',
        });
      }
    };

    socket.on("notification", handleNotification);
    socket.on("sensor:alert", handleSensorAlert);

    return () => {
      socket.off("notification", handleNotification);
      socket.off("sensor:alert", handleSensorAlert);
    };
  }, [socket]);

  // Calculate stats
  const stats = useMemo(() => {
    const pendingOrders = myOrders.filter(o => o.status === 'PENDING').length;
    
    // Calculate total earnings only from this farmer's items
    const totalRevenue = myOrders
      .filter(o => o.status === 'DELIVERED')
      .reduce((sum, o) => {
        const farmerItems = o.order_items?.filter(item => item.farmer_id === user?.farmer?.farmer_id) || [];
        const farmerTotal = farmerItems.reduce((itemSum, item) => itemSum + (item.line_total || 0), 0);
        return sum + farmerTotal;
      }, 0);
    
    // Calculate this month's earnings only from this farmer's items
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const thisMonthEarnings = myOrders
      .filter(o => o.status === 'DELIVERED' && new Date(o.order_date) >= firstDayOfMonth)
      .reduce((sum, o) => {
        const farmerItems = o.order_items?.filter(item => item.farmer_id === user?.farmer?.farmer_id) || [];
        const farmerTotal = farmerItems.reduce((itemSum, item) => itemSum + (item.line_total || 0), 0);
        return sum + farmerTotal;
      }, 0);
    
    const totalEarnings = totalRevenue;
    
    const criticalAlerts = allSensorReadings.filter(r => {
      const deviceId = getReadingDeviceId(r);
      const isMyDevice = myDevices.some((d) => getDeviceId(d) === deviceId);
      return isMyDevice && (
        (getMoistureValue(r) && getMoistureValue(r) < 40) ||
        (getPhValue(r) && (getPhValue(r) < 5.5 || getPhValue(r) > 7.5))
      );
    }).length;

    return [
      { label: "Total Farms", value: myDevices.length.toString(), icon: MapPin, change: "Active devices", color: "text-primary" },
      { label: "Total Earnings", value: `रू ${(totalEarnings / 1000).toFixed(1)}K`, icon: IndianRupee, change: `रू${(thisMonthEarnings / 1000).toFixed(1)}K this month`, color: "text-green-600" },
      { label: "Active Products", value: myProducts.length.toString(), icon: Package, change: `${pendingOrders} pending orders`, color: "text-accent" },
      { label: "Sensor Alerts", value: criticalAlerts.toString(), icon: AlertTriangle, change: criticalAlerts > 0 ? "Needs attention" : "All good", color: criticalAlerts > 0 ? "text-destructive" : "text-primary" },
    ];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [myDevices, myProducts, myOrders, allSensorReadings]);

  // Prepare sensor chart data from recent readings
  const sensorData = useMemo(() => {
    if (!allSensorReadings.length || !myDevices.length) return [];
    
    const myDeviceIds = myDevices.map((d) => getDeviceId(d));
    const myReadings = allSensorReadings
      .filter((r) => myDeviceIds.includes(getReadingDeviceId(r)))
      .sort((a, b) => new Date(getReadingTime(b)) - new Date(getReadingTime(a)))
      .slice(0, 6)
      .reverse();

    return myReadings.map(r => {
      const time = new Date(getReadingTime(r)).toLocaleTimeString('en-US', {
        hour: 'numeric', 
        hour12: true 
      });
      return {
        time,
        moisture: getMoistureValue(r),
        temperature: r.temperature || 0,
        humidity: r.humidity || 0,
      };
    });
  }, [allSensorReadings, myDevices]);

  // Prepare recent orders with product details
  const recentOrders = useMemo(() => {
    return [...myOrders]
      .sort((a, b) => new Date(b.order_date) - new Date(a.order_date))
      .slice(0, 3)
      .map(order => {
        // Get first order item that belongs to this farmer
        const myItem = order.order_items?.find(item => item.farmer_id === user?.farmer?.farmer_id);
        const product = myProducts.find(p => p.product_id === myItem?.product_id);
        
        // Calculate total for this farmer's items only
        const myTotal = order.order_items
          ?.filter(item => item.farmer_id === user?.farmer?.farmer_id)
          ?.reduce((sum, item) => sum + (item.line_total || 0), 0) || 0;
        
        const buyerName = order.user?.buyer 
          ? `${order.user.buyer.first_name} ${order.user.buyer.last_name}`.trim()
          : order.user?.email || 'Unknown Buyer';
        
        return {
          id: order.order_id,
          product: product?.name || myItem?.product?.name || 'Unknown Product',
          buyer: buyerName,
          amount: `रू${myTotal.toLocaleString()}`,
          status: order.status?.toLowerCase() || 'pending',
        };
      });
  }, [myOrders, myProducts, user?.farmer?.farmer_id]);

  // Generate alerts from sensor readings and real-time notifications
  const alerts = useMemo(() => {
    const alertsList = [];
    
    // Add real-time notifications first
    notifications.forEach(notif => {
      const notificationTime = notif.createdAt || notif.created_at;
      const timeDiff = new Date().getTime() - new Date(notificationTime).getTime();
      const minutesAgo = Math.floor(timeDiff / (1000 * 60));
      const hoursAgo = Math.floor(minutesAgo / 60);
      const timeStr = minutesAgo < 1 ? 'Just now' : 
                      minutesAgo < 60 ? `${minutesAgo} min ago` : 
                      `${hoursAgo} hours ago`;
      
      alertsList.push({
        type: notif.type === 'order' || notif.type === 'payment' ? 'success' : 'warning',
        message: notif.message || notif.title,
        time: timeStr,
      });
    });
    
    // Add sensor-based alerts if no notifications
    if (alertsList.length === 0) {
      const myDeviceIds = myDevices.map((d) => getDeviceId(d));
      const recentReadings = allSensorReadings
        .filter((r) => myDeviceIds.includes(getReadingDeviceId(r)))
        .sort((a, b) => new Date(getReadingTime(b)) - new Date(getReadingTime(a)))
        .slice(0, 10);

      const currentTime = new Date().getTime();
      
      recentReadings.forEach(reading => {
        const device = myDevices.find((d) => getDeviceId(d) === getReadingDeviceId(reading));
        const deviceName = getDeviceName(device);
        const timeDiff = currentTime - new Date(getReadingTime(reading)).getTime();
        const hoursAgo = Math.floor(timeDiff / (1000 * 60 * 60));
        const timeStr = hoursAgo < 1 ? 'Just now' : `${hoursAgo} hours ago`;
        const moisture = getMoistureValue(reading);
        const ph = getPhValue(reading);

        if (moisture && moisture < 40) {
          alertsList.push({
            type: 'warning',
            message: `Low moisture/rainfall (${moisture}%) in ${deviceName}`,
            time: timeStr,
          });
        }
        if (ph && (ph < 5.5 || ph > 7.5)) {
          alertsList.push({
            type: 'warning',
            message: `pH level ${ph < 5.5 ? 'below' : 'above'} optimal in ${deviceName}`,
            time: timeStr,
          });
        }
        if (reading.temperature && moisture && moisture > 60 && reading.temperature > 20 && reading.temperature < 30) {
          alertsList.push({
            type: 'success',
            message: `Optimal conditions in ${deviceName}`,
            time: timeStr,
          });
        }
      });
    }

    return alertsList.slice(0, 3);
  }, [allSensorReadings, myDevices, notifications]);

  // Prepare crop recommendations from ML predictions
  const cropRecommendations = useMemo(() => {
    if (!myPredictions || myPredictions.length === 0) {
      return [
        { crop: 'No Data', confidence: 0, reason: 'Add sensor data to get AI recommendations' }
      ];
    }

    return [...myPredictions]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 3)
      .map(pred => ({
        crop: pred.recommended_crop || 'Unknown',
        confidence: Math.round((pred.confidence || 0) * 100),
        reason: pred.input_data
          ? `pH: ${pred.input_data.ph ?? 'N/A'}, N: ${pred.input_data.nitrogen ?? 'N/A'}`
          : 'Based on sensor data',
      }));
  }, [myPredictions]);

  // Get latest sensor reading for current stats
  const latestReading = useMemo(() => {
    if (!allSensorReadings.length || !myDevices.length) return null;
    
    const myDeviceIds = myDevices.map((d) => getDeviceId(d));
    const myReadings = allSensorReadings
      .filter((r) => myDeviceIds.includes(getReadingDeviceId(r)))
      .sort((a, b) => new Date(getReadingTime(b)) - new Date(getReadingTime(a)));
    
    return myReadings[0] || null;
  }, [allSensorReadings, myDevices]);

  const isLoading = productsLoading || ordersLoading || devicesLoading || sensorLoading || predictionsLoading || notificationsLoading;

  if (isLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Welcome back, {user?.name || 'Farmer'}! 
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening with your farms today
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/farmer/farms">
              <Button variant="outline" size="sm">
                <MapPin className="h-4 w-4 mr-2" />
                View Farms
              </Button>
            </Link>
            <Link to="/farmer/products">
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} variant="stat" className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                      <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                      <p className={`text-xs mt-2 ${stat.color}`}>{stat.change}</p>
                    </div>
                    <div className={`p-2.5 rounded-lg bg-primary/10 ${stat.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Sensor Data Chart */}
          <Card variant="elevated" className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Sensor Readings</CardTitle>
                  <CardDescription>Real-time data from your IoT sensors</CardDescription>
                </div>
                <Link to="/farmer/sensors">
                  <Button variant="ghost" size="sm">
                    View All
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {sensorData.length > 0 ? (
                <>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={sensorData}>
                        <defs>
                          <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(142, 55%, 28%)" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="hsl(142, 55%, 28%)" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(142, 20%, 88%)" />
                        <XAxis dataKey="time" stroke="hsl(142, 15%, 45%)" fontSize={12} />
                        <YAxis stroke="hsl(142, 15%, 45%)" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: "hsl(0, 0%, 100%)", 
                            border: "1px solid hsl(142, 20%, 88%)",
                            borderRadius: "8px"
                          }} 
                        />
                        <Area 
                          type="monotone" 
                          dataKey="moisture" 
                          stroke="hsl(142, 55%, 28%)" 
                          strokeWidth={2}
                          fill="url(#colorMoisture)" 
                          name="Moisture %"
                        />
                        <Line 
                          type="monotone" 
                          dataKey="temperature" 
                          stroke="hsl(142, 65%, 42%)" 
                          strokeWidth={2}
                          dot={false}
                          name="Temp °C"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex items-center justify-center gap-6 mt-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-primary" />
                      <span className="text-muted-foreground">Moisture</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-accent" />
                      <span className="text-muted-foreground">Temperature</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-64 flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Activity className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No sensor data available</p>
                    <p className="text-sm mt-1">Add devices to start tracking</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card variant="sensor">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Recent Alerts & Notifications
                </CardTitle>
                {notifications.length > 0 && (
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                    {notifications.length}
                  </span>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {alerts.length > 0 ? (
                <div className="space-y-4">
                  {alerts.map((alert, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                      {alert.type === "warning" ? (
                        <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-foreground">{alert.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{alert.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No notifications</p>
                  <p className="text-sm mt-1">All systems normal</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Orders</CardTitle>
                  <CardDescription>Latest orders from buyers</CardDescription>
                </div>
                <Link to="/farmer/orders">
                  <Button variant="ghost" size="sm">View All</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {recentOrders.length > 0 ? (
                <div className="space-y-3">
                  {recentOrders.map((order) => (
                    <div key={order.id} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Package className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{order.product}</p>
                          <p className="text-xs text-muted-foreground">{order.buyer}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-foreground">{order.amount}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          order.status === "pending" ? "bg-yellow-100 text-yellow-700" :
                          order.status === "approved" || order.status === "confirmed" ? "bg-blue-100 text-blue-700" :
                          order.status === "completed" || order.status === "delivered" ? "bg-green-100 text-green-700" :
                          "bg-gray-100 text-gray-700"
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No orders yet</p>
                  <p className="text-sm mt-1">Orders will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Crop Recommendations */}
          <Card variant="sensor">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Brain className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle>AI Crop Recommendations</CardTitle>
                  <CardDescription>Based on your soil and weather data</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {cropRecommendations.length > 0 && cropRecommendations[0].crop !== 'No Data' ? (
                <div className="space-y-4">
                  {cropRecommendations.map((rec, index) => (
                    <div key={index} className="p-4 rounded-lg border border-border bg-card">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-foreground">{rec.crop}</span>
                        <span className="text-sm font-medium text-primary">{rec.confidence}% match</span>
                      </div>
                      <div className="w-full bg-secondary rounded-full h-2 mb-2">
                        <div 
                          className="bg-gradient-to-r from-primary to-accent h-2 rounded-full transition-all"
                          style={{ width: `${rec.confidence}%` }}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  <Brain className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No AI recommendations yet</p>
                  <p className="text-sm mt-1">{cropRecommendations[0]?.reason || 'Add sensor data to get predictions'}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Current Sensor Readings */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { 
              label: "Soil Moisture", 
              value: latestReading ? `${getMoistureValue(latestReading)}%` : "N/A",
              icon: Droplets, 
              status: latestReading ? (getMoistureValue(latestReading) >= 40 ? "optimal" : "low") : "optimal"
            },
            { 
              label: "Temperature", 
              value: latestReading?.temperature ? `${latestReading.temperature}°C` : "N/A", 
              icon: Thermometer, 
              status: latestReading?.temperature ? (latestReading.temperature >= 20 && latestReading.temperature <= 35 ? "optimal" : "low") : "optimal" 
            },
            { 
              label: "Humidity", 
              value: latestReading?.humidity ? `${latestReading.humidity}%` : "N/A", 
              icon: Wind, 
              status: "optimal" 
            },
            { 
              label: "Soil pH", 
              value: latestReading && getPhValue(latestReading) !== undefined ? Number(getPhValue(latestReading)).toFixed(1) : "N/A",
              icon: Activity, 
              status: latestReading && getPhValue(latestReading) !== undefined ? (getPhValue(latestReading) >= 5.5 && getPhValue(latestReading) <= 7.5 ? "optimal" : "low") : "optimal"
            },
          ].map((reading, index) => {
            const Icon = reading.icon;
            return (
              <Card key={reading.label} variant="sensor" className="animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${reading.status === "optimal" ? "bg-primary/10" : "bg-destructive/10"}`}>
                      <Icon className={`h-5 w-5 ${reading.status === "optimal" ? "text-primary" : "text-destructive"}`} />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">{reading.label}</p>
                      <p className="text-xl font-bold text-foreground">{reading.value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </FarmerDashboardLayout>
  );
};

export default FarmerDashboard;
