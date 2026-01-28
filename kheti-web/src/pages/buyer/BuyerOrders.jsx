import BuyerLayout from "@/components/Buyer/BuyerLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Package,
  Eye,
  MessageSquare,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { useGetOrdersByUserIdQuery } from "@/store/api/orderApi";
import { useMemo } from "react";

const getStatusIcon = (status) => {
  switch (status) {
    case "PENDING":
    case "PROCESSING":
      return <Clock className="h-4 w-4" />;
    case "CONFIRMED":
    case "SHIPPED":
      return <Truck className="h-4 w-4" />;
    case "DELIVERED":
      return <CheckCircle className="h-4 w-4" />;
    default:
      return <Package className="h-4 w-4" />;
  }
};

const getStatusColor = (status) => {
  switch (status) {
    case "PENDING":
    case "PROCESSING":
      return "secondary";
    case "CONFIRMED":
    case "SHIPPED":
      return "outline";
    case "DELIVERED":
      return "default";
    case "CANCELLED":
      return "destructive";
    default:
      return "outline";
  }
};

const formatDate = (dateString) => {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export default function BuyerOrders() {
  const user = useSelector(selectCurrentUser);
  const { data: ordersData, isLoading, error } = useGetOrdersByUserIdQuery(user?.user_id, {
    skip: !user?.user_id,
  });

  // Calculate stats from real data
  const stats = useMemo(() => {
    if (!ordersData) {
      return {
        total: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
      };
    }

    return {
      total: ordersData.length,
      processing: ordersData.filter(o => ["PENDING", "PROCESSING"].includes(o.status)).length,
      shipped: ordersData.filter(o => ["CONFIRMED", "SHIPPED"].includes(o.status)).length,
      delivered: ordersData.filter(o => o.status === "DELIVERED").length,
    };
  }, [ordersData]);

  const filterOrders = (status) => {
    if (!ordersData) return [];
    if (!status || status === "all") return ordersData;
    
    switch (status) {
      case "processing":
        return ordersData.filter(o => ["PENDING", "PROCESSING"].includes(o.status));
      case "shipped":
        return ordersData.filter(o => ["CONFIRMED", "SHIPPED"].includes(o.status));
      case "delivered":
        return ordersData.filter(o => o.status === "DELIVERED");
      default:
        return ordersData;
    }
  };

  if (isLoading) {
    return (
      <BuyerLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4 animate-pulse" />
            <p className="text-muted-foreground">Loading your orders...</p>
          </div>
        </div>
      </BuyerLayout>
    );
  }

  if (error) {
    return (
      <BuyerLayout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <p className="text-destructive">Failed to load orders</p>
            <p className="text-sm text-muted-foreground mt-2">{error?.data?.error || error?.message}</p>
          </div>
        </div>
      </BuyerLayout>
    );
  }

  return (
    <BuyerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">My Orders</h1>
          <p className="text-muted-foreground">Track and manage your orders</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Total Orders</p>
                  <p className="text-xl font-bold">{stats.total}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-2">
                <Clock className="h-6 w-6 text-yellow-500" />
                <div>
                  <p className="text-xs text-muted-foreground">Processing</p>
                  <p className="text-xl font-bold">{stats.processing}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-2">
                <Truck className="h-6 w-6 text-blue-500" />
                <div>
                  <p className="text-xs text-muted-foreground">In Transit</p>
                  <p className="text-xl font-bold">{stats.shipped}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-6 w-6 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Delivered</p>
                  <p className="text-xl font-bold">{stats.delivered}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders */}
        {ordersData && ordersData.length === 0 ? (
          <Card>
            <CardContent className="py-16">
              <div className="text-center">
                <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
                <p className="text-muted-foreground mb-4">
                  Start shopping to place your first order
                </p>
                <Button>Browse Products</Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Tabs defaultValue="all" className="space-y-4">
            <TabsList>
              <TabsTrigger value="all">All Orders</TabsTrigger>
              <TabsTrigger value="processing">Processing</TabsTrigger>
              <TabsTrigger value="shipped">Shipped</TabsTrigger>
              <TabsTrigger value="delivered">Delivered</TabsTrigger>
            </TabsList>

            {["all", "processing", "shipped", "delivered"].map((tab) => (
              <TabsContent key={tab} value={tab} className="space-y-4">
                {filterOrders(tab === "all" ? undefined : tab).map((order) => (
                  <Card key={order.order_id}>
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold text-lg">
                              Order #{order.order_id}
                            </h3>
                            <Badge
                              variant={getStatusColor(order.status)}
                              className="flex items-center gap-1"
                            >
                              {getStatusIcon(order.status)}
                              {order.status}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <p className="text-muted-foreground">Order ID</p>
                              <p className="font-medium">ORD-{order.order_id}</p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Items</p>
                              <p className="font-medium">
                                {order.order_items?.length || 0} item(s)
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Total</p>
                              <p className="font-medium text-primary">
                                Rs. {order.total_amount?.toLocaleString()}
                              </p>
                            </div>
                            <div>
                              <p className="text-muted-foreground">Order Date</p>
                              <p className="font-medium">{formatDate(order.order_date)}</p>
                            </div>
                          </div>
                          
                          {/* Order Items List */}
                          <div className="mt-3 space-y-2">
                            {order.order_items?.slice(0, 2).map((item, idx) => (
                              <div key={idx} className="flex items-center gap-2 text-sm">
                                <Package className="h-4 w-4 text-muted-foreground" />
                                <span>
                                  {item.product?.name} - {item.quantity} {item.product?.unit} 
                                  {item.farmer && (
                                    <span className="text-muted-foreground ml-2">
                                      from {item.farmer.first_name} {item.farmer.last_name}
                                    </span>
                                  )}
                                </span>
                              </div>
                            ))}
                            {order.order_items?.length > 2 && (
                              <p className="text-sm text-muted-foreground ml-6">
                                +{order.order_items.length - 2} more item(s)
                              </p>
                            )}
                          </div>

                          {order.delivery_address && (
                            <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                              <MapPin className="h-4 w-4" />
                              <span>Delivery to: {order.delivery_address}</span>
                            </div>
                          )}
                          
                          {order.status === "DELIVERED" && order.delivery_date && (
                            <div className="mt-2 text-sm text-primary">
                              Delivered on {formatDate(order.delivery_date)}
                            </div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Eye className="mr-2 h-4 w-4" />
                                Details
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>
                                  Order Details - ORD-{order.order_id}
                                </DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <p className="text-sm text-muted-foreground">Order ID</p>
                                    <p className="font-medium">ORD-{order.order_id}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Status</p>
                                    <Badge variant={getStatusColor(order.status)}>
                                      {order.status}
                                    </Badge>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Order Date</p>
                                    <p className="font-medium">{formatDate(order.order_date)}</p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">Total Amount</p>
                                    <p className="font-medium text-primary">
                                      Rs. {order.total_amount?.toLocaleString()}
                                    </p>
                                  </div>
                                  <div className="col-span-2">
                                    <p className="text-sm text-muted-foreground">Delivery Address</p>
                                    <p className="font-medium">{order.delivery_address || "N/A"}</p>
                                  </div>
                                </div>

                                <div>
                                  <p className="font-semibold mb-2">Order Items</p>
                                  <div className="space-y-2">
                                    {order.order_items?.map((item, idx) => (
                                      <div key={idx} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                                        <div>
                                          <p className="font-medium">{item.product?.name}</p>
                                          <p className="text-sm text-muted-foreground">
                                            {item.quantity} {item.product?.unit} × Rs. {item.unit_price}
                                          </p>
                                          {item.farmer && (
                                            <p className="text-xs text-muted-foreground mt-1">
                                              Farmer: {item.farmer.first_name} {item.farmer.last_name}
                                            </p>
                                          )}
                                        </div>
                                        <p className="font-semibold">
                                          Rs. {item.line_total?.toLocaleString()}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {order.payment && (
                                  <div className="border-t pt-4">
                                    <p className="font-semibold mb-2">Payment Information</p>
                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                      <div>
                                        <p className="text-muted-foreground">Payment Method</p>
                                        <p className="font-medium">{order.payment.payment_method}</p>
                                      </div>
                                      <div>
                                        <p className="text-muted-foreground">Payment Status</p>
                                        <Badge variant={order.payment.payment_status === "COMPLETED" ? "default" : "secondary"}>
                                          {order.payment.payment_status}
                                        </Badge>
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </DialogContent>
                          </Dialog>
                          <Button variant="outline" size="sm">
                            <MessageSquare className="mr-2 h-4 w-4" />
                            Chat
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                {filterOrders(tab === "all" ? undefined : tab).length === 0 && (
                  <Card>
                    <CardContent className="py-12">
                      <div className="text-center text-muted-foreground">
                        No {tab !== "all" ? tab : ""} orders found
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            ))}
          </Tabs>
        )}
      </div>
    </BuyerLayout>
  );
}
