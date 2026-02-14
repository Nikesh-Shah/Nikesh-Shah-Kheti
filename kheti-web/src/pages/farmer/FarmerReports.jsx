import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  TrendingUp,
  Package,
  IndianRupee,
  BarChart3,
  Calendar,
  Loader2,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useGetAllProductsQuery } from "@/store/api/productApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { useGetAllSensorReadingsQuery } from "@/store/api/sensorReadingApi";
import { useGetDevicesByFarmerIdQuery } from "@/store/api/deviceApi";
import { useGetAllCategoriesQuery } from "@/store/api/categoryApi";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";

const COLORS = [
  "hsl(220, 70%, 50%)",   // Blue
  "hsl(340, 70%, 50%)",   // Red/Pink
  "hsl(142, 55%, 60%)",   // Green
  "hsl(45, 100%, 50%)",   // Yellow/Gold
  "hsl(280, 60%, 55%)",   // Purple
  "hsl(25, 95%, 53%)",    // Orange
  "hsl(195, 100%, 45%)",  // Cyan
  "hsl(310, 60%, 60%)",   // Magenta
];

export default function FarmerReports() {
  const { user } = useSelector((state) => state.auth);
  const [dateRange, setDateRange] = useState("30d");

  // API hooks
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: sensorReadingsData, isLoading: sensorLoading } = useGetAllSensorReadingsQuery();
  const { data: devicesData, isLoading: devicesLoading } = useGetDevicesByFarmerIdQuery(user?.id, {
    skip: !user?.id,
  });
  const { data: categoriesData } = useGetAllCategoriesQuery();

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
    ordersData?.filter(order => 
      order.order_items?.some(item => myProductIds.includes(item.product_id))
    ) || [],
    [ordersData, myProductIds]
  );

  const myDevices = useMemo(() => 
    devicesData || [],
    [devicesData]
  );

  const allSensorReadings = useMemo(() => 
    sensorReadingsData || [],
    [sensorReadingsData]
  );

  const categories = categoriesData || [];

  // Calculate date range filter
  const getDateThreshold = () => {
    const now = new Date();
    switch (dateRange) {
      case '7d':
        return new Date(now.setDate(now.getDate() - 7));
      case '30d':
        return new Date(now.setDate(now.getDate() - 30));
      case '90d':
        return new Date(now.setDate(now.getDate() - 90));
      case '1y':
        return new Date(now.setFullYear(now.getFullYear() - 1));
      default:
        return new Date(now.setDate(now.getDate() - 30));
    }
  };

  const filteredOrders = useMemo(() => {
    const threshold = getDateThreshold();
    return myOrders.filter(o => new Date(o.created_at) >= threshold);
  }, [myOrders, dateRange]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const completedOrders = filteredOrders.filter(o => o.status === 'DELIVERED');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const productsSold = completedOrders.reduce((sum, o) => 
      sum + (o.order_items?.reduce((itemSum, item) => itemSum + item.quantity, 0) || 0), 0
    );
    const activeOrders = myOrders.filter(o => 
      o.status === 'PENDING' || o.status === 'CONFIRMED' || o.status === 'SHIPPED'
    ).length;
    const pendingOrders = myOrders.filter(o => o.status === 'PENDING').length;

    return {
      totalRevenue,
      productsSold,
      activeOrders,
      pendingOrders,
    };
  }, [filteredOrders, myOrders]);

  // Monthly sales data
  const salesData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlySales = new Array(12).fill(0);
    
    filteredOrders
      .filter(o => o.status === 'DELIVERED')
      .forEach(order => {
        const month = new Date(order.created_at).getMonth();
        monthlySales[month] += order.total_amount || 0;
      });

    return months.map((month, index) => ({
      month,
      sales: monthlySales[index],
    })).filter(d => d.sales > 0);
  }, [filteredOrders]);

  // Yield data by product
  const yieldData = useMemo(() => {
    return myProducts
      .filter(p => p.quantity > 0)
      .slice(0, 5)
      .map(p => ({
        crop: p.name,
        yield: p.quantity,
      }));
  }, [myProducts]);

  // Category distribution
  const categoryData = useMemo(() => {
    const categoryMap = {};
    
    myProducts.forEach(product => {
      const category = categories.find(c => c.category_id === product.category_id);
      const categoryName = category?.name || 'Others';
      
      if (!categoryMap[categoryName]) {
        categoryMap[categoryName] = 0;
      }
      categoryMap[categoryName] += 1;
    });

    return Object.entries(categoryMap).map(([name, value], index) => ({
      name,
      value,
      color: COLORS[index % COLORS.length],
    }));
  }, [myProducts, categories]);

  // Sensor summary
  const sensorSummary = useMemo(() => {
    const myDeviceIds = myDevices.map(d => d.device_id);
    const mySensorReadings = allSensorReadings.filter(r => myDeviceIds.includes(r.device_id));
    
    if (mySensorReadings.length === 0) {
      return [
        { metric: "Avg. Moisture", value: "N/A", change: "No data", trend: "stable" },
        { metric: "Avg. Temperature", value: "N/A", change: "No data", trend: "stable" },
        { metric: "Avg. pH", value: "N/A", change: "No data", trend: "stable" },
        { metric: "Avg. Humidity", value: "N/A", change: "No data", trend: "stable" },
      ];
    }

    const avgMoisture = mySensorReadings.reduce((sum, r) => sum + (r.soil_moisture || 0), 0) / mySensorReadings.length;
    const avgTemp = mySensorReadings.reduce((sum, r) => sum + (r.temperature || 0), 0) / mySensorReadings.length;
    const avgPH = mySensorReadings.reduce((sum, r) => sum + (r.ph || 0), 0) / mySensorReadings.length;
    const avgHumidity = mySensorReadings.reduce((sum, r) => sum + (r.humidity || 0), 0) / mySensorReadings.length;

    return [
      { 
        metric: "Avg. Moisture", 
        value: `${avgMoisture.toFixed(1)}%`, 
        change: avgMoisture >= 40 ? "Optimal" : "Low", 
        trend: avgMoisture >= 40 ? "up" : "down" 
      },
      { 
        metric: "Avg. Temperature", 
        value: `${avgTemp.toFixed(1)}°C`, 
        change: avgTemp >= 20 && avgTemp <= 35 ? "Optimal" : "Check", 
        trend: avgTemp >= 20 && avgTemp <= 35 ? "stable" : "down" 
      },
      { 
        metric: "Avg. pH", 
        value: avgPH.toFixed(1), 
        change: avgPH >= 5.5 && avgPH <= 7.5 ? "Optimal" : "Adjust", 
        trend: avgPH >= 5.5 && avgPH <= 7.5 ? "stable" : "down" 
      },
      { 
        metric: "Avg. Humidity", 
        value: `${avgHumidity.toFixed(1)}%`, 
        change: "Normal", 
        trend: "stable" 
      },
    ];
  }, [allSensorReadings, myDevices]);

  const handleExportReport = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      let yPosition = 20;

      // Header
      doc.setFontSize(20);
      doc.setTextColor(34, 139, 34);
      doc.text("Farm Reports & Analytics", pageWidth / 2, yPosition, { align: "center" });
      
      yPosition += 10;
      doc.setFontSize(10);
      doc.setTextColor(100, 100, 100);
      doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')} ${new Date().toLocaleTimeString('en-IN')}`, pageWidth / 2, yPosition, { align: "center" });
      
      yPosition += 5;
      doc.text(`Farmer: ${user?.buyer?.first_name || user?.email || 'N/A'}`, pageWidth / 2, yPosition, { align: "center" });
      
      yPosition += 5;
      const dateRangeText = {
        '7d': 'Last 7 Days',
        '30d': 'Last 30 Days',
        '90d': 'Last 90 Days',
        '1y': 'Last Year'
      }[dateRange] || 'Last 30 Days';
      doc.text(`Period: ${dateRangeText}`, pageWidth / 2, yPosition, { align: "center" });
      
      yPosition += 15;

      // Summary Statistics
      doc.setFontSize(14);
      doc.setTextColor(0, 0, 0);
      doc.text("Summary Statistics", 14, yPosition);
      yPosition += 7;

      autoTable(doc, {
        startY: yPosition,
        head: [['Metric', 'Value']],
        body: [
          ['Total Revenue', `Rs. ${stats.totalRevenue.toLocaleString()}`],
          ['Products Sold', `${stats.productsSold} units`],
          ['Active Orders', `${stats.activeOrders} orders`],
          ['Pending Orders', `${stats.pendingOrders} orders`],
          ['Total Products', `${myProducts.length} products`],
          ['Avg. Stock per Product', `${myProducts.length > 0 ? (myProducts.reduce((sum, p) => sum + p.quantity, 0) / myProducts.length).toFixed(1) : 0} units`]
        ],
        theme: 'striped',
        headStyles: { fillColor: [34, 139, 34] },
        margin: { left: 14, right: 14 },
      });

      yPosition = doc.lastAutoTable.finalY + 15;

      // Sales Data
      if (salesData.length > 0) {
        if (yPosition > pageHeight - 60) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(14);
        doc.text("Monthly Sales", 14, yPosition);
        yPosition += 7;

        autoTable(doc, {
          startY: yPosition,
          head: [['Month', 'Sales (Rs.)']],
          body: salesData.map(item => [
            item.month,
            item.sales.toLocaleString()
          ]),
          theme: 'striped',
          headStyles: { fillColor: [34, 139, 34] },
          margin: { left: 14, right: 14 },
        });

        yPosition = doc.lastAutoTable.finalY + 15;
      }

      // Product Stock Data
      if (yieldData.length > 0) {
        if (yPosition > pageHeight - 60) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(14);
        doc.text("Product Stock Levels", 14, yPosition);
        yPosition += 7;

        autoTable(doc, {
          startY: yPosition,
          head: [['Product', 'Stock Quantity']],
          body: yieldData.map(item => [
            item.crop,
            `${item.yield} ${myProducts.find(p => p.name === item.crop)?.unit || 'units'}`
          ]),
          theme: 'striped',
          headStyles: { fillColor: [34, 139, 34] },
          margin: { left: 14, right: 14 },
        });

        yPosition = doc.lastAutoTable.finalY + 15;
      }

      // Category Distribution
      if (categoryData.length > 0) {
        if (yPosition > pageHeight - 60) {
          doc.addPage();
          yPosition = 20;
        }

        doc.setFontSize(14);
        doc.text("Products by Category", 14, yPosition);
        yPosition += 7;

        autoTable(doc, {
          startY: yPosition,
          head: [['Category', 'Product Count']],
          body: categoryData.map(item => [
            item.name,
            `${item.value} products`
          ]),
          theme: 'striped',
          headStyles: { fillColor: [34, 139, 34] },
          margin: { left: 14, right: 14 },
        });

        yPosition = doc.lastAutoTable.finalY + 15;
      }

      // Sensor Summary
      if (yPosition > pageHeight - 80) {
        doc.addPage();
        yPosition = 20;
      }

      doc.setFontSize(14);
      doc.text("Sensor Summary", 14, yPosition);
      yPosition += 7;

      autoTable(doc, {
        startY: yPosition,
        head: [['Metric', 'Value', 'Status']],
        body: sensorSummary.map(item => [
          item.metric,
          item.value,
          item.change
        ]),
        theme: 'striped',
        headStyles: { fillColor: [34, 139, 34] },
        margin: { left: 14, right: 14 },
      });

      // Footer on last page
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(
          `Page ${i} of ${totalPages}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
        doc.text(
          'Kheti - Smart Agriculture Platform',
          pageWidth - 14,
          pageHeight - 10,
          { align: 'right' }
        );
      }

      // Save PDF
      const filename = `farm-report-${dateRange}-${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(filename);
      
      toast.success('Report exported successfully', { duration: 1000, dismissible: true });
    } catch (error) {
      console.error('Error generating PDF:', error);
      toast.error('Failed to export report', { duration: 1000, dismissible: true });
    }
  };

  if (productsLoading || ordersLoading || sensorLoading || devicesLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading reports...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Reports & Analytics
            </h1>
            <p className="text-muted-foreground">
              View farm performance and generate reports
            </p>
          </div>
          <div className="flex gap-2">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-[150px]">
                <Calendar className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleExportReport}>
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">रू {stats.totalRevenue.toLocaleString()}</p>
                  <p className="text-xs text-primary flex items-center mt-1">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {filteredOrders.filter(o => o.status === 'DELIVERED').length} completed orders
                  </p>
                </div>
                <div className="p-2 md:p-3 rounded-lg bg-primary/10">
                  <IndianRupee className="h-4 w-4 md:h-6 md:w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Products Sold
                  </p>
                  <p className="text-2xl font-bold">{stats.productsSold}</p>
                  <p className="text-xs text-primary flex items-center mt-1">
                    <Package className="h-3 w-3 mr-1" />
                    {myProducts.length} total products
                  </p>
                </div>
                <div className="p-2 md:p-3 rounded-lg bg-primary/10">
                  <Package className="h-4 w-4 md:h-6 md:w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Avg. Stock
                  </p>
                  <p className="text-2xl font-bold">
                    {myProducts.length > 0 
                      ? (myProducts.reduce((sum, p) => sum + p.quantity, 0) / myProducts.length).toFixed(1)
                      : 0
                    } {myProducts[0]?.unit || 'units'}
                  </p>
                  <p className="text-xs text-primary flex items-center mt-1">
                    <BarChart3 className="h-3 w-3 mr-1" />
                    Across all products
                  </p>
                </div>
                <div className="p-2 md:p-3 rounded-lg bg-primary/10">
                  <BarChart3 className="h-4 w-4 md:h-6 md:w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Orders</p>
                  <p className="text-2xl font-bold">{stats.activeOrders}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stats.pendingOrders} pending approval
                  </p>
                </div>
                <div className="p-2 md:p-3 rounded-lg bg-primary/10">
                  <Package className="h-4 w-4 md:h-6 md:w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="sales" className="space-y-4">
          <TabsList>
            <TabsTrigger value="sales">Sales Analytics</TabsTrigger>
            <TabsTrigger value="yield">Stock Data</TabsTrigger>
            <TabsTrigger value="sensors">Sensor Summary</TabsTrigger>
          </TabsList>

          <TabsContent value="sales" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-3">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Monthly Sales Trend</CardTitle>
                </CardHeader>
                <CardContent>
                  {salesData.length > 0 ? (
                    <div className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={salesData}>
                          <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                          <XAxis dataKey="month" className="text-xs" />
                          <YAxis className="text-xs" />
                          <Tooltip />
                          <Line
                            type="monotone"
                            dataKey="sales"
                            stroke="hsl(142, 55%, 45%)"
                            strokeWidth={2}
                            dot={{ fill: "hsl(142, 55%, 45%)" }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No sales data available</p>
                        <p className="text-sm mt-1">Complete some orders to see trends</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Products by Category</CardTitle>
                </CardHeader>
                <CardContent>
                  {categoryData.length > 0 ? (
                    <>
                      <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={categoryData}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={100}
                              paddingAngle={2}
                              dataKey="value"
                            >
                              {categoryData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-4 space-y-2">
                        {categoryData.map((item) => (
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
                            <span className="font-medium">{item.value} products</span>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No products yet</p>
                        <p className="text-sm mt-1">Add products to see distribution</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="yield" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Product Stock Levels</CardTitle>
              </CardHeader>
              <CardContent>
                {yieldData.length > 0 ? (
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={yieldData}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="crop" className="text-xs" />
                        <YAxis className="text-xs" />
                        <Tooltip />
                        <Bar
                          dataKey="yield"
                          fill="hsl(var(--primary))"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No stock data available</p>
                      <p className="text-sm mt-1">Add products to track inventory</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sensors" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {sensorSummary.map((item) => (
                <Card key={item.metric}>
                  <CardContent className="pt-6">
                    <p className="text-sm text-muted-foreground">
                      {item.metric}
                    </p>
                    <p className="text-2xl font-bold mt-1">{item.value}</p>
                    <p
                      className={`text-sm mt-1 ${
                        item.trend === "up"
                          ? "text-primary"
                          : item.trend === "down"
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }`}
                    >
                      {item.change}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </FarmerDashboardLayout>
  );
}
