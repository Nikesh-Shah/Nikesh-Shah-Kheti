import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const BuyerRecommendationsSection = ({ products }) => {
  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-foreground">Recommendations for you</h2>
          <Badge variant="secondary">Powered by smart picks</Badge>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2">
          {products.map((product) => (
            <Link
              key={product.product_id}
              to={`/product/${product.product_id}`}
              className="min-w-[220px] max-w-[220px]"
            >
              <Card className="h-full">
                <CardContent className="p-4 space-y-3">
                  <div className="aspect-square rounded-lg overflow-hidden bg-secondary/40">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm">
                        No image
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="font-semibold text-foreground line-clamp-1">{product.name}</p>
                    <p className="text-xs text-muted-foreground">Rs. {product.price} / {product.unit}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BuyerRecommendationsSection;
