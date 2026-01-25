import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  MapPin, 
  Package, 
  Activity,
  TrendingUp,
  TrendingDown,
  ShoppingCart,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Eye,
  MoreVertical
} from "lucide-react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const AdminDashboard = () => {
  const stats = [
    { label: "Total Farmers", value: "2,847", icon: Users, change: "+12%", trend: "up" },
    { label: "Total Buyers", value: "5,234", icon: Users, change: "+8%", trend: "up" },
    { label: "Active Farms", value: "4,521", icon: MapPin, change: "+15%", trend: "up" },
    { label: "IoT Devices", value: "892", icon: Activity, change: "+5%", trend: "up" },
  ];

  const marketplaceStats = [
    { label: "Total Products", value: "15,847", change: "+234 this week" },
    { label: "Active Orders", value: "1,247", change: "89 pending approval" },
    { label: "Total Revenue", value: "₹47.8L", change: "+18% vs last month" },
    { label: "Avg. Order Value", value: "₹3,840", change: "+5.2% increase" },
  ];

  const userGrowthData = [
    { month: "Jan", farmers: 1200, buyers: 2800 },
    { month: "Feb", farmers: 1400, buyers: 3100 },
    { month: "Mar", farmers: 1800, buyers: 3600 },
    { month: "Apr", farmers: 2100, buyers: 4000 },
    { month: "May", farmers: 2500, buyers: 4600 },
    { month: "Jun", farmers: 2847, buyers: 5234 },
  ];

  const ordersByCategory = [
    { name: "Grains", value: 35, color: "hsl(142, 55%, 28%)" },
    { name: "Vegetables", value: 28, color: "hsl(142, 65%, 42%)" },
    { name: "Fruits", value: 20, color: "hsl(142, 40%, 55%)" },
    { name: "Spices", value: 12, color: "hsl(142, 30%, 70%)" },
    { name: "Others", value: 5, color: "hsl(142, 20%, 85%)" },
  ];

  const recentUsers = [
    { name: "Ram Sharma", type: "Farmer", location: "Pokhara", status: "active", joined: "2 hours ago" },
    { name: "Sita Rai", type: "Buyer", location: "Kathmandu", status: "active", joined: "5 hours ago" },
    { name: "Hari Thapa", type: "Farmer", location: "Chitwan", status: "pending", joined: "1 day ago" },
    { name: "Krishna KC", type: "Buyer", location: "Biratnagar", status: "active", joined: "2 days ago" },
  ];

  const pendingListings = [
    { product: "Organic Basmati Rice", farmer: "Ram Sharma", price: "₹85/kg", quantity: "500 kg" },
    { product: "Fresh Red Tomatoes", farmer: "Gita Gurung", price: "₹40/kg", quantity: "200 kg" },
    { product: "Green Cardamom", farmer: "Bikram Rai", price: "₹1,200/kg", quantity: "50 kg" },
  ];

  const systemAlerts = [
    { type: "warning", message: "5 IoT devices offline in Jhapa district", time: "10 min ago" },
    { type: "info", message: "Database backup completed successfully", time: "1 hour ago" },
    { type: "success", message: "All API endpoints operational", time: "2 hours ago" },
  ];

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              System overview and management
            </p>
          </div>
          <div className="flex gap-3">
            <Link to="/admin/reports">
              <Button variant="outline" size="sm">
                <TrendingUp className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </Link>
            <Link to="/admin/users">
              <Button size="sm">
                <Users className="h-4 w-4 mr-2" />
                Manage Users
              </Button>
            </Link>
          </div>
        </div>

        {/* Main Stats */}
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
                      <div className="flex items-center gap-1 mt-2">
                        {stat.trend === "up" ? (
                          <TrendingUp className="h-3 w-3 text-primary" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-destructive" />
                        )}
                        <span className={`text-xs ${stat.trend === "up" ? "text-primary" : "text-destructive"}`}>
                          {stat.change}
                        </span>
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Marketplace Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {marketplaceStats.map((stat, index) => (
            <Card key={stat.label} className="animate-fade-in" style={{ animationDelay: `${(index + 4) * 50}ms` }}>
              <CardContent className="p-5">
                <p className="text-sm text-muted-foreground font-medium">{stat.label}</p>
                <p className="text-2xl font-bold text-foreground mt-1">{stat.value}</p>
                <p className="text-xs text-primary mt-2">{stat.change}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* User Growth Chart */}
          <Card variant="elevated" className="lg:col-span-2">
            <CardHeader>
              <CardTitle>User Growth</CardTitle>
              <CardDescription>Monthly registration trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={userGrowthData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(142, 20%, 88%)" />
                    <XAxis dataKey="month" stroke="hsl(142, 15%, 45%)" fontSize={12} />
                    <YAxis stroke="hsl(142, 15%, 45%)" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "hsl(0, 0%, 100%)", 
                        border: "1px solid hsl(142, 20%, 88%)",
                        borderRadius: "8px"
                      }} 
                    />
                    <Bar dataKey="farmers" fill="hsl(142, 55%, 28%)" radius={[4, 4, 0, 0]} name="Farmers" />
                    <Bar dataKey="buyers" fill="hsl(142, 65%, 42%)" radius={[4, 4, 0, 0]} name="Buyers" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Orders by Category */}
          <Card>
            <CardHeader>
              <CardTitle>Orders by Category</CardTitle>
              <CardDescription>Distribution of products sold</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ordersByCategory}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {ordersByCategory.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {ordersByCategory.map((cat) => (
                  <div key={cat.name} className="flex items-center gap-2 text-sm">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                    <span className="text-muted-foreground">{cat.name}</span>
                    <span className="ml-auto font-medium text-foreground">{cat.value}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Recent Users */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Registrations</CardTitle>
                  <CardDescription>New users joined the platform</CardDescription>
                </div>
                <Link to="/admin/users">
                  <Button variant="ghost" size="sm">View All</Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentUsers.map((user, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-sm font-semibold text-primary">
                          {user.name.split(" ").map(n => n[0]).join("")}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.type} • {user.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        user.status === "active" 
                          ? "bg-primary/10 text-primary" 
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {user.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{user.joined}</span>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* System Alerts */}
          <Card variant="sensor">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                System Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {systemAlerts.map((alert, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-secondary/50">
                    {alert.type === "warning" ? (
                      <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
                    ) : alert.type === "success" ? (
                      <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    ) : (
                      <Activity className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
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

        {/* Pending Listings */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Pending Listings for Approval</CardTitle>
                <CardDescription>New products awaiting review</CardDescription>
              </div>
              <Link to="/admin/marketplace">
                <Button variant="outline" size="sm">Review All</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Product</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Farmer</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Price</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Quantity</th>
                    <th className="text-right py-3 px-4 text-sm font-medium text-muted-foreground">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingListings.map((listing, index) => (
                    <tr key={index} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Package className="h-5 w-5 text-primary" />
                          </div>
                          <span className="text-sm font-medium text-foreground">{listing.product}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">{listing.farmer}</td>
                      <td className="py-3 px-4 text-sm font-medium text-foreground">{listing.price}</td>
                      <td className="py-3 px-4 text-sm text-muted-foreground">{listing.quantity}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="default" className="h-8">
                            <CheckCircle2 className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" className="h-8 text-destructive hover:text-destructive">
                            <XCircle className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminDashboardLayout>
  );
};

export default AdminDashboard;
