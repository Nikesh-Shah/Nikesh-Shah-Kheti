import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const BuyerDealsBanner = () => {
  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="bg-secondary/30 border border-border rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <Badge className="bg-primary text-primary-foreground">Limited time</Badge>
            <h3 className="text-2xl font-bold text-foreground mt-3">Seasonal deals on fresh harvests</h3>
            <p className="text-muted-foreground mt-2 max-w-xl">
              Save more on the freshest crops, seeds, and inputs. Discover discounts curated for your region.
            </p>
          </div>
          <Button className="bg-primary text-primary-foreground" asChild>
            <Link to="/marketplace">Shop deals</Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default BuyerDealsBanner;
