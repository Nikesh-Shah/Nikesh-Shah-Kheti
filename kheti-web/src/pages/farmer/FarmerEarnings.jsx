import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IndianRupee, TrendingUp, ArrowUpRight, Wallet, CreditCard, Calendar, Loader2 } from "lucide-react";
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import ExportButton from "@/components/ExportButton";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { useState, useMemo } from "react";
import { toast } from "sonner";

const FarmerEarnings = () => {
  const user = useSelector(selectCurrentUser);
  const farmerId = user?.farmer?.farmer_id;
  
  const [selectedPeriod, setSelectedPeriod] = useState("this-month");
  
  // Fetch orders data
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  
  // Filter orders for this farmer
  const myOrders = useMemo(() => {
    if (!ordersData || !farmerId) return [];
    return ordersData.filter(order => 
      order.order_items?.some(item => item.farmer_id === farmerId)
    );
  }, [ordersData, farmerId]);
  
  // Calculate earnings from orders
  const earningsData = useMemo(() => {
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstDayOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const lastDayOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    
    let totalEarnings = 0;
    let completedAmount = 0;
    let pendingAmount = 0;
    let thisMonthEarnings = 0;
    let lastMonthEarnings = 0;
    
    myOrders.forEach(order => {
      // Calculate earnings only from this farmer's items
      const farmerItems = order.order_items?.filter(item => item.farmer_id === farmerId) || [];
      const orderTotal = farmerItems.reduce((sum, item) => sum + (item.line_total || 0), 0);
      
      totalEarnings += orderTotal;
      
      if (order.status === 'DELIVERED') {
        completedAmount += orderTotal;
      } else if (order.status === 'PENDING' || order.status === 'CONFIRMED' || order.status === 'SHIPPED') {
        pendingAmount += orderTotal;
      }
      
      const orderDate = new Date(order.order_date);
      if (orderDate >= firstDayOfMonth) {
        thisMonthEarnings += orderTotal;
      }
      
      if (orderDate >= firstDayOfLastMonth && orderDate <= lastDayOfLastMonth) {
        lastMonthEarnings += orderTotal;
      }
    });
    
    const growthPercentage = lastMonthEarnings > 0 
      ? ((thisMonthEarnings - lastMonthEarnings) / lastMonthEarnings) * 100 
      : 0;
    
    return {
      totalEarnings,
      completedAmount,
      pendingAmount,
      thisMonthEarnings,
      growthPercentage,
    };
  }, [myOrders, farmerId]);
  
  // Filter transactions by period
  const transactions = useMemo(() => {
    const now = new Date();
    let startDate;
    
    switch(selectedPeriod) {
      case 'this-week':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
        break;
      case 'this-month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'last-month':
        startDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        break;
      case 'this-year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    
    return myOrders
      .filter(order => new Date(order.order_date) >= startDate)
      .flatMap(order => {
        const farmerItems = order.order_items?.filter(item => item.farmer_id === farmerId) || [];
        return farmerItems.map(item => ({
          payment_id: `${order.order_id}-${item.order_item_id}`,
          product_name: item.product?.name,
          buyer_name: `${order.user?.buyer?.first_name || ''} ${order.user?.buyer?.last_name || ''}`.trim() || order.user?.email,
          quantity: item.quantity,
          created_at: order.order_date,
          amount: item.line_total,
          status: order.status,
        }));
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 10);
  }, [myOrders, farmerId, selectedPeriod]);
  
  // Calculate monthly stats (last 6 months)
  const monthlyStats = useMemo(() => {
    const stats = [];
    const now = new Date();
    
    for (let i = 0; i < 6; i++) {
      const monthDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const nextMonthDate = new Date(now.getFullYear(), now.getMonth() - i + 1, 1);
      
      const monthEarnings = myOrders
        .filter(order => {
          const orderDate = new Date(order.order_date);
          return orderDate >= monthDate && orderDate < nextMonthDate;
        })
        .reduce((sum, order) => {
          const farmerItems = order.order_items?.filter(item => item.farmer_id === farmerId) || [];
          return sum + farmerItems.reduce((itemSum, item) => itemSum + (item.line_total || 0), 0);
        }, 0);
      
      stats.push({
        month: monthDate.toISOString(),
        earnings: monthEarnings,
      });
    }
    
    return stats;
  }, [myOrders, farmerId]);
  
  // Calculate stats from data
  const totalEarnings = earningsData?.totalEarnings || 0;
  const completedAmount = earningsData?.completedAmount || 0;
  const pendingAmount = earningsData?.pendingAmount || 0;
  const thisMonthEarnings = earningsData?.thisMonthEarnings || 0;
  const growthPercentage = earningsData?.growthPercentage || 0;
  
  const isLoading = ordersLoading;
  
  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };
  
  // Format month
  const formatMonth = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  };

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Earnings</h1>
            <p className="text-muted-foreground mt-1">Track your sales revenue and payment history</p>
          </div>
          <div className="flex gap-2">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Select period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="this-week">This Week</SelectItem>
                <SelectItem value="this-month">This Month</SelectItem>
                <SelectItem value="last-month">Last Month</SelectItem>
                <SelectItem value="this-year">This Year</SelectItem>
              </SelectContent>
            </Select>
            <ExportButton 
              data={transactions}
              columns={[
                { key: 'product_name', label: 'Product' },
                { key: 'buyer_name', label: 'Buyer' },
                { key: 'quantity', label: 'Quantity (kg)' },
                { key: 'created_at', label: 'Date' },
                { key: 'amount', label: 'Amount (रू)' },
                { key: 'status', label: 'Status' },
              ]}
              filename={`earnings_${selectedPeriod}`}
            />
          </div>
        </div>

        {/* Stats Cards */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Total Earnings</CardTitle>
                <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <IndianRupee className="h-5 w-5 text-primary" />
                 
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">रू {totalEarnings.toLocaleString()}</div>
                <div className={`flex items-center text-sm mt-1 ${growthPercentage >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  <ArrowUpRight className="h-4 w-4 mr-1" />
                  <span>{growthPercentage >= 0 ? '+' : ''}{growthPercentage.toFixed(1)}% from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Completed Payments</CardTitle>
                <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                  <Wallet className="h-5 w-5 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">रू {completedAmount.toLocaleString()}</div>
                <p className="text-sm text-muted-foreground mt-1">Successfully received</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Pending Payments</CardTitle>
                <div className="h-10 w-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                  <CreditCard className="h-5 w-5 text-yellow-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">रू {pendingAmount.toLocaleString()}</div>
                <p className="text-sm text-muted-foreground mt-1">Awaiting settlement</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">This Month</CardTitle>
                <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">रू {thisMonthEarnings.toLocaleString()}</div>
                <div className="flex items-center text-sm text-green-600 mt-1">
                  <ArrowUpRight className="h-4 w-4 mr-1" />
                  <span>Best month yet!</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Monthly Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Your latest sales and payment history</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">No transactions found</p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Buyer</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((item) => (
                      <TableRow key={item.payment_id}>
                        <TableCell className="font-medium">{item.product_name || item.order?.product?.name || "N/A"}</TableCell>
                        <TableCell>{item.buyer_name || item.order?.buyer?.first_name || "N/A"}</TableCell>
                        <TableCell>{item.quantity || item.order?.quantity || "N/A"} kg</TableCell>
                        <TableCell>{formatDate(item.created_at)}</TableCell>
                        <TableCell className="font-semibold">रू {(item.amount || 0).toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge variant={item.status === "COMPLETED" ? "default" : "secondary"}>
                            {item.status?.toLowerCase() || "pending"}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Summary</CardTitle>
              <CardDescription>Earnings over past months</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : monthlyStats.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <p className="text-sm">No monthly data available</p>
                </div>
              ) : (
                monthlyStats.map((stat, index) => (
                  <div key={stat.month} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <Calendar className="h-5 w-5 text-primary" />
                      </div>
                      <span className="font-medium">{formatMonth(stat.month)}</span>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">रू {(stat.earnings || 0).toLocaleString()}</p>
                      {index === 0 && (
                        <span className="text-xs text-green-600">Current</span>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </FarmerDashboardLayout>
  );
};

export default FarmerEarnings;
