import { TrendingUp, Banknote, BarChart3, Clock, Shield, Leaf } from "lucide-react";

const BenefitsSection = () => {
  const benefits = [
    {
      icon: TrendingUp,
      title: "Higher Yields",
      description: "AI recommendations help you grow the right crops, increasing productivity by up to 40%.",
    },
    {
      icon: Banknote,
      title: "Better Prices",
      description: "Sell directly to buyers and keep more profit—no middlemen taking cuts.",
    },
    {
      icon: BarChart3,
      title: "Data-Driven Decisions",
      description: "Make informed choices based on real-time analytics and historical trends.",
    },
    {
      icon: Clock,
      title: "Save Time",
      description: "Automate monitoring and get instant alerts—focus on what matters most.",
    },
    {
      icon: Shield,
      title: "Reduce Risk",
      description: "Early warnings for pest, disease, and weather help prevent crop losses.",
    },
    {
      icon: Leaf,
      title: "Sustainable Farming",
      description: "Optimize resource usage for eco-friendly practices and long-term soil health.",
    },
  ];

  return (
    <section className="py-20 lg:py-28">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Why Farmers Choose Kheti
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real outcomes that matter to your farm and your family
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;
            return (
              <div
                key={benefit.title}
                className="flex gap-4 p-6 rounded-2xl bg-card border border-border hover:border-primary/50 hover:shadow-lg transition-all duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {benefit.title}
                  </h3>
                  <p className="text-muted-foreground text-sm">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
