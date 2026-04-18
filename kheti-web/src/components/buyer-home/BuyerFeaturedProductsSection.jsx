import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/marketplace/ProductCard";

const BuyerFeaturedProductsSection = ({ isLoading, products }) => {
  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Featured products</h2>
            <p className="text-sm text-muted-foreground">Top rated picks curated for you.</p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/marketplace">View all</Link>
          </Button>
        </div>
        {isLoading ? (
          <p className="text-muted-foreground">Loading products...</p>
        ) : products.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, index) => (
              <ProductCard key={product.product_id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">No products available yet.</p>
        )}
      </div>
    </section>
  );
};

export default BuyerFeaturedProductsSection;
