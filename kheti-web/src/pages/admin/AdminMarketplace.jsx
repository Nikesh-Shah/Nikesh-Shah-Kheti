/* eslint-disable react-hooks/exhaustive-deps */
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
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  AlertTriangle,
} from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useGetAllProductsQuery, useDeleteProductMutation } from "@/store/api/productApi";
import { useGetAllOrdersQuery } from "@/store/api/orderApi";
import { useGetAllUsersQuery } from "@/store/api/userApi";
import { toast } from "sonner";

export default function AdminMarketplace() {
  const [searchListings, setSearchListings] = useState("");
  const [searchOrders, setSearchOrders] = useState("");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [listingsPage, setListingsPage] = useState(1);
  const [ordersPage, setOrdersPage] = useState(1);
  const itemsPerPage = 10;

  // API hooks
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: usersData } = useGetAllUsersQuery();
  const [deleteProduct] = useDeleteProductMutation();

  const products = useMemo(() => productsData || [], [productsData]);
  const orders = useMemo(() => ordersData || [], [ordersData]);
  const users = useMemo(() => usersData || [], [usersData]);

  // Calculate stats
  const stats = useMemo(() => {
    const completedOrders = orders.filter(o => o.status === 'COMPLETED' || o.status === 'DELIVERED');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
    const totalOrders = orders.length;
    const activeListings = products.filter(p => (p.status === 'AVAILABLE' || p.status === 'ACTIVE') && p.quantity > 0).length;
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
      .filter(o => o.status === 'COMPLETED' || o.status === 'DELIVERED')
      .forEach(order => {
        const month = new Date(order.created_at).getMonth();
        monthlyRevenue[month] += order.total_amount || 0;
      });

    const currentMonth = new Date().getMonth(); // 0-indexed
    return months
      .map((month, index) => ({
        month,
        revenue: monthlyRevenue[index],
      }))
      .slice(0, currentMonth + 1); // show Jan → current month, all months including zeros
  }, [orders]);

  // Prepare listings data
  const listings = useMemo(() => {
    return products.map(product => {
      const farmer = product.farmer;
      const farmerName = farmer 
        ? `${farmer.first_name || ''} ${farmer.last_name || ''}`.trim() || 'Unknown'
        : 'Unknown';
      
      const status = product.status === 'SOLD_OUT' || product.quantity === 0
        ? 'out-of-stock' 
        : product.quantity < 10 
        ? 'low-stock' 
        : 'approved';

      return {
        id: product.product_id,
        product: product.name,
        farmer: farmerName,
        farmerId: product.farmer_id,
        price: `रू ${product.price}/${product.unit}`,
        quantity: `${product.quantity} ${product.unit}`,
        status,
        listed: new Date(product.created_at).toLocaleDateString('en-GB'),
      };
    });
  }, [products, users]);

  // Prepare orders data
  const ordersTableData = useMemo(() => {
    return orders.map(order => {
      const user = users.find(u => u.user_id === order.user_id);
      const buyerName = user 
        ? `${user.first_name || ''} ${user.last_name || ''}`.trim() || user.email
        : 'Unknown';
      
      // Get first order item for display
      const firstItem = order.order_items?.[0];
      const product = firstItem?.product;
      const farmer = firstItem?.farmer;
      const farmerName = farmer 
        ? `${farmer.first_name || ''} ${farmer.last_name || ''}`.trim() || 'Unknown'
        : 'Unknown';

      const productText = order.order_items?.length > 1 
        ? `${product?.name || 'Product'} +${order.order_items.length - 1} more`
        : product?.name || 'Multiple items';

      return {
        id: order.order_id,
        buyer: buyerName,
        farmer: farmerName,
        product: productText,
        amount: `रू ${(order.total_amount || 0).toLocaleString('en-IN')}`,
        status: order.status.toLowerCase(),
        date: new Date(order.created_at).toLocaleDateString('en-GB'),
      };
    });
  }, [orders, users]);

  // Filter listings
  const filteredListings = useMemo(() => {
    if (!searchListings) return listings;
    const search = searchListings.toLowerCase();
    return listings.filter(listing => 
      listing.product.toLowerCase().includes(search) ||
      listing.farmer.toLowerCase().includes(search)
    );
  }, [listings, searchListings]);

  // Paginate listings
  const paginatedListings = useMemo(() => {
    const startIndex = (listingsPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredListings.slice(startIndex, endIndex);
  }, [filteredListings, listingsPage]);

  const totalListingsPages = Math.ceil(filteredListings.length / itemsPerPage);

  // Reset listings page when search changes
  useEffect(() => {
    setListingsPage(1);
  }, [searchListings]);

  // Filter orders
  const filteredOrders = useMemo(() => {
    if (!searchOrders) return ordersTableData;
    const search = searchOrders.toLowerCase();
    return ordersTableData.filter(order => 
      String(order.id).toLowerCase().includes(search) ||
      order.buyer.toLowerCase().includes(search) ||
      order.farmer.toLowerCase().includes(search) ||
      order.product.toLowerCase().includes(search)
    );
  }, [ordersTableData, searchOrders]);

  // Paginate orders
  const paginatedOrders = useMemo(() => {
    const startIndex = (ordersPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredOrders.slice(startIndex, endIndex);
  }, [filteredOrders, ordersPage]);

  const totalOrdersPages = Math.ceil(filteredOrders.length / itemsPerPage);

  // Reset orders page when search changes
  useEffect(() => {
    setOrdersPage(1);
  }, [searchOrders]);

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

  const openDeleteDialog = (productId, productName) => {
    setProductToDelete({ id: productId, name: productName });
    setDeleteDialogOpen(true);
  };

  const handleDeleteProduct = async () => {
    if (!productToDelete) return;
    
    setIsDeleting(true);
    try {
      await deleteProduct(productToDelete.id).unwrap();
      toast.success(`"${productToDelete.name}" has been removed from listings`);
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    } catch (error) {
      console.error('Failed to delete product:', error);
      toast.error('Failed to remove listing. Please try again.');
    } finally {
      setIsDeleting(false);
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
                    रू {(stats.totalRevenue / 1000).toFixed(0)}K
                  </p>
                  <p className="text-xs text-primary flex items-center">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    From {orders.filter(o => o.status === 'COMPLETED' || o.status === 'DELIVERED').length} orders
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
                      stroke="#16a34a"
                      strokeWidth={2}
                      dot={{ fill: "#16a34a", r: 4 }}
                      activeDot={{ r: 6 }}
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
                  <>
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
                      {paginatedListings.map((listing) => (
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
                                  onClick={() => openDeleteDialog(listing.id, listing.product)}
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
                  {totalListingsPages > 1 && (
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Showing {((listingsPage - 1) * itemsPerPage) + 1} to {Math.min(listingsPage * itemsPerPage, filteredListings.length)} of {filteredListings.length} listings
                      </p>
                      <Pagination>
                        <PaginationContent>
                          <PaginationItem>
                            <PaginationPrevious 
                              onClick={() => setListingsPage(p => Math.max(1, p - 1))}
                              className={listingsPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                          {[...Array(totalListingsPages)].map((_, i) => {
                            const page = i + 1;
                            if (
                              page === 1 ||
                              page === totalListingsPages ||
                              (page >= listingsPage - 1 && page <= listingsPage + 1)
                            ) {
                              return (
                                <PaginationItem key={page}>
                                  <PaginationLink
                                    onClick={() => setListingsPage(page)}
                                    isActive={page === listingsPage}
                                    className="cursor-pointer"
                                  >
                                    {page}
                                  </PaginationLink>
                                </PaginationItem>
                              );
                            } else if (page === listingsPage - 2 || page === listingsPage + 2) {
                              return <PaginationEllipsis key={page} />;
                            }
                            return null;
                          })}
                          <PaginationItem>
                            <PaginationNext 
                              onClick={() => setListingsPage(p => Math.min(totalListingsPages, p + 1))}
                              className={listingsPage === totalListingsPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                  </>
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
                  <>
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
                      {paginatedOrders.map((order) => (
                        <TableRow key={order.id}>
                          <TableCell className="font-medium font-mono text-xs">
                            #{order.id}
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
                  {totalOrdersPages > 1 && (
                    <div className="mt-4 flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Showing {((ordersPage - 1) * itemsPerPage) + 1} to {Math.min(ordersPage * itemsPerPage, filteredOrders.length)} of {filteredOrders.length} orders
                      </p>
                      <Pagination>
                        <PaginationContent>
                          <PaginationItem>
                            <PaginationPrevious 
                              onClick={() => setOrdersPage(p => Math.max(1, p - 1))}
                              className={ordersPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                          {[...Array(totalOrdersPages)].map((_, i) => {
                            const page = i + 1;
                            if (
                              page === 1 ||
                              page === totalOrdersPages ||
                              (page >= ordersPage - 1 && page <= ordersPage + 1)
                            ) {
                              return (
                                <PaginationItem key={page}>
                                  <PaginationLink
                                    onClick={() => setOrdersPage(page)}
                                    isActive={page === ordersPage}
                                    className="cursor-pointer"
                                  >
                                    {page}
                                  </PaginationLink>
                                </PaginationItem>
                              );
                            } else if (page === ordersPage - 2 || page === ordersPage + 2) {
                              return <PaginationEllipsis key={page} />;
                            }
                            return null;
                          })}
                          <PaginationItem>
                            <PaginationNext 
                              onClick={() => setOrdersPage(p => Math.min(totalOrdersPages, p + 1))}
                              className={ordersPage === totalOrdersPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                  </>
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Remove Product Listing
            </DialogTitle>
            <DialogDescription className="pt-4">
              Are you sure you want to remove <span className="font-semibold text-foreground">{productToDelete?.name}</span> from the marketplace? 
              This action cannot be undone and will:
              <ul className="list-disc list-inside mt-2 space-y-1 text-sm">
                <li>Remove the product from the marketplace</li>
                <li>Make it unavailable for buyers</li>
                <li>Delete all associated data</li>
              </ul>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteProduct}
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Removing...
                </>
              ) : (
                <>
                  <XCircle className="mr-2 h-4 w-4" />
                  Remove Listing
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminDashboardLayout>
  );
}
