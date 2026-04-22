import BuyerLayout from "@/components/Buyer/BuyerLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Star, Edit, Trash2, ThumbsUp, Loader2 } from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import { selectCurrentUser } from "@/store/slices/authSlice";
import {
  useGetReviewsByUserIdQuery,
  useDeleteReviewMutation,
  useUpdateReviewMutation,
} from "@/store/api/reviewApi";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const renderStars = (rating, interactive = false, onRatingChange = null) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""
          } ${
            star <= rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
          }`}
          onClick={() => interactive && onRatingChange && onRatingChange(star)}
        />
      ))}
    </div>
  );
};

export default function BuyerReviews() {
  const user = useSelector(selectCurrentUser);
  const userId = user?.id || user?.user_id;
  const [editingReview, setEditingReview] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  // Fetch reviews
  const {
    data: reviewsData,
    isLoading,
    error,
  } = useGetReviewsByUserIdQuery(userId, {
    skip: !userId,
  });

  const [deleteReview, { isLoading: isDeleting }] = useDeleteReviewMutation();
  const [updateReview, { isLoading: isUpdating }] = useUpdateReviewMutation();

  const reviews = Array.isArray(reviewsData)
    ? reviewsData
    : reviewsData?.data || [];

  const handleEditClick = (review) => {
    setEditingReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment || "");
  };

  const handleCancelEdit = () => {
    setEditingReview(null);
    setEditRating(5);
    setEditComment("");
  };

  const handleSaveEdit = async () => {
    if (!editingReview) return;

    if (editRating < 1 || editRating > 5) {
      toast.error("Please select a rating between 1 and 5");
      return;
    }

    try {
      await updateReview({
        reviewId: editingReview.review_id,
        rating: editRating,
        comment: editComment,
      }).unwrap();
      toast.success("Review updated successfully");
      handleCancelEdit();
    } catch (error) {
      toast.error("Failed to update review");
      console.error("Error updating review:", error);
    }
  };

  const handleDelete = async (reviewId) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    try {
      await deleteReview(reviewId).unwrap();
      toast.success("Review deleted successfully");
    } catch (error) {
      toast.error("Failed to delete review");
      console.error("Error deleting review:", error);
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

  const calculateStats = () => {
    if (!reviews.length) {
      return { total: 0, average: 0, helpful: 0 };
    }

    const total = reviews.length;
    const average = (reviews.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1);
    const helpful = 0; // You can implement helpful votes later

    return { total, average, helpful };
  };

  const stats = calculateStats();

  if (isLoading) {
    return (
      <BuyerLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </BuyerLayout>
    );
  }

  if (error) {
    return (
      <BuyerLayout>
        <div className="flex flex-col items-center justify-center min-h-[400px]">
          <Star className="h-16 w-16 text-muted-foreground mb-4" />
          <p className="text-destructive mb-4">Error loading reviews</p>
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
            <Star className="h-8 w-8 text-primary fill-primary" />
            My Reviews
          </h1>
          <p className="text-muted-foreground mt-1">
            {stats.total} review{stats.total !== 1 ? 's' : ''} written
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="p-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">{stats.total}</p>
              <p className="text-sm text-muted-foreground">Total Reviews</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">
                {stats.average || "0.0"}
              </p>
              <p className="text-sm text-muted-foreground">Average Rating</p>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-center">
              <p className="text-3xl font-bold text-primary">{stats.helpful}</p>
              <p className="text-sm text-muted-foreground">Helpful Votes</p>
            </div>
          </Card>
        </div>

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <Card className="p-12 text-center">
            <Star className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No reviews yet</h3>
            <p className="text-muted-foreground mb-4">
              You haven't written any reviews yet. Share your experience with products you've purchased!
            </p>
            <Button onClick={() => window.location.href = '/buyer/orders'}>
              Browse Orders to Review
            </Button>
          </Card>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="rounded-lg border border-border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Comment</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {reviews.map((review) => (
                      <TableRow key={review.review_id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-md bg-muted flex items-center justify-center overflow-hidden">
                              {review.product?.image_url || review.product?.product_image ? (
                                <img
                                  src={review.product?.image_url || review.product?.product_image}
                                  alt={review.product?.name || "Product"}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <Star className="h-5 w-5 text-muted-foreground" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">
                                {review.product?.name || "Product"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {review.product?.farmer
                                  ? `${review.product.farmer.first_name} ${review.product.farmer.last_name}`
                                  : "Farmer"}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            {renderStars(review.rating)}
                            {review.order_id && (
                              <Badge variant="secondary" className="text-xs">
                                Verified
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {review.comment || "-"}
                        </TableCell>
                        <TableCell>
                          <div className="text-xs text-muted-foreground">
                            <div>{formatDate(review.created_at)}</div>
                            {review.updated_at !== review.created_at && (
                              <div>Edited {formatDate(review.updated_at)}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleEditClick(review)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleDelete(review.review_id)}
                              disabled={isDeleting}
                            >
                              {isDeleting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Edit Review Dialog */}
      <Dialog open={!!editingReview} onOpenChange={handleCancelEdit}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Review</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Rating</Label>
              {renderStars(editRating, true, setEditRating)}
            </div>
            <div className="space-y-2">
              <Label htmlFor="comment">Comment</Label>
              <Textarea
                id="comment"
                placeholder="Share your experience..."
                value={editComment}
                onChange={(e) => setEditComment(e.target.value)}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancelEdit}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={isUpdating}>
              {isUpdating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </BuyerLayout>
  );
}
