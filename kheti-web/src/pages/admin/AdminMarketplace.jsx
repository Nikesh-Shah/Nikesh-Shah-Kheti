import AdminDashboardLayout from "@/components/Admin/AdminDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Search,
  MoreHorizontal,
  Eye,
  CheckCircle,
  XCircle,
  Flag,
  ShoppingCart,
  DollarSign,
  IndianRupee,
  Package,
  TrendingUp,
  Loader2,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useGetAllProductsQuery, useDeleteProductMutation } from "@/store/api/productApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { useGetAllUsersQuery } from "@/store/api/userApi";

export default function AdminMarketplace() {
  const [searchListings, setSearchListings] = useState("");
  const [searchOrders, setSearchOrders] = useState("");

  // API hooks
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: usersData } = useGetAllUsersQuery();
  const [deleteProduct] = useDeleteProductMutation();

  const products = useMemo(() => productsData?.data || [], [productsData]);
  const orders = useMemo(() => ordersData?.data || [], [ordersData]);
  const users = useMemo(() => usersData?.data || [], [usersData]);

  // Calculate stats
  const stats = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === 'COMPLETED');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
    const totalOrders = orders.length;
    const activeListings = products.filter(p => p.quantity > 0).length;
    const pendingReview = products.filter(p => p.quantity > 0 && p.quantity < 10).length; // Low stock as pending

    return {
      totalRevenue,
      totalOrders,
      activeListings,
      pendingReview,
    };
  }, [orders, products]);

  // Monthly revenue data
  const revenueData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyRevenue = new Array(12).fill(0);
    
    orders
      .filter(o => o.status === 'COMPLETED')
      .forEach(order => {
        const month = new Date(order.createdAt).getMonth();
        monthlyRevenue[month] += order.total || 0;
      });

    return months.map((month, index) => ({
      month,
      revenue: monthlyRevenue[index],
    })).filter(d => d.revenue > 0);
  }, [orders]);

  // Prepare listings data
  const listings = useMemo(() => {
    return products.map(product => {
      const farmer = users.find(u => u.id === product.farmerId);
      const status = product.quantity === 0 
        ? 'out-of-stock' 
        : product.quantity < 10 
        ? 'low-stock' 
        : 'approved';

      return {
        id: product.id,
        product: product.name,
        farmer: farmer?.name || 'Unknown',
        farmerId: product.farmerId,
        price: `Rs. ${product.price}/${product.unit}`,
        quantity: `${product.quantity} ${product.unit}`,
        status,
        listed: new Date(product.createdAt).toLocaleDateString('en-GB'),
      };
    });
  }, [products, users]);

  // Prepare orders data
  const ordersTableData = useMemo(() => {
    return orders.map(order => {
      const buyer = users.find(u => u.id === order.buyerId);
      
      // Get first product from order items
      const firstItem = order.items?.[0];
      const product = firstItem ? products.find(p => p.id === firstItem.productId) : null;
      const farmer = product ? users.find(u => u.id === product.farmerId) : null;

      return {
        id: order.id,
        buyer: buyer?.name || 'Unknown',
        farmer: farmer?.name || 'Unknown',
        product: product?.name || 'Multiple items',
        amount: `Rs. ${order.total?.toLocaleString('en-IN')}`,
        status: order.status.toLowerCase(),
        date: new Date(order.createdAt).toLocaleDateString('en-GB'),
      };
    });
  }, [orders, users, products]);

  // Filter listings
  const filteredListings = useMemo(() => {
    if (!searchListings) return listings;
    const search = searchListings.toLowerCase();
    return listings.filter(listing => 
      listing.product.toLowerCase().includes(search) ||
      listing.farmer.toLowerCase().includes(search)
    );
  }, [listings, searchListings]);

  // Filter orders
  const filteredOrders = useMemo(() => {
    if (!searchOrders) return ordersTableData;
    const search = searchOrders.toLowerCase();
    return ordersTableData.filter(order => 
      order.id.toLowerCase().includes(search) ||
      order.buyer.toLowerCase().includes(search) ||
      order.farmer.toLowerCase().includes(search) ||
      order.product.toLowerCase().includes(search)
    );
  }, [ordersTableData, searchOrders]);

  const getStatusColor = (status) => {
    switch (status) {
      case "approved":
      case "completed":
      case "delivered":
        return "default";
      case "pending":
      case "processing":
      case "low-stock":
        return "secondary";
      case "flagged":
      case "out-of-stock":
        return "destructive";
      case "confirmed":
      case "shipped":
        return "outline";
      default:
        return "outline";
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Are you sure you want to remove this listing?')) {
      try {
        await deleteProduct(productId).unwrap();
      } catch (error) {
        console.error('Failed to delete product:', error);
        alert('Failed to remove listing');
      }
    }
  };

  if (productsLoading || ordersLoading) {
    return (
      <AdminDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading marketplace data...</p>
          </div>
        </div>
      </AdminDashboardLayout>
    );
  }

  return (
    <AdminDashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            Marketplace Oversight
          </h1>
          <p className="text-muted-foreground">
            Monitor listings, orders, and marketplace analytics
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <IndianRupee className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Revenue</p>
                  <p className="text-2xl font-bold">
                    Rs. {(stats.totalRevenue / 100000).toFixed(1)}L
                  </p>
                  <p className="text-xs text-primary flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    From {orders.filter(o => o.status === 'COMPLETED').length} orders
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <ShoppingCart className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{stats.totalOrders.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-primary/10">
                  <Package className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Active Listings
                  </p>
                  <p className="text-2xl font-bold">{stats.activeListings.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-yellow-500/10">
                  <Flag className="h-6 w-6 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">
                    Low Stock
                  </p>
                  <p className="text-2xl font-bold">{stats.pendingReview}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            {revenueData.length > 0 ? (
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="month" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2}
                      dot={{ fill: "hsl(var(--primary))" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <TrendingUp className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No revenue data available</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="listings" className="space-y-4">
          <TabsList>
            <TabsTrigger value="listings">Product Listings</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="listings">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>All Listings ({filteredListings.length})</CardTitle>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search listings..." 
                      className="pl-9" 
                      value={searchListings}
                      onChange={(e) => setSearchListings(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredListings.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Farmer</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Listed On</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredListings.map((listing) => (
                        <TableRow key={listing.id}>
                          <TableCell className="font-medium">
                            {listing.product}
                          </TableCell>
                          <TableCell>{listing.farmer}</TableCell>
                          <TableCell>{listing.price}</TableCell>
                          <TableCell>{listing.quantity}</TableCell>
                          <TableCell>
                            <Badge
                              variant={getStatusColor(listing.status)}
                              className="capitalize"
                            >
                              {listing.status.replace('-', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>{listing.listed}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  className="text-destructive"
                                  onClick={() => handleDeleteProduct(listing.id)}
                                >
                                  <XCircle className="mr-2 h-4 w-4" />
                                  Remove
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No listings found</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>All Orders ({filteredOrders.length})</CardTitle>
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                      placeholder="Search orders..." 
                      className="pl-9"
                      value={searchOrders}
                      onChange={(e) => setSearchOrders(e.target.value)}
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {filteredOrders.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Buyer</TableHead>
                        <TableHead>Farmer</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredOrders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium font-mono text-xs">
                            {order.id.slice(0, 8)}...
                          </TableCell>
                          <TableCell>{order.buyer}</TableCell>
                          <TableCell>{order.farmer}</TableCell>
                          <TableCell>{order.product}</TableCell>
                          <TableCell>{order.amount}</TableCell>
                          <TableCell>
                            <Badge
                              variant={getStatusColor(order.status)}
                              className="capitalize"
                            >
                              {order.status}
                            </Badge>
                          </TableCell>
                          <TableCell>{order.date}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No orders found</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminDashboardLayout>
  );
}
