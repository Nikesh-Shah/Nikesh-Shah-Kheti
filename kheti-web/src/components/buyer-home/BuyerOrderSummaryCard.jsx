import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

const BuyerOrderSummaryCard = ({ orderSummary, ordersLoading }) => {
  return (
    <Card className="border-primary/20 shadow-sm">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Order status</p>
            <h3 className="text-xl font-semibold">Your recent activity</h3>
          </div>
          <Sparkles className="h-6 w-6 text-primary" />
        </div>
        {ordersLoading ? (
          <p className="text-sm text-muted-foreground">Loading orders...</p>
        ) : (
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg bg-secondary/40 p-3">
              <p className="text-lg font-semibold text-foreground">{orderSummary.pending}</p>
              <p className="text-xs text-muted-foreground">Pending</p>
            </div>
            <div className="rounded-lg bg-secondary/40 p-3">
              <p className="text-lg font-semibold text-foreground">{orderSummary.shipped}</p>
              <p className="text-xs text-muted-foreground">Shipped</p>
            </div>
            <div className="rounded-lg bg-secondary/40 p-3">
              <p className="text-lg font-semibold text-foreground">{orderSummary.delivered}</p>
              <p className="text-xs text-muted-foreground">Delivered</p>
            </div>
          </div>
        )}
        <Button variant="outline" className="w-full" asChild>
          <Link to="/buyer/orders">Track your orders</Link>
        </Button>
      </CardContent>
    </Card>
  );
};

export default BuyerOrderSummaryCard;
