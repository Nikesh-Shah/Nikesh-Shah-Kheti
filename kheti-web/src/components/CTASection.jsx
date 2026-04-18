import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const CTASection = ({
  variant = "primary",
  title = "Ready to Transform Your Farming?",
  description = "Join thousands of farmers already using Kheti to grow smarter and sell better.",
}) => {
  const isPrimary = variant === "primary";

  return (
    <section
      className={`py-20 border-y border-border ${
        isPrimary ? "bg-gray-50 dark:bg-gray-900" : "bg-gradient-to-r from-primary/10 to-accent/10"
      }`}
    >
      <div className="container mx-auto px-4 text-center">
        <h2
          className={`text-3xl md:text-4xl font-bold mb-4 ${
            isPrimary ? "text-foreground" : "text-foreground"
          }`}
        >
          {title}
        </h2>
        <p
          className={`text-lg mb-8 max-w-xl mx-auto ${
            isPrimary ? "text-muted-foreground" : "text-muted-foreground"
          }`}
        >
          {description}
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register" className="cursor-pointer">
            <Button
              size="xl"
              className={`cursor-pointer ${
                isPrimary
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : ""
              }`}
            >
              Create Free Account
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
          <Link to="/marketplace" className="cursor-pointer">
            <Button
              variant="outline"
              size="xl"
              className={`cursor-pointer ${
                isPrimary
                  ? "border-2 border-primary text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary"
                  : "border-primary text-primary hover:bg-primary hover:text-primary-foreground"
              }`}
            >
              Explore Marketplace
            </Button>
          </Link>
        </div>
        <div
          className={`flex items-center justify-center gap-6 mt-8 text-sm ${
            isPrimary ? "text-muted-foreground" : "text-muted-foreground"
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            Free to start
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            No credit card required
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
