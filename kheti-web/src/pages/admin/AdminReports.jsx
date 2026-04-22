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
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

const COLORS = [
  "hsl(220, 70%, 50%)",   // Blue
  "hsl(340, 70%, 50%)",   // Red/Pink
  "hsl(142, 55%, 60%)",   // Green
  "hsl(45, 100%, 50%)",   // Yellow/Gold
  "hsl(280, 60%, 55%)",   // Purple
  "hsl(25, 95%, 53%)",    // Orange
  "hsl(195, 100%, 45%)",  // Cyan
  "hsl(310, 60%, 60%)",   // Magenta
  "hsl(160, 70%, 45%)",   // Teal
  "hsl(30, 80%, 55%)",    // Brown/Tan
];

export default function AdminReports() {
  const [timeRange, setTimeRange] = useState("6m");

  // API hooks
  const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery();
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: categoriesData } = useGetAllCategoriesQuery();

  const users = useMemo(() => usersData || [], [usersData]);
  const orders = useMemo(() => ordersData || [], [ordersData]);
  const products = useMemo(() => productsData || [], [productsData]);
  const categories = useMemo(() => categoriesData || [], [categoriesData]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const farmers = users.filter(u => u.role === 'FARMER');
    const buyers = users.filter(u => u.role === 'BUYER');
    const totalUsers = farmers.length + buyers.length;
    
    // Count unique farms (farmers with products)
    const farmersWithProducts = new Set(products.map(p => p.farmer_id));
    const totalFarms = farmersWithProducts.size;
    
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'COMPLETED' || o.status === 'DELIVERED');
    const avgOrderValue = completedOrders.length > 0
      ? completedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0) / completedOrders.length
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

  // Order trends by month
  const orderTrends = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyOrders = new Array(12).fill(0);
    
    orders.forEach(order => {
      const month = new Date(order.created_at).getMonth();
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
      const category = categories.find(c => c.category_id === product.category_id);
      const categoryName = category?.name || 'Others';
      
      if (!categoryMap[categoryName]) {
        categoryMap[categoryName] = 0;
      }
      categoryMap[categoryName] += 1;
    });

    const total = Object.values(categoryMap).reduce((sum, val) => sum + val, 0);
    
    // Show top 8 most popular categories
    // Colors will cycle if there are more than 10 categories
    return Object.entries(categoryMap)
      .map(([name, count], index) => ({
        name,
        value: total > 0 ? Math.round((count / total) * 100) : 0,
        color: COLORS[index % COLORS.length],
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [products, categories]);

  // Regional data by district
  const regionData = useMemo(() => {
    const districtMap = {};
    
    // Count farms by district (using farmer's district field)
    users.filter(u => u.role === 'FARMER' && u.district).forEach(user => {
      const district = user.district || 'Unknown';
      if (!districtMap[district]) {
        districtMap[district] = { farms: 0, orders: 0 };
      }
      districtMap[district].farms += 1;
    });

    // Count orders by farmer's district
    orders.forEach(order => {
      order.order_items?.forEach(item => {
        if (item.farmer?.district) {
          const district = item.farmer.district;
          if (!districtMap[district]) {
            districtMap[district] = { farms: 0, orders: 0 };
          }
          districtMap[district].orders += 1;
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
  }, [users, orders]);

  const handleExportReport = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    let yPosition = 16;

    const rangeLabelMap = {
      "1m": "Last month",
      "3m": "Last 3 months",
      "6m": "Last 6 months",
      "1y": "Last year",
    };

    doc.setFontSize(18);
    doc.text("System Reports", pageWidth / 2, yPosition, { align: "center" });
    yPosition += 8;

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text(`Generated: ${new Date().toLocaleString("en-IN")}`, pageWidth / 2, yPosition, { align: "center" });
    yPosition += 5;
    doc.text(`Period: ${rangeLabelMap[timeRange] || "All time"}`, pageWidth / 2, yPosition, { align: "center" });
    yPosition += 10;

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.text("Summary", 14, yPosition);
    yPosition += 4;

    autoTable(doc, {
      startY: yPosition,
      head: [["Metric", "Value"]],
      body: [
        ["Total Users", stats.totalUsers.toLocaleString()],
        ["Total Farms", stats.totalFarms.toLocaleString()],
        ["Total Orders", stats.totalOrders.toLocaleString()],
        ["Avg. Order Value", `Rs. ${Math.round(stats.avgOrderValue).toLocaleString("en-IN")}`],
      ],
      theme: "striped",
      headStyles: { fillColor: [34, 139, 34] },
      margin: { left: 14, right: 14 },
    });

    yPosition = doc.lastAutoTable.finalY + 10;

    if (userGrowthData.length > 0) {
      doc.setFontSize(12);
      doc.text("User Growth", 14, yPosition);
      yPosition += 4;

      autoTable(doc, {
        startY: yPosition,
        head: [["Month", "Farmers", "Buyers"]],
        body: userGrowthData.map((row) => [
          row.month,
          row.farmers.toLocaleString(),
          row.buyers.toLocaleString(),
        ]),
        theme: "striped",
        headStyles: { fillColor: [34, 139, 34] },
        margin: { left: 14, right: 14 },
      });

      yPosition = doc.lastAutoTable.finalY + 10;
    }

    if (orderTrends.length > 0) {
      doc.setFontSize(12);
      doc.text("Order Trends", 14, yPosition);
      yPosition += 4;

      autoTable(doc, {
        startY: yPosition,
        head: [["Month", "Orders"]],
        body: orderTrends.map((row) => [row.month, row.orders.toLocaleString()]),
        theme: "striped",
        headStyles: { fillColor: [34, 139, 34] },
        margin: { left: 14, right: 14 },
      });

      yPosition = doc.lastAutoTable.finalY + 10;
    }

    if (cropDistribution.length > 0) {
      doc.setFontSize(12);
      doc.text("Popular Crops", 14, yPosition);
      yPosition += 4;

      autoTable(doc, {
        startY: yPosition,
        head: [["Category", "Share (%)"]],
        body: cropDistribution.map((row) => [row.name, `${row.value}%`]),
        theme: "striped",
        headStyles: { fillColor: [34, 139, 34] },
        margin: { left: 14, right: 14 },
      });

      yPosition = doc.lastAutoTable.finalY + 10;
    }

    if (regionData.length > 0) {
      doc.setFontSize(12);
      doc.text("Regional Distribution", 14, yPosition);
      yPosition += 4;

      autoTable(doc, {
        startY: yPosition,
        head: [["Region", "Farms", "Orders"]],
        body: regionData.map((row) => [
          row.region,
          row.farms.toLocaleString(),
          row.orders.toLocaleString(),
        ]),
        theme: "striped",
        headStyles: { fillColor: [34, 139, 34] },
        margin: { left: 14, right: 14 },
      });
    }

    doc.save(`admin-report-${new Date().toISOString().split("T")[0]}.pdf`);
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
              Export PDF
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
                    {orders.filter(o => o.status === 'COMPLETED' || o.status === 'DELIVERED').length} completed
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
                    रू {stats.avgOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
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
                          stroke="hsl(220, 70%, 50%)"
                          strokeWidth={2}
                          name="Farmers"
                        />
                        <Line
                          type="monotone"
                          dataKey="buyers"
                          stroke="hsl(340, 70%, 50%)"
                          strokeWidth={2}
                          name="Buyers"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="flex justify-center gap-6 mt-4">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(220, 70%, 50%)" }} />
                      <span className="text-sm">Farmers</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(340, 70%, 50%)" }} />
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
                        fill="hsl(142, 55%, 60%)"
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
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-4">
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
                            className="h-2 rounded-full"
                            style={{
                              backgroundColor: "hsl(220, 70%, 50%)",
                              width: `${Math.min((region.farms / Math.max(...regionData.map(r => r.farms))) * 100, 100)}%`,
                            }}
                          />
                          <div
                            className="h-2 rounded-full"
                            style={{
                              backgroundColor: "hsl(340, 70%, 50%)",
                              width: `${Math.min((region.orders / Math.max(...regionData.map(r => r.orders))) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-center gap-6 mt-6">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(220, 70%, 50%)" }} />
                      <span className="text-sm">Farms</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(340, 70%, 50%)" }} />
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
