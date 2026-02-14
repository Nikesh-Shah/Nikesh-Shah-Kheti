import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Filter, Sparkles, TrendingUp, Users, Wheat, Leaf, Apple } from "lucide-react";

const MarketplaceHero = ({ searchQuery, onSearchChange }) => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/95 to-accent py-16 md:py-20">
      {/* Decorative Elements */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-72 h-72 bg-accent rounded-full blur-3xl animate-pulse-gentle" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-background rounded-full blur-3xl animate-pulse-gentle delay-300" />
      </div>


      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
 

          {/* Title */}
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground mb-6 leading-tight">
            Fresh Produce from{" "}
            <span className="relative">
              Nepal's Farms
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 200 12" fill="none">
                <path d="M2 8C50 2 150 2 198 8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-accent"/>
              </svg>
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Buy directly from local farmers. Fresh produce, fair prices, no middlemen. 
            Supporting sustainable farming across Nepal.
          </p>

          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="Search for rice, vegetables, fruits..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="pl-12 h-14 bg-background border-0 shadow-kheti-lg text-base rounded-xl"
              />
            </div>
            <Button 
              size="lg" 
              variant="secondary" 
              className="h-14 px-6 rounded-xl shadow-kheti-md"
            >
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </Button>
          </div>


        </div>
      </div>
    </section>
  );
};

export default MarketplaceHero;