import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  Download,
  Users,
  ShoppingCart,
  Leaf,
  TrendingUp,
  Calendar,
  Loader2,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useGetAllUsersQuery } from "@/store/api/userApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetAllCategoriesQuery } from "@/store/api/categoryApi";

const COLORS = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(142, 55%, 60%)",
  "hsl(142, 35%, 45%)",
  "hsl(142, 25%, 30%)",
];

export default function AdminReports() {
  const [timeRange, setTimeRange] = useState("6m");

  // API hooks
  const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery();
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: categoriesData } = useGetAllCategoriesQuery();

  const users = useMemo(() => usersData?.data || [], [usersData]);
  const orders = useMemo(() => ordersData?.data || [], [ordersData]);
  const products = useMemo(() => productsData?.data || [], [productsData]);
  const categories = useMemo(() => categoriesData?.data || [], [categoriesData]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const farmers = users.filter(u => u.role === 'FARMER');
    const buyers = users.filter(u => u.role === 'BUYER');
    const totalUsers = farmers.length + buyers.length;
    
    // Count unique farms (farmers with products)
    const farmersWithProducts = new Set(products.map(p => p.farmerId));
    const totalFarms = farmersWithProducts.size;
    
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'COMPLETED');
    const avgOrderValue = completedOrders.length > 0
      ? completedOrders.reduce((sum, o) => sum + (o.total || 0), 0) / completedOrders.length
      : 0;

    return {
      totalUsers,
      totalFarms,
      totalOrders,
      avgOrderValue,
    };
  }, [users, products, orders]);

  // User growth data by month
  const userGrowthData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyData = {};
    
    users.forEach(user => {
      const date = new Date(user.createdAt);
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

  // Order trends by month
  const orderTrends = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyOrders = new Array(12).fill(0);
    
    orders.forEach(order => {
      const month = new Date(order.createdAt).getMonth();
      monthlyOrders[month] += 1;
    });

    return months.map((month, index) => ({
      month,
      orders: monthlyOrders[index],
    })).filter(d => d.orders > 0);
  }, [orders]);

  // Crop distribution by category
  const cropDistribution = useMemo(() => {
    const categoryMap = {};
    
    products.forEach(product => {
      const category = categories.find(c => c.id === product.categoryId);
      const categoryName = category?.name || 'Others';
      
      if (!categoryMap[categoryName]) {
        categoryMap[categoryName] = 0;
      }
      categoryMap[categoryName] += 1;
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
  }, [products, categories]);

  // Regional data by district
  const regionData = useMemo(() => {
    const districtMap = {};
    
    // Count farms by district
    users.filter(u => u.role === 'FARMER' && u.district).forEach(farmer => {
      const district = farmer.district;
      if (!districtMap[district]) {
        districtMap[district] = { farms: 0, orders: 0 };
      }
      districtMap[district].farms += 1;
    });

    // Count orders by farmer's district
    orders.forEach(order => {
      order.items?.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          const farmer = users.find(u => u.id === product.farmerId);
          if (farmer?.district) {
            if (!districtMap[farmer.district]) {
              districtMap[farmer.district] = { farms: 0, orders: 0 };
            }
            districtMap[farmer.district].orders += 1;
          }
        }
      });
    });

    return Object.entries(districtMap)
      .map(([region, data]) => ({
        region,
        farms: data.farms,
        orders: data.orders,
      }))
      .sort((a, b) => b.farms - a.farms)
      .slice(0, 5);
  }, [users, orders, products]);

  const handleExportReport = () => {
    const report = {
      generatedDate: new Date().toISOString(),
      timeRange,
      summary: stats,
      userGrowthData,
      orderTrends,
      cropDistribution,
      regionData,
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `admin-report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (usersLoading || ordersLoading || productsLoading) {
    return (
      <AdminDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading reports...</p>
          </div>
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              System Reports
            </h1>
            <p className="text-muted-foreground">
              Comprehensive analytics and system-wide reports
            </p>
          </div>
          <div className="flex gap-2">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[150px]">
                <Calendar className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1m">Last month</SelectItem>
                <SelectItem value="3m">Last 3 months</SelectItem>
                <SelectItem value="6m">Last 6 months</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleExportReport}>
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Users</p>
                  <p className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</p>
                  <p className="text-xs text-primary flex items-center mt-1">
                    <Users className="h-3 w-3 mr-1" />
                    {users.filter(u => u.role === 'FARMER').length} farmers
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <Users className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Farms</p>
                  <p className="text-2xl font-bold">{stats.totalFarms.toLocaleString()}</p>
                  <p className="text-xs text-primary flex items-center mt-1">
                    <Leaf className="h-3 w-3 mr-1" />
                    {products.length} products
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <Leaf className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{stats.totalOrders.toLocaleString()}</p>
                  <p className="text-xs text-primary flex items-center mt-1">
                    <ShoppingCart className="h-3 w-3 mr-1" />
                    {orders.filter(o => o.status === 'COMPLETED').length} completed
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <ShoppingCart className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Avg. Order Value</p>
                  <p className="text-2xl font-bold">
                    Rs. {stats.avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </p>
                  <p className="text-xs text-primary flex items-center mt-1">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Per order
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-primary/10">
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* User Growth */}
          <Card>
            <CardHeader>
              <CardTitle>User Growth</CardTitle>
            </CardHeader>
            <CardContent>
              {userGrowthData.length > 0 ? (
                <>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={userGrowthData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="month" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="farmers"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          name="Farmers"
                        />
                        <Line
                          type="monotone"
                          dataKey="buyers"
                          stroke="hsl(var(--accent))"
                          strokeWidth={2}
                          name="Buyers"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-6 mt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-primary" />
                      <span className="text-sm">Farmers</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-accent" />
                      <span className="text-sm">Buyers</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Users className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No user growth data</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Trends */}
          <Card>
            <CardHeader>
              <CardTitle>Order Trends</CardTitle>
            </CardHeader>
            <CardContent>
              {orderTrends.length > 0 ? (
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={orderTrends}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis dataKey="month" className="text-xs" />
                      <YAxis className="text-xs" />
                      <Tooltip />
                      <Bar
                        dataKey="orders"
                        fill="hsl(var(--primary))"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No order data</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Crop Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Popular Crops</CardTitle>
            </CardHeader>
            <CardContent>
              {cropDistribution.length > 0 ? (
                <>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={cropDistribution}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={2}
                          dataKey="value"
                        >
                          {cropDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-4">
                    {cropDistribution.map((item) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: item.color }}
                          />
                          {item.name}
                        </div>
                        <span className="font-medium">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Leaf className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No crop data</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Regional Data */}
          <Card>
            <CardHeader>
              <CardTitle>Regional Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              {regionData.length > 0 ? (
                <>
                  <div className="space-y-4">
                    {regionData.map((region) => (
                      <div key={region.region} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{region.region}</span>
                          <span className="text-sm text-muted-foreground">
                            {region.farms} farms · {region.orders} orders
                          </span>
                        </div>
                        <div className="flex gap-1">
                          <div
                            className="h-2 rounded-full bg-primary"
                            style={{
                              width: `${Math.min((region.farms / Math.max(...regionData.map(r => r.farms))) * 100, 100)}%`,
                            }}
                          />
                          <div
                            className="h-2 rounded-full bg-accent"
                            style={{
                              width: `${Math.min((region.orders / Math.max(...regionData.map(r => r.orders))) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center gap-6 mt-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-primary" />
                      <span className="text-sm">Farms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-accent" />
                      <span className="text-sm">Orders</span>
                    </div>
                  </div>
                </>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Leaf className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No regional data</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminDashboardLayout>
  );
}
