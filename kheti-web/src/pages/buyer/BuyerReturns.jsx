import BuyerLayout from "@/components/Buyer/BuyerLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RotateCcw, Package, Clock, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { useSelector } from "react-redux";
import { useGetReturnsByUserIdQuery, useCancelReturnMutation } from "@/store/api/returnApi";
import { useGetOrdersByUserIdQuery } from "@/store/api/orderApi";
import { toast } from "sonner";
import { useMemo } from "react";
import { selectCurrentUser } from "@/store/slices/authSlice";

const getStatusBadge = (status) => {
  const statusConfig = {
    REQUESTED: { variant: "secondary", icon: <Clock className="h-3 w-3" /> },
    APPROVED: { variant: "default", icon: <CheckCircle className="h-3 w-3" /> },
    COMPLETED: { variant: "outline", icon: <CheckCircle className="h-3 w-3" /> },
    REJECTED: { variant: "destructive", icon: <XCircle className="h-3 w-3" /> },
    CANCELLED: { variant: "secondary", icon: <XCircle className="h-3 w-3" /> },
  };

  const config = statusConfig[status] || { variant: "secondary", icon: null };

  return (
    <Badge variant={config.variant} className="flex items-center gap-1 capitalize">
      {config.icon}
      {status?.toLowerCase()}
    </Badge>
  );
};

const getOrderStatusBadge = (status) => {
  const statusConfig = {
    CANCELLED: { variant: "secondary", icon: <XCircle className="h-3 w-3" /> },
  };

  const config = statusConfig[status] || { variant: "secondary", icon: null };

  return (
    <Badge variant={config.variant} className="flex items-center gap-1 capitalize">
      {config.icon}
      {status?.toLowerCase()}
    </Badge>
  );
};

export default function BuyerReturns() {
  const user = useSelector(selectCurrentUser);
  const userId = user?.id || user?.user_id;

  // Fetch returns
  const {
    data: returnsData,
    isLoading: returnsLoading,
    error: returnsError,
  } = useGetReturnsByUserIdQuery(userId, {
    skip: !userId,
  });

  // Fetch orders to get cancelled ones
  const {
    data: ordersData,
    isLoading: ordersLoading,
    error: ordersError,
  } = useGetOrdersByUserIdQuery(userId, {
    skip: !userId,
  });

  const [cancelReturn, { isLoading: isCancelling }] = useCancelReturnMutation();

  // Extract returns and cancelled orders
  const returns = Array.isArray(returnsData)
    ? returnsData
    : returnsData?.data || [];
  const cancelledOrders = useMemo(() => {
    const orders = Array.isArray(ordersData) ? ordersData : ordersData?.data || [];
    return orders.filter((order) => order.status === "CANCELLED");
  }, [ordersData]);

  const handleCancelReturn = async (returnId) => {
    try {
      await cancelReturn(returnId).unwrap();
      toast.success("Return request cancelled successfully");
    } catch (error) {
      toast.error("Failed to cancel return request");
      console.error("Error cancelling return:", error);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  if (returnsLoading || ordersLoading) {
    return (
      <BuyerLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </BuyerLayout>
    );
  }

  if (returnsError || ordersError) {
    return (
      <BuyerLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <RotateCcw className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-destructive mb-4">Error loading data</p>
          <Button onClick={() => window.location.reload()}>Retry</Button>
        </div>
      </BuyerLayout>
    );
  }

  return (
    <BuyerLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <RotateCcw className="h-8 w-8 text-primary" />
            Cancellation & Returns
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your order cancellations and return requests
          </p>
        </div>

        <Tabs defaultValue="returns" className="w-full">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="returns">Returns ({returns.length})</TabsTrigger>
            <TabsTrigger value="cancellations">
              Cancellations ({cancelledOrders.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="returns" className="space-y-4 mt-4">
            {returns.length === 0 ? (
              <Card className="p-12 text-center">
                <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No return requests</h3>
                <p className="text-muted-foreground">
                  You haven't made any return requests yet.
                </p>
              </Card>
            ) : (
              returns.map((item) => (
                <Card key={item.return_id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold">Return Request</span>
                          {getStatusBadge(item.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Return ID: #{item.return_id} • Order ID: #{item.order_id}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          <span className="font-medium">Reason:</span> {item.reason}
                        </p>
                        {item.description && (
                          <p className="text-sm text-muted-foreground">
                            <span className="font-medium">Description:</span> {item.description}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          Requested on: {formatDate(item.created_at)}
                        </p>
                        {item.approved_at && (
                          <p className="text-sm text-muted-foreground">
                            Approved on: {formatDate(item.approved_at)}
                          </p>
                        )}
                        {item.completed_at && (
                          <p className="text-sm text-muted-foreground">
                            Completed on: {formatDate(item.completed_at)}
                          </p>
                        )}
                      </div>
                      <div className="text-right space-y-2">
                        {item.refund_amount && (
                          <>
                            <p className="text-lg font-bold text-primary">
                              Rs. {item.refund_amount.toLocaleString()}
                            </p>
                            <p className="text-sm text-muted-foreground">Refund Amount</p>
                          </>
                        )}
                        {item.status === "REQUESTED" && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive"
                            onClick={() => handleCancelReturn(item.return_id)}
                            disabled={isCancelling}
                          >
                            {isCancelling ? (
                              <>
                                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                Cancelling...
                              </>
                            ) : (
                              "Cancel Request"
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="cancellations" className="space-y-4 mt-4">
            {cancelledOrders.length === 0 ? (
              <Card className="p-12 text-center">
                <XCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">No cancellations</h3>
                <p className="text-muted-foreground">
                  You haven't cancelled any orders yet.
                </p>
              </Card>
            ) : (
              cancelledOrders.map((order) => (
                <Card key={order.order_id}>
                  <CardContent className="p-4">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold">Order #{order.order_id}</span>
                          {getOrderStatusBadge(order.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {order.order_items?.length || 0} item(s)
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Ordered on: {formatDate(order.created_at)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Cancelled on: {formatDate(order.updated_at)}
                        </p>
                        {order.order_items && order.order_items.length > 0 && (
                          <div className="mt-2">
                            <p className="text-sm font-medium">Items:</p>
                            {order.order_items.slice(0, 3).map((item, idx) => (
                              <p key={idx} className="text-sm text-muted-foreground">
                                • {item.product?.name || "Product"} x {item.quantity}
                              </p>
                            ))}
                            {order.order_items.length > 3 && (
                              <p className="text-sm text-muted-foreground">
                                + {order.order_items.length - 3} more item(s)
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-primary">
                          Rs. {order.total_amount?.toLocaleString() || 0}
                        </p>
                        <p className="text-sm text-muted-foreground">Order Amount</p>
                        <Button
                          variant="outline"
                          size="sm"
                          className="mt-2"
                          onClick={() => window.location.href = `/buyer/orders`}
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </BuyerLayout>
  );
}
