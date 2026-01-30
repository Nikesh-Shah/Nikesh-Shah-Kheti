import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IndianRupee, TrendingUp, ArrowUpRight, Download, Wallet, CreditCard, Calendar, Loader2 } from "lucide-react";
import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { 
  useGetFarmerEarningsQuery, 
  useGetFarmerTransactionsQuery,
  useGetMonthlyEarningsQuery,
  useRequestWithdrawalMutation 
} from "@/store/api/earningsApi";
import { useState } from "react";
import { toast } from "sonner";

const FarmerEarnings = () => {
  const user = useSelector(selectCurrentUser);
  const farmerId = user?.farmer?.farmer_id;
  
  const [selectedPeriod, setSelectedPeriod] = useState("this-month");
  
  // RTK Query hooks
  const { data: earningsData, isLoading: earningsLoading } = useGetFarmerEarningsQuery(farmerId, {
    skip: !farmerId,
  });
  
  const { data: transactionsData, isLoading: transactionsLoading } = useGetFarmerTransactionsQuery(
    { farmerId, period: selectedPeriod },
    { skip: !farmerId }
  );
  
  const { data: monthlyData, isLoading: monthlyLoading } = useGetMonthlyEarningsQuery(farmerId, {
    skip: !farmerId,
  });
  
  const [requestWithdrawal, { isLoading: withdrawalLoading }] = useRequestWithdrawalMutation();
  
  // Calculate stats from data
  const totalEarnings = earningsData?.totalEarnings || 0;
  const completedAmount = earningsData?.completedAmount || 0;
  const pendingAmount = earningsData?.pendingAmount || 0;
  const thisMonthEarnings = earningsData?.thisMonthEarnings || 0;
  const growthPercentage = earningsData?.growthPercentage || 0;
  
  const transactions = transactionsData?.transactions || [];
  const monthlyStats = monthlyData?.monthlyStats || [];
  
  // Handle withdrawal
  const handleWithdrawal = async () => {
    if (completedAmount <= 0) {
      toast.error("No funds available for withdrawal");
      return;
    }
    
    try {
      await requestWithdrawal({
        farmer_id: farmerId,
        amount: completedAmount,
      }).unwrap();
      
      toast.success("Withdrawal request submitted successfully");
    } catch (error) {
      toast.error(error?.data?.error || "Failed to request withdrawal");
    }
  };
  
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
            <Button variant="outline" className="gap-2">
              <Download className="h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        {earningsLoading ? (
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
              {transactionsLoading ? (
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
              {monthlyLoading ? (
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

        {/* Withdrawal Section */}
        <Card>
          <CardHeader>
            <CardTitle>Withdraw Funds</CardTitle>
            <CardDescription>Transfer your earnings to your bank account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-lg bg-secondary/50">
              <div>
                <p className="text-sm text-muted-foreground">Available for withdrawal</p>
                <p className="text-2xl font-bold text-foreground">रू {completedAmount.toLocaleString()}</p>
              </div>
              <Button 
                className="gap-2"
                onClick={handleWithdrawal}
                disabled={withdrawalLoading || completedAmount <= 0}
              >
                {withdrawalLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Wallet className="h-4 w-4" />
                )}
                {withdrawalLoading ? "Processing..." : "Withdraw to Bank"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </FarmerDashboardLayout>
  );
};

export default FarmerEarnings;
