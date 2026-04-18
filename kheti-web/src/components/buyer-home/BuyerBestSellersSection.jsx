import { Badge } from "@/components/ui/badge";
import { Flame } from "lucide-react";
import ProductCard from "@/components/marketplace/ProductCard";

const BuyerBestSellersSection = ({ products }) => {
  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Best sellers</h2>
            <p className="text-sm text-muted-foreground">Most viewed products this week.</p>
          </div>
          <Badge variant="outline" className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-primary" />
            Trending now
          </Badge>
        </div>
        {products.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, index) => (
              <ProductCard key={product.product_id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No trending products yet.</p>
        )}
      </div>
    </section>
  );
};

export default BuyerBestSellersSection;
