import { ShoppingBag, Truck, ShieldCheck } from "lucide-react";

const BuyerHighlights = () => {
  return (
    <div className="grid gap-3">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
          <Truck className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium">Fast delivery</p>
          <p className="text-xs text-muted-foreground">Same day in major cities</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
          <ShieldCheck className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium">Verified sellers</p>
          <p className="text-xs text-muted-foreground">Trusted farmers and vendors</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
          <ShoppingBag className="h-5 w-5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-medium">Secure payments</p>
          <p className="text-xs text-muted-foreground">COD, eSewa, and cards</p>
        </div>
      </div>
    </div>
  );
};

export default BuyerHighlights;
