import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { IndianRupee, TrendingUp, ArrowUpRight, Users, ShoppingCart, Download, Search, MoreHorizontal, Eye, CheckCircle, Loader2 } from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { useGetAllUsersQuery } from "@/store/api/userApi";

const AdminEarnings = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [timePeriod, setTimePeriod] = useState("this-month");
  const [farmerEarningsPage, setFarmerEarningsPage] = useState(1);
  const [transactionsPage, setTransactionsPage] = useState(1);
  const itemsPerPage = 10;

  // API Hooks
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: usersData, isLoading: usersLoading } = useGetAllUsersQuery();

  const orders = useMemo(() => ordersData || [], [ordersData]);
  const users = useMemo(() => usersData || [], [usersData]);

  const isLoading = ordersLoading || usersLoading;

  // Filter orders by time period
  const filteredOrders = useMemo(() => {
    const now = new Date();
    let startDate;

    switch (timePeriod) {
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

    return orders.filter(order => {
      const orderDate = new Date(order.created_at);
      return orderDate >= startDate;
    });
  }, [orders, timePeriod]);

  // Calculate stats
  const stats = useMemo(() => {
    const completedOrders = filteredOrders.filter(o => o.status === 'COMPLETED' || o.status === 'DELIVERED');
    
    const totalPlatformRevenue = completedOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
    const commissionRate = 0.05; // 5%
    const totalCommission = totalPlatformRevenue * commissionRate;
    
    // All completed orders are pending payouts (simplified - no isPaidOut field)
    const totalPendingPayouts = completedOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
    
    // Count unique farmers from order items
    const farmerIds = new Set();
    completedOrders.forEach(order => {
      order.order_items?.forEach(item => {
        if (item.farmer_id) farmerIds.add(item.farmer_id);
      });
    });
    const activeSellers = farmerIds.size;

    return {
      totalPlatformRevenue,
      totalCommission,
      totalPendingPayouts,
      activeSellers,
    };
  }, [filteredOrders]);

  // Prepare farmer earnings data
  const farmerEarnings = useMemo(() => {
    const farmerMap = new Map();

    filteredOrders.forEach(order => {
      if (!order.order_items) return;
      
      // Process each order item
      order.order_items.forEach(item => {
        const farmerId = item.farmer_id;
        if (!farmerId) return;

        const farmer = item.farmer || users.find(u => u.user_id === farmerId);
        if (!farmer) return;

        if (!farmerMap.has(farmerId)) {
          const farmerName = farmer.first_name && farmer.last_name
            ? `${farmer.first_name} ${farmer.last_name}`.trim()
            : farmer.email || 'Unknown';
          
          farmerMap.set(farmerId, {
            id: farmerId,
            name: farmerName,
            totalSales: 0,
            commission: 0,
            pending: 0,
            status: 'active',
          });
        }

        const farmerData = farmerMap.get(farmerId);
        const itemAmount = item.line_total || (item.quantity || 0) * (item.unit_price || 0);
        farmerData.totalSales += itemAmount;
        
        if (order.status === 'COMPLETED' || order.status === 'DELIVERED') {
          farmerData.commission += itemAmount * 0.05;
          farmerData.pending += itemAmount;
        }
      });
    });

    return Array.from(farmerMap.values()).sort((a, b) => b.totalSales - a.totalSales);
  }, [filteredOrders, users]);

  // Filter farmer earnings by search
  const filteredFarmerEarnings = useMemo(() => {
    if (!searchTerm) return farmerEarnings;
    
    const term = searchTerm.toLowerCase();
    return farmerEarnings.filter(farmer => 
      farmer.name.toLowerCase().includes(term)
    );
  }, [farmerEarnings, searchTerm]);

  // Paginate farmer earnings
  const paginatedFarmerEarnings = useMemo(() => {
    const startIndex = (farmerEarningsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredFarmerEarnings.slice(startIndex, endIndex);
  }, [filteredFarmerEarnings, farmerEarningsPage]);

  const totalFarmerEarningsPages = Math.ceil(filteredFarmerEarnings.length / itemsPerPage);

  // Reset farmer earnings page when search changes
  useEffect(() => {
    setFarmerEarningsPage(1);
  }, [searchTerm]);

  // Prepare recent transactions
  const allTransactions = useMemo(() => {
    return filteredOrders
      .slice()
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map(order => {
        // Get first farmer from order items
        const firstItem = order.order_items?.[0];
        const farmer = firstItem?.farmer || users.find(u => u.user_id === firstItem?.farmer_id);
        const farmerName = farmer
          ? `${farmer.first_name || ''} ${farmer.last_name || ''}`.trim() || farmer.email || 'Unknown'
          : 'Unknown';
        
        const buyer = users.find(u => u.user_id === order.user_id);
        const buyerName = buyer
          ? `${buyer.first_name || ''} ${buyer.last_name || ''}`.trim() || buyer.email || '-'
          : '-';
        
        const amount = order.total_amount || 0;
        const commission = (order.status === 'COMPLETED' || order.status === 'DELIVERED') ? amount * 0.05 : 0;

        return {
          id: order.order_id,
          type: 'Sale',
          farmer: farmerName,
          buyer: buyerName,
          amount,
          commission,
          date: new Date(order.created_at).toLocaleDateString('en-US'),
          status: order.status,
        };
      });
  }, [filteredOrders, users]);

  // Paginate transactions
  const paginatedTransactions = useMemo(() => {
    const startIndex = (transactionsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return allTransactions.slice(startIndex, endIndex);
  }, [allTransactions, transactionsPage]);

  const totalTransactionsPages = Math.ceil(allTransactions.length / itemsPerPage);

  // Reset transactions page when time period changes
  useMemo(() => {
    setTransactionsPage(1);
  }, [timePeriod]);

  const handleExport = () => {
    try {
      const doc = new jsPDF('p', 'mm', 'a4');
      
      // Add title
      doc.setFontSize(20);
      doc.text('Earnings Report', 14, 15);
      
      // Add metadata
      doc.setFontSize(10);
      doc.text(`Period: ${timePeriod.replace('-', ' ').toUpperCase()}`, 14, 25);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
      
      // Add stats summary
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Financial Summary', 14, 40);
      doc.setFont(undefined, 'normal');
      doc.setFontSize(10);
      doc.text(`Total Revenue: Rs ${stats.totalPlatformRevenue.toLocaleString()}`, 14, 47);
      doc.text(`Commission (5%): Rs ${stats.totalCommission.toLocaleString()}`, 14, 52);
      doc.text(`Pending Payouts: Rs ${stats.totalPendingPayouts.toLocaleString()}`, 14, 57);
      doc.text(`Active Sellers: ${stats.activeSellers}`, 14, 62);
      
      // Farmer Earnings Table
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Farmer Earnings', 14, 72);
      
      const farmerTableData = filteredFarmerEarnings.map(farmer => [
        farmer.name,
        `Rs ${farmer.totalSales.toLocaleString()}`,
        `Rs ${farmer.commission.toLocaleString()}`,
        `Rs ${farmer.pending.toLocaleString()}`,
        farmer.status
      ]);
      
      autoTable(doc, {
        startY: 75,
        head: [['Farmer', 'Total Sales', 'Commission', 'Pending', 'Status']],
        body: farmerTableData,
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 2 },
        headStyles: { fillColor: [59, 130, 246], textColor: 255 },
        columnStyles: {
          0: { cellWidth: 50 },
          1: { cellWidth: 35 },
          2: { cellWidth: 30 },
          3: { cellWidth: 30 },
          4: { cellWidth: 25 }
        },
        margin: { left: 14, right: 14 }
      });
      
      // Recent Transactions Table
      const finalY = doc.lastAutoTable.finalY || 75;
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('Recent Transactions', 14, finalY + 10);
      
      const transactionTableData = allTransactions.slice(0, 20).map(txn => [
        txn.date,
        txn.farmer,
        txn.buyer,
        `Rs ${txn.amount.toLocaleString()}`,
        `Rs ${txn.commission.toLocaleString()}`,
        txn.status
      ]);
      
      autoTable(doc, {
        startY: finalY + 13,
        head: [['Date', 'Farmer', 'Buyer', 'Amount', 'Commission', 'Status']],
        body: transactionTableData,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [59, 130, 246], textColor: 255 },
        columnStyles: {
          0: { cellWidth: 25 },
          1: { cellWidth: 35 },
          2: { cellWidth: 35 },
          3: { cellWidth: 25 },
          4: { cellWidth: 25 },
          5: { cellWidth: 25 }
        },
        margin: { left: 14, right: 14 }
      });
      
      // Save PDF
      doc.save(`earnings-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to generate PDF report');
    }
  };

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Earnings Management</h1>
            <p className="text-muted-foreground mt-1">Monitor platform revenue and farmer payouts</p>
          </div>
          <div className="flex gap-2">
            <Select value={timePeriod} onValueChange={setTimePeriod}>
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
            <Button variant="outline" className="gap-2" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Total Platform Sales</CardTitle>
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <ShoppingCart className="h-5 w-5 text-primary" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">रू {stats.totalPlatformRevenue.toLocaleString()}</div>
                  <div className="flex items-center text-sm text-green-600 mt-1">
                    <ArrowUpRight className="h-4 w-4 mr-1" />
                    <span>For selected period</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Platform Commission</CardTitle>
                  <div className="h-10 w-10 rounded-full bg-green-500/10 flex items-center justify-center">
                    <IndianRupee className="h-5 w-5 text-green-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">रू {stats.totalCommission.toLocaleString()}</div>
                  <p className="text-sm text-muted-foreground mt-1">5% commission rate</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Pending Payouts</CardTitle>
                  <div className="h-10 w-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-yellow-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">रू {stats.totalPendingPayouts.toLocaleString()}</div>
                  <p className="text-sm text-muted-foreground mt-1">To be settled</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">Active Sellers</CardTitle>
                  <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-blue-600" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">{stats.activeSellers}</div>
                  <p className="text-sm text-muted-foreground mt-1">Earning farmers</p>
                </CardContent>
              </Card>
            </div>

            {/* Farmer Earnings Table */}
            <Card>
              <CardHeader>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <CardTitle>Farmer Earnings Overview</CardTitle>
                    <CardDescription>Track individual farmer sales and payouts</CardDescription>
                  </div>
                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search farmers..." 
                      className="pl-9"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredFarmerEarnings.length === 0 ? (
                  <div className="text-center py-12">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No farmer earnings found</h3>
                    <p className="text-sm text-muted-foreground">
                      {searchTerm ? 'Try adjusting your search' : 'No completed sales in selected period'}
                    </p>
                  </div>
                ) : (
                  <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Farmer</TableHead>
                        <TableHead>Total Sales</TableHead>
                        <TableHead>Commission (5%)</TableHead>
                        <TableHead>Pending Payout</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedFarmerEarnings.map((farmer) => (
                        <TableRow key={farmer.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-sm font-semibold text-primary">
                                  {farmer.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <span className="font-medium">{farmer.name}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-semibold">रू {farmer.totalSales.toLocaleString()}</TableCell>
                          <TableCell className="text-green-600">रू {farmer.commission.toLocaleString()}</TableCell>
                          <TableCell>
                            {farmer.pending > 0 ? (
                              <span className="text-yellow-600 font-medium">रू {farmer.pending.toLocaleString()}</span>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant={farmer.status === "active" ? "default" : "secondary"}>
                              {farmer.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem className="gap-2">
                                  <Eye className="h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem className="gap-2">
                                  <CheckCircle className="h-4 w-4" />
                                  Process Payout
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {totalFarmerEarningsPages > 1 && (
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Showing {((farmerEarningsPage - 1) * itemsPerPage) + 1} to {Math.min(farmerEarningsPage * itemsPerPage, filteredFarmerEarnings.length)} of {filteredFarmerEarnings.length} farmers
                      </p>
                      <Pagination>
                        <PaginationContent>
                          <PaginationItem>
                            <PaginationPrevious 
                              onClick={() => setFarmerEarningsPage(p => Math.max(1, p - 1))}
                              className={farmerEarningsPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                          {[...Array(totalFarmerEarningsPages)].map((_, i) => {
                            const page = i + 1;
                            if (
                              page === 1 ||
                              page === totalFarmerEarningsPages ||
                              (page >= farmerEarningsPage - 1 && page <= farmerEarningsPage + 1)
                            ) {
                              return (
                                <PaginationItem key={page}>
                                  <PaginationLink
                                    onClick={() => setFarmerEarningsPage(page)}
                                    isActive={page === farmerEarningsPage}
                                    className="cursor-pointer"
                                  >
                                    {page}
                                  </PaginationLink>
                                </PaginationItem>
                              );
                            } else if (page === farmerEarningsPage - 2 || page === farmerEarningsPage + 2) {
                              return <PaginationEllipsis key={page} />;
                            }
                            return null;
                          })}
                          <PaginationItem>
                            <PaginationNext 
                              onClick={() => setFarmerEarningsPage(p => Math.min(totalFarmerEarningsPages, p + 1))}
                              className={farmerEarningsPage === totalFarmerEarningsPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                  </>
                )}
              </CardContent>
            </Card>

            {/* Recent Transactions */
            <Card>
              <CardHeader>
                <CardTitle>Recent Transactions ({allTransactions.length})</CardTitle>
                <CardDescription>Latest platform sales and payout activity</CardDescription>
              </CardHeader>
              <CardContent>
                {allTransactions.length === 0 ? (
                  <div className="text-center py-12">
                    <ShoppingCart className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">No transactions found</h3>
                    <p className="text-sm text-muted-foreground">No sales or payouts in selected period</p>
                  </div>
                ) : (
                  <>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Farmer</TableHead>
                        <TableHead>Buyer</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Commission</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {paginatedTransactions.map((tx) => (
                        <TableRow key={tx.id}>
                          <TableCell>
                            <Badge variant={tx.type === "Sale" ? "default" : "outline"}>
                              {tx.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium">{tx.farmer}</TableCell>
                          <TableCell>{tx.buyer}</TableCell>
                          <TableCell className="font-semibold">रू {tx.amount.toLocaleString()}</TableCell>
                          <TableCell className="text-green-600">
                            {tx.commission > 0 ? `रू ${tx.commission.toLocaleString()}` : "-"}
                          </TableCell>
                          <TableCell>{tx.date}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {totalTransactionsPages > 1 && (
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Showing {((transactionsPage - 1) * itemsPerPage) + 1} to {Math.min(transactionsPage * itemsPerPage, allTransactions.length)} of {allTransactions.length} transactions
                      </p>
                      <Pagination>
                        <PaginationContent>
                          <PaginationItem>
                            <PaginationPrevious 
                              onClick={() => setTransactionsPage(p => Math.max(1, p - 1))}
                              className={transactionsPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                          {[...Array(totalTransactionsPages)].map((_, i) => {
                            const page = i + 1;
                            if (
                              page === 1 ||
                              page === totalTransactionsPages ||
                              (page >= transactionsPage - 1 && page <= transactionsPage + 1)
                            ) {
                              return (
                                <PaginationItem key={page}>
                                  <PaginationLink
                                    onClick={() => setTransactionsPage(page)}
                                    isActive={page === transactionsPage}
                                    className="cursor-pointer"
                                  >
                                    {page}
                                  </PaginationLink>
                                </PaginationItem>
                              );
                            } else if (page === transactionsPage - 2 || page === transactionsPage + 2) {
                              return <PaginationEllipsis key={page} />;
                            }
                            return null;
                          })}
                          <PaginationItem>
                            <PaginationNext 
                              onClick={() => setTransactionsPage(p => Math.min(totalTransactionsPages, p + 1))}
                              className={transactionsPage === totalTransactionsPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                  </>
                )}
              </CardContent>
            </Card>
}</>
        )}
      </div>
    </AdminDashboardLayout>
  );
};

export default AdminEarnings;
