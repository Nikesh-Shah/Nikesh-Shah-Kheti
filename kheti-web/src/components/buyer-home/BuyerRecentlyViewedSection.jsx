import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const BuyerRecentlyViewedSection = ({ products }) => {
  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-foreground">Recently viewed</h2>
          <Button variant="ghost" asChild>
            <Link to="/marketplace">Keep browsing</Link>
          </Button>
        </div>
        <Separator className="mb-6" />
        {products.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <Link
                key={product.product_id}
                to={`/product/${product.product_id}`}
                className="group"
              >
                <Card className="h-full transition-transform group-hover:-translate-y-1">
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
                      <p className="text-sm text-muted-foreground">Rs. {product.price} / {product.unit}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Browse products to see them here.</p>
        )}
      </div>
    </section>
  );
};

export default BuyerRecentlyViewedSection;
