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
    <section className="relative overflow-hidden border-y border-primary/15 bg-[#ececec] py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(31,111,67,0.1),transparent_45%),radial-gradient(circle_at_80%_20%,rgba(227,170,42,0.12),transparent_42%)]" />

      <div className="container relative mx-auto px-4">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="animate-fade-in lg:col-span-5" style={{ animationDelay: "90ms" }}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-primary/80">
              Proven Results
            </p>

            <h2 className="text-balance text-[2.1rem] font-semibold leading-[1.08] text-[#1f6f43] sm:text-5xl lg:text-[4rem]">
              <span className='font-["Playfair_Display",Georgia,serif] text-[0.86em] font-normal tracking-tight'>
                Why Farmers
              </span>
              <span className="mt-2 block font-bold tracking-[-0.02em]">
                Choose<br />
                Kheti
              </span>
            </h2>

            <p
              className="mt-8 max-w-xl text-base leading-8 text-[#6a6d73] sm:text-[1.12rem]"
              style={{ animation: "fadeIn 0.7s ease-out 220ms both" }}
            >
              Real outcomes that matter to your farm and your family. From higher productivity to better market access, Kheti delivers tangible benefits across all aspects of your agricultural operation.
            </p>
          </div>

          <div className="animate-fade-in lg:col-span-7" style={{ animationDelay: "180ms" }}>
            <div className="grid gap-4 sm:grid-cols-2">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;
                return (
                  <div
                    key={benefit.title}
                    className="group rounded-2xl border border-border/50 bg-white/90 p-5 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/50 hover:-translate-y-1 hover:shadow-md animate-fade-in"
                    style={{ animationDelay: `${index * 110}ms` }}
                  >
                    <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mb-2 text-base font-semibold text-foreground">
                      {benefit.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BenefitsSection;
