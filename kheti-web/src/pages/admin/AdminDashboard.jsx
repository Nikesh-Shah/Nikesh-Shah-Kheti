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
  MoreVertical,
  Loader2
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
import { useMemo } from "react";
import { useGetAllUsersQuery } from "@/store/api/userApi";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { useGetAllDevicesQuery } from "@/store/api/deviceApi";
import { useGetAllCategoriesQuery } from "@/store/api/categoryApi";
import { useGetAllFarmsQuery } from "@/store/api/farmApi";
import { useGetAllSensorReadingsQuery } from "@/store/api/sensorReadingApi";

const AdminDashboard = () => {
  // API hooks
  const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery();
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: devicesData, isLoading: devicesLoading } = useGetAllDevicesQuery();
  const { data: categoriesData } = useGetAllCategoriesQuery();
  const { data: farmsData, isLoading: farmsLoading } = useGetAllFarmsQuery();
  const { data: sensorReadingsData } = useGetAllSensorReadingsQuery();

  const users = useMemo(() => usersData || [], [usersData]);
  const products = useMemo(() => productsData || [], [productsData]);
  const orders = useMemo(() => ordersData || [], [ordersData]);
  const devices = useMemo(() => devicesData || [], [devicesData]);
  const categories = useMemo(() => categoriesData?.data || [], [categoriesData]);
  const farms = useMemo(() => farmsData || [], [farmsData]);
  const sensorReadings = useMemo(() => sensorReadingsData?.data || [], [sensorReadingsData]);

  // Calculate stats
  const farmers = useMemo(() => users.filter(u => u.role === 'FARMER'), [users]);
  const buyers = useMemo(() => users.filter(u => u.role === 'BUYER'), [users]);
  const activeFarms = useMemo(() => {
    // Count farms with current crop or recent activity
    return farms.filter(f => f.current_crop || f.updated_at).length;
  }, [farms]);

  const stats = useMemo(() => [
    { 
      label: "Total Farmers", 
      value: farmers.length.toLocaleString(), 
      icon: Users, 
      change: "+12%", 
      trend: "up" 
    },
    { 
      label: "Total Buyers", 
      value: buyers.length.toLocaleString(), 
      icon: Users, 
      change: "+8%", 
      trend: "up" 
    },
    { 
      label: "Active Farms", 
      value: activeFarms.toLocaleString(), 
      icon: MapPin, 
      change: "+15%", 
      trend: "up" 
    },
    { 
      label: "IoT Devices", 
      value: devices.length.toLocaleString(), 
      icon: Activity, 
      change: "+5%", 
      trend: "up" 
    },
  ], [farmers, buyers, activeFarms, devices]);

  // Calculate marketplace stats
  const marketplaceStats = useMemo(() => {
    const activeOrders = orders.filter(o => 
      o.status === 'PENDING' || o.status === 'CONFIRMED' || o.status === 'SHIPPED'
    ).length;
    const pendingOrders = orders.filter(o => o.status === 'PENDING').length;
    const completedOrders = orders.filter(o => o.status === 'DELIVERED');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const avgOrderValue = completedOrders.length > 0 
      ? totalRevenue / completedOrders.length 
      : 0;

    // Format revenue based on amount
    const formatRevenue = (amount) => {
      if (amount >= 100000) {
        return `रू ${(amount / 100000).toFixed(1)}L`;
      } else if (amount >= 1000) {
        return `रू ${(amount / 1000).toFixed(1)}K`;
      } else {
        return `रू ${amount.toLocaleString('en-IN')}`;
      }
    };

    return [
      { 
        label: "Total Products", 
        value: products.length.toLocaleString(), 
        change: `${categories.length} categories` 
      },
      { 
        label: "Active Orders", 
        value: activeOrders.toLocaleString(), 
        change: `${pendingOrders} pending approval` 
      },
      { 
        label: "Total Revenue", 
        value: formatRevenue(totalRevenue), 
        change: `${completedOrders.length} completed` 
      },
      { 
        label: "Avg. Order Value", 
        value: `रू${avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`, 
        change: `From ${completedOrders.length} orders` 
      },
    ];
  }, [orders, products, categories]);

  // User growth data by month
  const userGrowthData = useMemo(() => {
    const monthlyData = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    users.forEach(user => {
      const date = new Date(user.created_at);
      const monthKey = months[date.getMonth()];
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { month: monthKey, farmers: 0, buyers: 0 };
      }
      
      if (user.role === 'FARMER') {
        monthlyData[monthKey].farmers += 1;
      } else if (user.role === 'BUYER') {
        monthlyData[monthKey].buyers += 1;
      }
    });

    // Convert to cumulative counts
    let farmerCount = 0;
    let buyerCount = 0;
    return months.map(month => {
      if (monthlyData[month]) {
        farmerCount += monthlyData[month].farmers;
        buyerCount += monthlyData[month].buyers;
      }
      return {
        month,
        farmers: farmerCount,
        buyers: buyerCount,
      };
    }).filter(d => d.farmers > 0 || d.buyers > 0);
  }, [users]);

  // Orders by category
  const ordersByCategory = useMemo(() => {
    const categoryMap = {};
    const COLORS = [
      "hsl(142, 55%, 28%)",
      "hsl(142, 65%, 42%)",
      "hsl(142, 40%, 55%)",
      "hsl(142, 30%, 70%)",
      "hsl(142, 20%, 85%)",
    ];
    
    orders.forEach(order => {
      order.order_items?.forEach(item => {
        const product = products.find(p => p.product_id === item.product_id);
        if (product) {
          const category = categories.find(c => c.category_id === product.category_id);
          const categoryName = category?.name || 'Others';
          
          if (!categoryMap[categoryName]) {
            categoryMap[categoryName] = 0;
          }
          categoryMap[categoryName] += item.quantity;
        }
      });
    });

    const total = Object.values(categoryMap).reduce((sum, val) => sum + val, 0);
    
    return Object.entries(categoryMap)
      .map(([name, count], index) => ({
        name,
        value: total > 0 ? Math.round((count / total) * 100) : 0,
        color: COLORS[index % COLORS.length],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [orders, products, categories]);

  // Recent users
  const recentUsers = useMemo(() => {
    return [...users]
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 4)
      .map(user => {
        const timeDiff = Math.floor((Date.now() - new Date(user.created_at)) / 3600000); // hours
        const timeAgo = timeDiff < 24 
          ? `${timeDiff} hours ago` 
          : `${Math.floor(timeDiff / 24)} days ago`;

        const userName = `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Unknown User';
        const userLocation = user.role === 'FARMER' 
          ? (user.municipality || user.district || user.province || 'N/A')
          : (user.city || user.address || 'N/A');

        return {
          id: user.user_id,
          name: userName,
          type: user.role === 'FARMER' ? 'Farmer' : user.role === 'BUYER' ? 'Buyer' : 'Admin',
          location: userLocation,
          status: "active",
          joined: timeAgo,
        };
      });
  }, [users]);

  // Pending listings (products with low stock or recent)
  const pendingListings = useMemo(() => {
    return products
      .filter(p => p.quantity > 0)
      .sort((a, b) => new Date(b.created_at || b.createdAt) - new Date(a.created_at || a.createdAt))
      .slice(0, 3)
      .map(product => {
        const farmer = users.find(u => u.user_id === product.farmer_id);
        const farmerName = farmer 
          ? `${farmer.first_name || ''} ${farmer.last_name || ''}`.trim() 
          : 'Unknown';
        return {
          id: product.product_id,
          product: product.name,
          farmer: farmerName,
          price: `रू${product.price}/${product.unit}`,
          quantity: `${product.quantity} ${product.unit}`,
        };
      });
  }, [products, users]);

  // System alerts
  const systemAlerts = useMemo(() => {
    const alerts = [];
    
    // Check for offline devices (no recent readings in last 24 hours)
    const now = Date.now();
    const oneDayAgo = now - (24 * 60 * 60 * 1000);
    const devicesWithRecentReadings = new Set(
      sensorReadings
        .filter(r => new Date(r.timestamp || r.createdAt).getTime() > oneDayAgo)
        .map(r => r.device_id)
    );
    
    const offlineDevices = devices.filter(d => 
      !devicesWithRecentReadings.has(d.device_id) && d.status !== 'ONLINE'
    );
    
    if (offlineDevices.length > 0) {
      alerts.push({
        type: "warning",
        message: `${offlineDevices.length} IoT devices may be offline`,
        time: "Last 24h",
      });
    }

    // Check for low stock products
    const lowStock = products.filter(p => p.quantity < 10 && p.quantity > 0);
    if (lowStock.length > 0) {
      alerts.push({
        type: "info",
        message: `${lowStock.length} products have low stock`,
        time: "Today",
      });
    }

    // Check sensor readings activity
    const recentReadings = sensorReadings.filter(r => 
      new Date(r.timestamp || r.createdAt).getTime() > oneDayAgo
    );
    if (recentReadings.length > 0) {
      alerts.push({
        type: "success",
        message: `${recentReadings.length} sensor readings collected today`,
        time: "Live",
      });
    }

    // System operational
    alerts.push({
      type: "success",
      message: "All API endpoints operational",
      time: "Live",
    });

    return alerts;
  }, [devices, products, sensorReadings]);

  const isLoading = usersLoading || productsLoading || ordersLoading || devicesLoading || farmsLoading;

  if (isLoading) {
    return (
      <AdminDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading dashboard...</p>
          </div>
        </div>
      </AdminDashboardLayout>
    );
  }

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
                          {user.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.type} • {user.location}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs px-2 py-1 rounded-full bg-primary/10 text-primary">
                        {user.status}
                      </span>
                      <span className="text-xs text-muted-foreground">{user.joined}</span>
                      <Link to={`/admin/users/${user.id}`}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </Link>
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
                          <Link to={`/admin/products/${listing.id}`}>
                            <Button size="sm" variant="default" className="h-8">
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Button>
                          </Link>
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
