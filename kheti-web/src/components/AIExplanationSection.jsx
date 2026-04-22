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
            <div className="group relative w-full overflow-hidden rounded-sm border border-black/10 bg-white shadow-[0_24px_60px_rgba(20,28,44,0.2)]">
              <img
                src="/ropai.jpg"
                alt="Ropai crop"
                className="h-[320px] w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03] sm:h-[420px] lg:h-[520px]"
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />

              <div className="absolute left-5 top-5 rounded-full border border-white/30 bg-black/30 px-4 py-1 text-[11px] font-medium uppercase tracking-[0.22em] text-white backdrop-blur-sm">
                AI Forecast
              </div>

              <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/20 bg-white/90 p-4 shadow-lg backdrop-blur-md sm:p-5">
                <div className="mb-3 flex items-center gap-2 text-emerald-800">
                  <Brain className="h-4 w-4" />
                  <p className="text-sm font-semibold">AI Recommendation Confidence</p>
                </div>

                <div className="space-y-3">
                  {recommendations.map((rec) => (
                    <div key={rec.crop} className="flex items-center justify-between gap-3">
                      <span className="text-sm text-foreground">{rec.crop}</span>
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-emerald-100">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-600 transition-all duration-700"
                            style={{ width: `${rec.confidence}%` }}
                          />
                        </div>
                        <span className="w-8 text-xs text-muted-foreground">{rec.confidence}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIExplanationSection;
