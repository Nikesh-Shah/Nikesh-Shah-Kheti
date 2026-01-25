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
      
      {/* Floating Icons */}
      <div className="absolute top-20 right-20 opacity-20 animate-float hidden lg:block">
        <Wheat className="h-16 w-16 text-amber-600" />
      </div>
      <div className="absolute bottom-20 left-20 opacity-20 animate-float delay-200 hidden lg:block">
        <Leaf className="h-14 w-14 text-primary-foreground" />
      </div>
      <div className="absolute top-32 left-1/4 opacity-15 animate-float delay-400 hidden lg:block">
        <Apple className="h-12 w-12 text-red-600" />
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-3xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-background/10 backdrop-blur-sm rounded-full text-primary-foreground/90 text-sm font-medium mb-6">
            <Sparkles className="h-4 w-4" />
            Direct from Farm to Your Table
          </div>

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

          {/* Stats */}
          <div className="flex flex-wrap items-center justify-center gap-8 mt-10 text-primary-foreground/90">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              <span className="font-semibold">2,500+ Farmers</span>
            </div>
            <div className="w-1 h-5 bg-primary-foreground/30 rounded hidden sm:block" />
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              <span className="font-semibold">10,000+ Products</span>
            </div>
            <div className="w-1 h-5 bg-primary-foreground/30 rounded hidden sm:block" />
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              <span className="font-semibold">100% Fresh</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default MarketplaceHero;