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
  Loader2,
} from "lucide-react";
import { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { 
  useGetAllOrdersQuery, 
  useUpdateOrderMutation 
} from "@/store/api/orderApi";

const getStatusIcon = (status) => {
  switch (status?.toUpperCase()) {
    case "PENDING":
      return <Clock className="h-4 w-4" />;
    case "CONFIRMED":
      return <CheckCircle className="h-4 w-4" />;
    case "SHIPPED":
      return <Truck className="h-4 w-4" />;
    case "DELIVERED":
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
    case "DELIVERED":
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
  const [pageByTab, setPageByTab] = useState({
    all: 1,
    pending: 1,
    confirmed: 1,
    shipped: 1,
    delivered: 1,
  });
  const pageSize = 8;
  
  // API hooks
  const { data: ordersData, isLoading: ordersLoading } = useGetAllOrdersQuery();
  const [updateOrder, { isLoading: isUpdating }] = useUpdateOrderMutation();

  // Filter orders that contain items from current farmer
  const myOrders = useMemo(() => {
    if (!ordersData || !user?.farmer?.farmer_id) return [];
    
    return ordersData.filter(order => 
      order.order_items?.some(item => item.farmer_id === user.farmer.farmer_id)
    );
  }, [ordersData, user?.farmer?.farmer_id]);

  // Calculate stats
  const stats = useMemo(() => {
    const pending = myOrders.filter(o => o.status === 'PENDING').length;
    const confirmed = myOrders.filter(o => o.status === 'CONFIRMED').length;
    const shipped = myOrders.filter(o => o.status === 'SHIPPED').length;
    const delivered = myOrders.filter(o => o.status === 'DELIVERED').length;

    return {
      total: myOrders.length,
      pending,
      confirmed,
      shipped,
      delivered,
    };
  }, [myOrders]);

  const sortedOrders = useMemo(() => {
    if (!myOrders.length) return [];
    return [...myOrders].sort((a, b) => {
      const dateA = new Date(a.order_date || a.created_at || 0).getTime();
      const dateB = new Date(b.order_date || b.created_at || 0).getTime();
      if (dateB !== dateA) return dateB - dateA;
      return (b.order_id || 0) - (a.order_id || 0);
    });
  }, [myOrders]);

  const filterOrders = (status) => {
    if (!status || status === "all") return sortedOrders;
    return sortedOrders.filter((order) => order.status?.toUpperCase() === status.toUpperCase());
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

  if (ordersLoading) {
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
                  <p className="text-sm text-muted-foreground">Delivered</p>
                  <p className="text-2xl font-bold">{stats.delivered}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Table with Tabs */}
        <Tabs
          defaultValue="all"
          className="space-y-4"
          onValueChange={(value) => {
            setPageByTab((prev) => ({ ...prev, [value]: 1 }));
          }}
        >
          <TabsList>
            <TabsTrigger value="all">All Orders</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
            <TabsTrigger value="shipped">Shipped</TabsTrigger>
            <TabsTrigger value="delivered">Delivered</TabsTrigger>
          </TabsList>

          {["all", "pending", "confirmed", "shipped", "delivered"].map((tab) => (
            <TabsContent key={tab} value={tab}>
              {(() => {
                const tabOrders = filterOrders(tab === "all" ? undefined : tab);
                const totalPages = Math.max(1, Math.ceil(tabOrders.length / pageSize));
                const safePage = Math.min(pageByTab[tab] || 1, totalPages);
                const startIndex = (safePage - 1) * pageSize;
                const pageOrders = tabOrders.slice(startIndex, startIndex + pageSize);

                return (
                  <Card>
                    <CardHeader>
                      <CardTitle className="capitalize">
                        {tab === "all" ? "All" : tab} Orders
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {tabOrders.length > 0 ? (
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
                            {pageOrders.map(
                              (order) => (
                            <TableRow key={order.order_id}>
                              <TableCell className="font-medium">
                                #{order.order_id}
                              </TableCell>
                              <TableCell>
                                <div>
                                  <p className="font-medium">
                                    {order.user?.buyer?.first_name} {order.user?.buyer?.last_name}
                                  </p>
                                  <p className="text-xs text-muted-foreground">{order.user?.email}</p>
                                </div>
                              </TableCell>
                              <TableCell className="max-w-xs truncate">
                                {order.order_items?.map((item, idx) => (
                                  <span key={idx}>
                                    {item.product?.name} ({item.quantity})
                                    {idx < order.order_items.length - 1 ? ', ' : ''}
                                  </span>
                                ))}
                              </TableCell>
                              <TableCell className="font-semibold">
                                ₹{order.total_amount?.toLocaleString() || 0}
                              </TableCell>
                              <TableCell>
                                {new Date(order.order_date).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <Badge
                                  variant={getStatusColor(order.status)}
                                  className="flex items-center gap-1 w-fit"
                                >
                                  {getStatusIcon(order.status)}
                                  {order.status}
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
                                          Order Details - #{order.order_id}
                                        </DialogTitle>
                                      </DialogHeader>
                                      <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Buyer Name
                                            </p>
                                            <p className="font-medium">
                                              {order.user?.buyer?.first_name} {order.user?.buyer?.last_name}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Email
                                            </p>
                                            <p className="font-medium">
                                              {order.user?.email || 'N/A'}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Phone
                                            </p>
                                            <p className="font-medium">
                                              {order.user?.buyer?.phone || 'N/A'}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Order Date
                                            </p>
                                            <p className="font-medium">
                                              {new Date(order.order_date).toLocaleString()}
                                            </p>
                                          </div>
                                          <div className="col-span-2">
                                            <p className="text-sm text-muted-foreground mb-2">
                                              Order Items
                                            </p>
                                            <div className="space-y-2">
                                              {order.order_items?.filter(item => item.farmer_id === user?.farmer?.farmer_id).map((item, idx) => (
                                                <div key={idx} className="flex justify-between p-2 bg-secondary/30 rounded">
                                                  <span>{item.product?.name}</span>
                                                  <span className="font-medium">
                                                    {item.quantity} × ₹{item.unit_price} = ₹{item.line_total?.toLocaleString()}
                                                  </span>
                                                </div>
                                              ))}
                                            </div>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Total Amount
                                            </p>
                                            <p className="font-medium">
                                              ₹{order.total_amount?.toLocaleString() || 0}
                                            </p>
                                          </div>
                                          <div>
                                            <p className="text-sm text-muted-foreground">
                                              Status
                                            </p>
                                            <Badge variant={getStatusColor(order.status)}>
                                              {order.status}
                                            </Badge>
                                          </div>
                                          {order.delivery_address && (
                                            <div className="col-span-2">
                                              <p className="text-sm text-muted-foreground">
                                                Delivery Address
                                              </p>
                                              <p className="font-medium">
                                                {order.delivery_address}
                                              </p>
                                            </div>
                                          )}
                                        </div>
                                        
                                        {/* Action buttons based on status */}
                                        {order.status === "PENDING" && (
                                          <div className="flex gap-2">
                                            <Button 
                                              className="flex-1"
                                              onClick={() => handleUpdateStatus(order.order_id, 'CONFIRMED')}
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
                                              onClick={() => handleUpdateStatus(order.order_id, 'CANCELLED')}
                                              disabled={isUpdating}
                                            >
                                              Decline
                                            </Button>
                                          </div>
                                        )}
                                        {order.status === "CONFIRMED" && (
                                          <Button 
                                            className="w-full"
                                            onClick={() => handleUpdateStatus(order.order_id, 'SHIPPED')}
                                            disabled={isUpdating}
                                          >
                                            <Truck className="mr-2 h-4 w-4" />
                                            Mark as Shipped
                                          </Button>
                                        )}
                                        {order.status === "SHIPPED" && (
                                          <Button 
                                            className="w-full"
                                            onClick={() => handleUpdateStatus(order.order_id, 'DELIVERED')}
                                            disabled={isUpdating}
                                          >
                                            <CheckCircle className="mr-2 h-4 w-4" />
                                            Mark as Delivered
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

                      {tabOrders.length > 0 && (
                        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
                          <p className="text-sm text-muted-foreground">
                            Showing {startIndex + 1}-{Math.min(startIndex + pageSize, tabOrders.length)} of {tabOrders.length}
                          </p>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setPageByTab((prev) => ({
                                  ...prev,
                                  [tab]: Math.max(1, safePage - 1),
                                }))
                              }
                              disabled={safePage === 1}
                            >
                              Previous
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setPageByTab((prev) => ({
                                  ...prev,
                                  [tab]: Math.min(totalPages, safePage + 1),
                                }))
                              }
                              disabled={safePage === totalPages}
                            >
                              Next
                            </Button>
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })()}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </FarmerDashboardLayout>
  );
}
