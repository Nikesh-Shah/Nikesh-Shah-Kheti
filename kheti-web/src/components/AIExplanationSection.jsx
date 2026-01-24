import { Brain, Droplets, Cloud, History, Sparkles } from "lucide-react";

const AIExplanationSection = () => {
  const factors = [
    { icon: Droplets, label: "Soil Data", description: "NPK levels, pH, moisture" },
    { icon: Cloud, label: "Weather Patterns", description: "Temperature, rainfall, humidity" },
    { icon: History, label: "Historical Data", description: "Past yields, seasonal trends" },
  ];

  return (
    <section className="py-20 lg:py-28">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Explanation */}
          <div className="animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Sparkles className="h-4 w-4" />
              Powered by AI
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-6">
              Smart Recommendations,{" "}
              <span className="text-primary">Simple Language</span>
            </h2>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              Our AI analyzes your soil, local weather, and past farming data to recommend 
              the best crops for your specific land. No complex reports—just clear, 
              actionable advice in your language.
            </p>
            <ul className="space-y-3 mb-8">
              {[
                "Get top 3 crop recommendations with confidence scores",
                "Understand why each crop is suggested",
                "See expected yield and market demand",
                "Receive alerts for optimal planting times",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-foreground">
                  <span className="w-5 h-5 rounded-full bg-success/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-success" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right: Visual */}
          <div className="relative animate-fade-in delay-200">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10 rounded-3xl blur-2xl" />
            <div className="relative bg-card border border-border rounded-3xl p-8">
              {/* AI Brain Center */}
              <div className="flex justify-center mb-8">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
                    <Brain className="h-12 w-12 text-primary" />
                  </div>
                  <div className="absolute inset-0 rounded-full border-2 border-primary/30 animate-ping" />
                </div>
              </div>

              {/* Input Factors */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                {factors.map((factor) => {
                  const Icon = factor.icon;
                  return (
                    <div key={factor.label} className="text-center">
                      <div className="w-12 h-12 rounded-xl bg-secondary mx-auto mb-2 flex items-center justify-center">
                        <Icon className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <p className="text-sm font-medium text-foreground">{factor.label}</p>
                      <p className="text-xs text-muted-foreground">{factor.description}</p>
                    </div>
                  );
                })}
              </div>

              {/* Output Example */}
              <div className="bg-success/10 border border-success/30 rounded-xl p-4">
                <p className="text-sm font-medium text-success mb-2">AI Recommendation:</p>
                <div className="space-y-2">
                  {[
                    { crop: "Rice (Paddy)", confidence: 92 },
                    { crop: "Maize", confidence: 78 },
                    { crop: "Wheat", confidence: 65 },
                  ].map((rec) => (
                    <div key={rec.crop} className="flex items-center justify-between">
                      <span className="text-foreground text-sm">{rec.crop}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                          <div
                            className="h-full bg-success rounded-full"
                            style={{ width: `${rec.confidence}%` }}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground w-8">{rec.confidence}%</span>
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
