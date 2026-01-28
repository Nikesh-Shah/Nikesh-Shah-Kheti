import FarmerDashboardLayout from "@/components/Farmer/FarmerDashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ShoppingCart,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  Eye,
  MessageSquare,
  Loader2,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { 
  useGetAllOrdersQuery, 
  useUpdateOrderMutation 
} from "@/store/api/orderApi";
import { useGetAllProductsQuery } from "@/store/api/productApi";

const getStatusIcon = (status) => {
  switch (status?.toUpperCase()) {
    case "PENDING":
      return <Clock className="h-4 w-4" />;
    case "CONFIRMED":
      return <CheckCircle className="h-4 w-4" />;
    case "SHIPPED":
      return <Truck className="h-4 w-4" />;
    case "COMPLETED":
      return <CheckCircle className="h-4 w-4" />;
    case "CANCELLED":
      return <XCircle className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
};

const getStatusColor = (status) => {
  switch (status?.toUpperCase()) {
    case "PENDING":
      return "outline";
    case "CONFIRMED":
      return "default";
    case "SHIPPED":
      return "secondary";
    case "COMPLETED":
      return "default";
    case "CANCELLED":
      return "destructive";
    default:
      return "outline";
  }
};

export default function FarmerOrders() {
  const { user } = useSelector((state) => state.auth);
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // API hooks
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const { data: productsData, isLoading: productsLoading } = useGetAllProductsQuery();
  const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation();

  // Filter orders for current farmer's products
  const myProducts = useMemo(() => 
    productsData?.data?.filter(p => p.farmerId === user?.id) || [],
    [productsData, user?.id]
  );

  const myProductIds = useMemo(() => 
    myProducts.map(p => p.id),
    [myProducts]
  );

  const myOrders = useMemo(() => 
    ordersData?.data?.filter(order => 
      order.items?.some(item => myProductIds.includes(item.productId))
    ) || [],
    [ordersData, myProductIds]
  );

  // Calculate stats
  const stats = useMemo(() => {
    const pending = myOrders.filter(o => o.status === 'PENDING').length;
    const confirmed = myOrders.filter(o => o.status === 'CONFIRMED').length;
    const shipped = myOrders.filter(o => o.status === 'SHIPPED').length;
    const completed = myOrders.filter(o => o.status === 'COMPLETED').length;

    return {
      total: myOrders.length,
      pending,
      confirmed,
      shipped,
      completed,
    };
  }, [myOrders]);

  const filterOrders = (status) => {
    if (!status || status === "all") return myOrders;
    return myOrders.filter((order) => order.status?.toUpperCase() === status.toUpperCase());
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      await updateOrder({ id: orderId, status: newStatus }).unwrap();
      setSelectedOrder(null);
    } catch (error) {
      console.error('Failed to update order:', error);
      alert('Failed to update order status');
    }
  };

  const getProductName = (productId) => {
    const product = myProducts.find(p => p.id === productId);
    return product?.name || 'Unknown Product';
  };

  const formatOrderItems = (items) => {
    if (!items || items.length === 0) return 'N/A';
    return items.map(item => `${getProductName(item.productId)} (${item.quantity})`).join(', ');
  };

  if (ordersLoading || productsLoading) {
    return (
      <FarmerDashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
            <p className="text-muted-foreground">Loading orders...</p>
          </div>
        </div>
      </FarmerDashboardLayout>
    );
  }

  return (
    <FarmerDashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Orders</h1>
          <p className="text-muted-foreground">
            Manage incoming orders from buyers
          </p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-5">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <ShoppingCart className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Total Orders</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Clock className="h-8 w-8 text-yellow-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Pending</p>
                  <p className="text-2xl font-bold">{stats.pending}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-sm text-muted-foreground">Confirmed</p>
                  <p className="text-2xl font-bold">{stats.confirmed}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <Truck className="h-8 w-8 text-blue-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Shipped</p>
                  <p className="text-2xl font-bold">{stats.shipped}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-8 w-8 text-green-500" />
                <div>
                  <p className="text-sm text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold">{stats.completed}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Table with Tabs */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList>
            <TabsTrigger value="all">All Orders</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
            <TabsTrigger value="shipped">Shipped</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>

          {["all", "pending", "confirmed", "shipped", "completed"].map((tab) => (
            <TabsContent key={tab} value={tab}>
              <Card>
                <CardHeader>
                  <CardTitle className="capitalize">
                    {tab === "all" ? "All" : tab} Orders
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {filterOrders(tab === "all" ? undefined : tab).length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Buyer</TableHead>
                          <TableHead>Products</TableHead>
                          <TableHead>Total</TableHead>
                          <TableHead>Date</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filterOrders(tab === "all" ? undefined : tab).map(
                          (order) => (
                            <TableRow key={order.id}>
                              <TableCell className="font-medium">
                                #{order.id}
                              </TableCell>
                              <TableCell>
                                <div>
                                  <p className="font-medium">{order.buyer?.name || 'N/A'}</p>
                                  <p className="text-xs text-muted-foreground">{order.buyer?.email}</p>
                                </div>
                              </TableCell>
                              <TableCell className="max-w-xs truncate">
                                {formatOrderItems(order.items)}
                              </TableCell>
                              <TableCell className="font-semibold">
                                Rs. {order.total?.toLocaleString() || 0}
                              </TableCell>
                              <TableCell>
                                {new Date(order.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={getStatusColor(order.status)}
                                  className="flex items-center gap-1 w-fit"
                                >
                                  {getStatusIcon(order.status)}
                                  {order.status?.toLowerCase()}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-2">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button 
                                        variant="ghost" 
                                        size="icon"
                                        onClick={() => setSelectedOrder(order)}
                                      >
                                        <Eye className="h-4 w-4" />
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl">
                                      <DialogHeader>
                                        <DialogTitle>
                                          Order Details - #{order.id}
                                        </DialogTitle>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Buyer Name
                                            </p>
                                            <p className="font-medium">
                                              {order.buyer?.name || 'N/A'}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Email
                                            </p>
                                            <p className="font-medium">
                                              {order.buyer?.email || 'N/A'}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Phone
                                            </p>
                                            <p className="font-medium">
                                              {order.buyer?.phone || 'N/A'}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Order Date
                                            </p>
                                            <p className="font-medium">
                                              {new Date(order.createdAt).toLocaleString()}
                                            </p>
                                          </div>
                                          <div className="col-span-2">
                                            <p className="text-sm text-muted-foreground mb-2">
                                              Order Items
                                            </p>
                                            <div className="space-y-2">
                                              {order.items?.map((item, idx) => (
                                                <div key={idx} className="flex justify-between p-2 bg-secondary/30 rounded">
                                                  <span>{getProductName(item.productId)}</span>
                                                  <span className="font-medium">
                                                    {item.quantity} × Rs. {item.price} = Rs. {(item.quantity * item.price).toLocaleString()}
                                                  </span>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Subtotal
                                            </p>
                                            <p className="font-medium">
                                              Rs. {order.total?.toLocaleString() || 0}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Status
                                            </p>
                                            <Badge variant={getStatusColor(order.status)}>
                                              {order.status?.toLowerCase()}
                                            </Badge>
                                          </div>
                                          {order.shippingAddress && (
                                            <div className="col-span-2">
                                              <p className="text-sm text-muted-foreground">
                                                Delivery Address
                                              </p>
                                              <p className="font-medium">
                                                {order.shippingAddress}
                                              </p>
                                            </div>
                                          )}
                                          {order.notes && (
                                            <div className="col-span-2">
                                              <p className="text-sm text-muted-foreground">
                                                Notes
                                              </p>
                                              <p className="font-medium">
                                                {order.notes}
                                              </p>
                                            </div>
                                          )}
                                        </div>
                                        
                                        {/* Action buttons based on status */}
                                        {order.status === "PENDING" && (
                                          <div className="flex gap-2">
                                            <Button 
                                              className="flex-1"
                                              onClick={() => handleUpdateStatus(order.id, 'CONFIRMED')}
                                              disabled={isUpdating}
                                            >
                                              {isUpdating ? (
                                                <>
                                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                  Updating...
                                                </>
                                              ) : (
                                                'Confirm Order'
                                              )}
                                            </Button>
                                            <Button
                                              variant="destructive"
                                              className="flex-1"
                                              onClick={() => handleUpdateStatus(order.id, 'CANCELLED')}
                                              disabled={isUpdating}
                                            >
                                              Decline
                                            </Button>
                                          </div>
                                        )}
                                        {order.status === "CONFIRMED" && (
                                          <Button 
                                            className="w-full"
                                            onClick={() => handleUpdateStatus(order.id, 'SHIPPED')}
                                            disabled={isUpdating}
                                          >
                                            <Truck className="mr-2 h-4 w-4" />
                                            Mark as Shipped
                                          </Button>
                                        )}
                                        {order.status === "SHIPPED" && (
                                          <Button 
                                            className="w-full"
                                            onClick={() => handleUpdateStatus(order.id, 'COMPLETED')}
                                            disabled={isUpdating}
                                          >
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                            Mark as Completed
                                          </Button>
                                        )}
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </div>
                              </TableCell>
                            </TableRow>
                          )
                        )}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="py-12 text-center text-muted-foreground">
                      <ShoppingCart className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No {tab !== 'all' ? tab : ''} orders found</p>
                      <p className="text-sm mt-1">Orders will appear here when buyers place them</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </FarmerDashboardLayout>
  );
}
