import BuyerLayout from "@/components/Buyer/BuyerLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  ShoppingCart,
  Clock,
  CheckCircle,
  Truck,
  Package,
  Eye,
  AlertCircle,
  Star,
  XCircle,
} from "lucide-react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import { useGetOrdersByUserIdQuery, useCancelOrderMutation } from "@/store/api/orderApi";
import { useCreateReviewMutation, useGetReviewsByUserIdQuery } from "@/store/api/reviewApi";
import { useMemo, useState } from "react";
import { toast } from "sonner";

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
  const userId = user?.id || user?.user_id;
  const { data: ordersData, isLoading, error } = useGetOrdersByUserIdQuery(userId, {
    skip: !userId,
  });
  const { data: userReviewsData } = useGetReviewsByUserIdQuery(userId, {
    skip: !userId,
  });
  const [createReview, { isLoading: isSubmittingReview }] = useCreateReviewMutation();
  const [cancelOrder, { isLoading: isCancelling }] = useCancelOrderMutation();

  const [cancelDialog, setCancelDialog] = useState({ open: false, orderId: null });
  const [cancelReason, setCancelReason] = useState("");
  const [pageByTab, setPageByTab] = useState({
    all: 1,
    processing: 1,
    shipped: 1,
    delivered: 1,
  });
  const [ratingDialog, setRatingDialog] = useState({
    open: false,
    orderItem: null,
    orderId: null,
    rating: 0,
    comment: "",
  });

  const pageSize = 6;

  const handleCancelOrder = async () => {
    const trimmedReason = cancelReason.trim();
    if (!trimmedReason) {
      toast.error("Please provide a cancellation reason");
      return;
    }

    try {
      await cancelOrder({ id: cancelDialog.orderId, reason: trimmedReason }).unwrap();
      toast.success("Order cancelled successfully");
    } catch (error) {
      toast.error(error?.data?.error || "Failed to cancel order");
    } finally {
      setCancelDialog({ open: false, orderId: null });
      setCancelReason("");
    }
  };

  // Check if a product in an order has been reviewed
  const hasReviewed = (orderId, productId) => {
    if (!userReviewsData) return false;
    return userReviewsData.some(
      (review) => review.order_id === orderId && review.product_id === productId
    );
  };

  // Handle rating submission
  const handleSubmitRating = async () => {
    if (ratingDialog.rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    try {
      await createReview({
        userId: user.id,
        productId: ratingDialog.orderItem.product_id,
        orderId: ratingDialog.orderId,
        rating: ratingDialog.rating,
        comment: ratingDialog.comment,
      }).unwrap();

      toast.success("Review submitted successfully!");
      setRatingDialog({ open: false, orderItem: null, orderId: null, rating: 0, comment: "" });
    } catch (error) {
      console.error("Error submitting review:", error);
      toast.error(error?.data?.message || "Failed to submit review");
    }
  };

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

  const sortedOrders = useMemo(() => {
    if (!ordersData) return [];
    return [...ordersData].sort((a, b) => {
      const dateA = new Date(a.order_date || a.created_at || 0).getTime();
      const dateB = new Date(b.order_date || b.created_at || 0).getTime();
      if (dateB !== dateA) return dateB - dateA;
      return (b.order_id || 0) - (a.order_id || 0);
    });
  }, [ordersData]);

  const filterOrders = (status) => {
    if (!sortedOrders.length) return [];
    if (!status || status === "all") return sortedOrders;
    
    switch (status) {
      case "processing":
        return sortedOrders.filter(o => ["PENDING", "PROCESSING"].includes(o.status));
      case "shipped":
        return sortedOrders.filter(o => ["CONFIRMED", "SHIPPED"].includes(o.status));
      case "delivered":
        return sortedOrders.filter(o => o.status === "DELIVERED");
      default:
        return sortedOrders;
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
          <Tabs
            defaultValue="all"
            className="space-y-4"
            onValueChange={(value) => {
              setPageByTab((prev) => ({ ...prev, [value]: 1 }));
            }}
          >
            <TabsList>
              <TabsTrigger value="all">All Orders</TabsTrigger>
              <TabsTrigger value="processing">Processing</TabsTrigger>
              <TabsTrigger value="shipped">Shipped</TabsTrigger>
              <TabsTrigger value="delivered">Delivered</TabsTrigger>
            </TabsList>

            {["all", "processing", "shipped", "delivered"].map((tab) => (
              <TabsContent key={tab} value={tab} className="space-y-4">
                {(() => {
                  const tabOrders = filterOrders(tab === "all" ? undefined : tab);
                  const totalPages = Math.max(1, Math.ceil(tabOrders.length / pageSize));
                  const safePage = Math.min(pageByTab[tab] || 1, totalPages);
                  const startIndex = (safePage - 1) * pageSize;
                  const pageOrders = tabOrders.slice(startIndex, startIndex + pageSize);

                  return (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="rounded-lg border border-border">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Order ID</TableHead>
                                <TableHead>Items</TableHead>
                                <TableHead>Total</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {pageOrders.map((order) => (
                                <TableRow key={order.order_id}>
                                  <TableCell className="font-medium">ORD-{order.order_id}</TableCell>
                                  <TableCell>{order.order_items?.length || 0}</TableCell>
                                  <TableCell className="font-semibold text-primary">
                                    Rs. {order.total_amount?.toLocaleString()}
                                  </TableCell>
                                  <TableCell>{formatDate(order.order_date)}</TableCell>
                                  <TableCell>
                                    <Badge
                                      variant={getStatusColor(order.status)}
                                      className="inline-flex items-center gap-1"
                                    >
                                      {getStatusIcon(order.status)}
                                      {order.status}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="text-right">
                                    <div className="flex justify-end gap-2">
                                      {["PENDING", "PROCESSING"].includes(order.status) && (
                                        <Button
                                          variant="outline"
                                          size="sm"
                                          className="text-destructive hover:text-destructive"
                                          onClick={() => {
                                            setCancelReason("");
                                            setCancelDialog({ open: true, orderId: order.order_id });
                                          }}
                                          disabled={isCancelling}
                                        >
                                          <XCircle className="mr-2 h-4 w-4" />
                                          Cancel
                                        </Button>
                                      )}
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
                                              <p className="font-semibold mb-3">Order Items</p>
                                              <div className="space-y-3">
                                                {order.order_items?.map((item, idx) => (
                                                  <div key={idx} className="flex justify-between items-start gap-4 p-4 bg-muted rounded-lg border border-border">
                                                    <div className="flex-1">
                                                      <div className="flex items-start gap-3">
                                                        <Package className="h-5 w-5 text-muted-foreground mt-0.5" />
                                                        <div>
                                                          <p className="font-medium">{item.product?.name}</p>
                                                          <p className="text-sm text-muted-foreground mt-1">
                                                            {item.quantity} {item.product?.unit} × Rs. {item.unit_price}
                                                          </p>
                                                          {item.farmer && (
                                                            <p className="text-xs text-muted-foreground mt-1">
                                                              Farmer: {item.farmer.first_name} {item.farmer.last_name}
                                                            </p>
                                                          )}
                                                        </div>
                                                      </div>
                                                    </div>
                                                    <div className="flex flex-col items-end gap-2">
                                                      <p className="font-semibold text-lg">
                                                        Rs. {item.line_total?.toLocaleString()}
                                                      </p>
                                                      {order.status === "DELIVERED" && !hasReviewed(order.order_id, item.product_id) && (
                                                        <Button
                                                          size="sm"
                                                          variant="outline"
                                                          onClick={(e) => {
                                                            e.stopPropagation();
                                                            setRatingDialog({
                                                              open: true,
                                                              orderItem: item,
                                                              orderId: order.order_id,
                                                              rating: 0,
                                                              comment: "",
                                                            });
                                                          }}
                                                        >
                                                          <Star className="h-3 w-3 mr-1" />
                                                          Rate
                                                        </Button>
                                                      )}
                                                      {order.status === "DELIVERED" && hasReviewed(order.order_id, item.product_id) && (
                                                        <Badge variant="secondary">
                                                          <Star className="h-3 w-3 mr-1 text-yellow-400 stroke-2" fill="none" />
                                                          Reviewed
                                                        </Badge>
                                                      )}
                                                    </div>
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
                                                    <Badge variant={(order.payment.status ?? order.payment.payment_status) === "COMPLETED" ? "default" : "secondary"}>
                                                      {order.payment.status ?? order.payment.payment_status ?? "PENDING"}
                                                    </Badge>
                                                  </div>
                                                </div>
                                              </div>
                                            )}
                                          </div>
                                        </DialogContent>
                                      </Dialog>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              ))}
                              {tabOrders.length === 0 && (
                                <TableRow>
                                  <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                                    No {tab !== "all" ? tab : ""} orders found
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>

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
        )}

        {/* Rating Dialog */}
        <Dialog open={ratingDialog.open} onOpenChange={(open) => !isSubmittingReview && setRatingDialog({ ...ratingDialog, open })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Rate Product</DialogTitle>
              <DialogDescription>
                Share your experience with {ratingDialog.orderItem?.product?.name}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Star Rating */}
              <div>
                <label className="text-sm font-medium mb-2 block">Your Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRatingDialog({ ...ratingDialog, rating: star })}
                      className="transition-transform hover:scale-110"
                      disabled={isSubmittingReview}
                    >
                      <Star
                        className={`h-8 w-8 stroke-2 ${
                          star <= ratingDialog.rating
                            ? "text-yellow-400"
                            : "text-gray-300"
                        }`}
                        fill="none"
                      />
                    </button>
                  ))}
                </div>
                {ratingDialog.rating > 0 && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {ratingDialog.rating === 1 && "Poor"}
                    {ratingDialog.rating === 2 && "Fair"}
                    {ratingDialog.rating === 3 && "Good"}
                    {ratingDialog.rating === 4 && "Very Good"}
                    {ratingDialog.rating === 5 && "Excellent"}
                  </p>
                )}
              </div>

              {/* Comment */}
              <div>
                <label className="text-sm font-medium mb-2 block">Your Review (Optional)</label>
                <Textarea
                  placeholder="Share your thoughts about this product..."
                  value={ratingDialog.comment}
                  onChange={(e) => setRatingDialog({ ...ratingDialog, comment: e.target.value })}
                  rows={4}
                  disabled={isSubmittingReview}
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setRatingDialog({ open: false, orderItem: null, orderId: null, rating: 0, comment: "" })}
                  disabled={isSubmittingReview}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitRating}
                  disabled={ratingDialog.rating === 0 || isSubmittingReview}
                >
                  {isSubmittingReview ? "Submitting..." : "Submit Review"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Cancel Order Dialog */}
      <Dialog
        open={cancelDialog.open}
        onOpenChange={(open) => {
          if (!open) {
            setCancelDialog({ open: false, orderId: null });
            setCancelReason("");
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Order</DialogTitle>
            <DialogDescription>
              Please share why you are cancelling Order #{cancelDialog.orderId}. This helps us improve.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Cancellation Reason</label>
              <Textarea
                placeholder="Enter your reason for cancellation..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                rows={4}
                disabled={isCancelling}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setCancelDialog({ open: false, orderId: null });
                  setCancelReason("");
                }}
                disabled={isCancelling}
              >
                Keep Order
              </Button>
              <Button
                variant="destructive"
                onClick={handleCancelOrder}
                disabled={isCancelling || cancelReason.trim().length === 0}
              >
                {isCancelling ? "Cancelling..." : "Cancel Order"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </BuyerLayout>
  );
}
