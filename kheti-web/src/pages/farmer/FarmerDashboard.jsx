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
  Brain
} from "lucide-react";
import { Link } from "react-router-dom";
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

const FarmerDashboard = () => {
  const stats = [
    { label: "Total Farms", value: "3", icon: MapPin, change: "+1 this month", color: "text-primary" },
    { label: "Active Products", value: "12", icon: Package, change: "4 pending orders", color: "text-accent" },
    { label: "Total Orders", value: "47", icon: ShoppingCart, change: "₹1.2L revenue", color: "text-primary" },
    { label: "Sensor Alerts", value: "2", icon: AlertTriangle, change: "Needs attention", color: "text-destructive" },
  ];

  const sensorData = [
    { time: "6AM", moisture: 65, temperature: 22, humidity: 78 },
    { time: "9AM", moisture: 58, temperature: 25, humidity: 72 },
    { time: "12PM", moisture: 45, temperature: 30, humidity: 65 },
    { time: "3PM", moisture: 42, temperature: 32, humidity: 58 },
    { time: "6PM", moisture: 55, temperature: 28, humidity: 68 },
    { time: "9PM", moisture: 62, temperature: 24, humidity: 75 },
  ];

  const recentOrders = [
    { id: "ORD-001", product: "Organic Rice", buyer: "Hari Thapa", amount: "₹4,500", status: "pending" },
    { id: "ORD-002", product: "Fresh Tomatoes", buyer: "Sita Rai", amount: "₹1,200", status: "approved" },
    { id: "ORD-003", product: "Green Chilies", buyer: "Krishna KC", amount: "₹800", status: "delivered" },
  ];

  const alerts = [
    { type: "warning", message: "Low soil moisture in Farm A - Paddy Field", time: "2 hours ago" },
    { type: "warning", message: "pH level below optimal in Farm B", time: "5 hours ago" },
    { type: "success", message: "Temperature optimal across all farms", time: "Just now" },
  ];

  const cropRecommendations = [
    { crop: "Wheat", confidence: 94, reason: "Ideal soil pH and temperature" },
    { crop: "Mustard", confidence: 87, reason: "Good moisture retention" },
    { crop: "Potato", confidence: 82, reason: "Suitable soil type" },
  ];

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Welcome back, Ram! 🌾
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
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card variant="sensor">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Recent Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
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
                        order.status === "approved" ? "bg-blue-100 text-blue-700" :
                        "bg-green-100 text-green-700"
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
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
            </CardContent>
          </Card>
        </div>

        {/* Current Sensor Readings */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Soil Moisture", value: "62%", icon: Droplets, status: "optimal" },
            { label: "Temperature", value: "28°C", icon: Thermometer, status: "optimal" },
            { label: "Humidity", value: "75%", icon: Wind, status: "optimal" },
            { label: "Soil pH", value: "6.2", icon: Activity, status: "low" },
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
