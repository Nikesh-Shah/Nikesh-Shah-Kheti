import { Brain, Droplets, Cloud, History, Sparkles } from "lucide-react";

const AIExplanationSection = () => {
  const factors = [
    { icon: Droplets, label: "Soil Data", description: "NPK levels, pH, moisture" },
    { icon: Cloud, label: "Weather Patterns", description: "Temperature, rainfall, humidity" },
    { icon: History, label: "Historical Data", description: "Past yields, seasonal trends" },
  ];

  const recommendations = [
    { crop: "Rice (Paddy)", confidence: 92 },
    { crop: "Maize", confidence: 78 },
    { crop: "Wheat", confidence: 65 },
  ];

  return (
    <section className="relative overflow-hidden border-y border-primary/15 bg-[#ececec] py-12 sm:py-16 lg:py-20">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_16%,rgba(31,111,67,0.1),transparent_42%),radial-gradient(circle_at_82%_78%,rgba(227,170,42,0.12),transparent_40%)]" />

      <div className="container relative mx-auto px-4">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="order-2 animate-fade-in lg:order-2 lg:col-span-5 lg:justify-self-end" style={{ animationDelay: "90ms" }}>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-primary/80">
              AI Crop Intelligence
            </p>

            <h2 className="text-balance text-[2.1rem] font-semibold leading-[1.08] text-[#1f6f43] sm:text-5xl lg:text-[4rem]">
              <span className='font-["Playfair_Display",Georgia,serif] text-[0.86em] font-normal tracking-tight'>
                Understand the
              </span>
              <span className="mt-2 block font-bold tracking-[-0.02em]">
                "Best Fit"<br />
                for Your Farm
              </span>
            </h2>

            <p
              className="mt-8 max-w-xl text-base leading-8 text-[#6a6d73] sm:text-[1.12rem]"
              style={{ animation: "fadeIn 0.7s ease-out 220ms both" }}
            >
              Our recommendation engine combines live farm data, weather context, and seasonal history
              to surface crops that are most likely to perform well in your current conditions.
            </p>

            <div
              className="mt-8 rounded-2xl border border-emerald-700/20 bg-white/80 p-5 backdrop-blur-sm"
              style={{ animation: "fadeIn 0.7s ease-out 300ms both" }}
            >
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Sparkles className="h-5 w-5" />
                </div>
                <p className="text-sm font-semibold uppercase tracking-[0.14em] text-emerald-800">
                  Signals Used by AI
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {factors.map((factor) => {
                  const Icon = factor.icon;
                  return (
                    <div key={factor.label} className="rounded-xl border border-border/60 bg-white p-3">
                      <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="text-xs font-semibold text-foreground">{factor.label}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">{factor.description}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="order-1 animate-fade-in lg:order-1 lg:col-span-7" style={{ animationDelay: "180ms" }}>
            <div className="relative mx-auto flex max-w-3xl items-center justify-center">
              <div className="pointer-events-none absolute h-[380px] w-[380px] rounded-full bg-[radial-gradient(circle,rgba(31,111,67,0.2)_0%,rgba(227,170,42,0.18)_48%,transparent_72%)] blur-2xl animate-[float_10s_ease-in-out_infinite] sm:h-[480px] sm:w-[480px]" />
              <div className="pointer-events-none absolute h-[280px] w-[280px] rounded-full border border-white/35 bg-white/25 blur-xl sm:h-[340px] sm:w-[340px]" />

              <img
                src="/aisection.png"
                alt="AI crop forecast assistant"
                className="relative z-10 w-full max-w-[560px] select-none object-contain transition-transform duration-700 ease-out motion-safe:animate-[float_8s_ease-in-out_infinite] hover:-translate-y-2 hover:scale-[1.03]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIExplanationSection;
