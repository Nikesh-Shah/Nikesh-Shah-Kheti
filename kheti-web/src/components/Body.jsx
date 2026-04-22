import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { 
  Sprout, 
  Activity, 
  ShoppingCart, 
  Brain, 
  BarChart3, 
  Users,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { useGetPublicStatsQuery } from "@/store/api/statsApi";

const Body = () => {
  const features = [
    {
      icon: Sprout,
      title: "Smart Farm Management",
      description: "Manage your farm details, monitor crops, and track growth cycles all in one place.",
    },
    {
      icon: Activity,
      title: "IoT Sensor Integration",
      description: "Real-time monitoring of soil moisture, pH, temperature, and humidity with smart alerts.",
    },
    {
      icon: ShoppingCart,
      title: "Digital Marketplace",
      description: "Sell your produce directly to buyers, eliminating middlemen and increasing profits.",
    },
    {
      icon: Brain,
      title: "AI Crop Recommendations",
      description: "Get AI-powered suggestions for the best crops based on your soil and climate conditions.",
    },
    {
      icon: BarChart3,
      title: "Analytics & Reports",
      description: "Visual insights into farm performance with historical trends and predictions.",
    },
    {
      icon: Users,
      title: "Direct Buyer Connection",
      description: "Chat with buyers, negotiate prices, and build lasting business relationships.",
    },
  ];

  const { data: statsData, isLoading: statsLoading, isError: statsError } =
    useGetPublicStatsQuery();
  const stats = statsData?.stats || [];

  const faqs = [
    {
      question: "Is Kheti free to use?",
      answer:
        "Yes! Basic features including AI crop recommendations, marketplace access, and farm management are completely free. Premium features like advanced analytics and priority support are available in paid plans.",
    },
    {
      question: "Do I need IoT sensors to use Kheti?",
      answer:
        "No, sensors are optional. You can manually enter soil and weather data to get AI recommendations. However, IoT sensors provide real-time automated monitoring for better accuracy.",
    },
    {
      question: "Which regions are supported?",
      answer:
        "Kheti currently operates across Nepal, with strong presence in Chitwan, Jhapa, Morang, Rupandehi, Kaski, and Sunsari. We're expanding to more districts and neighboring countries soon.",
    },
    {
      question: "How do I get paid when I sell produce?",
      answer:
        "Payments are processed directly between you and the buyer. We support bank transfers, mobile wallets (eSewa, Khalti), and cash on delivery. Kheti does not charge commission on sales.",
    },
    {
      question: "How accurate are the AI crop recommendations?",
      answer:
        "Our AI model has been trained on local agricultural data and achieves 85-95% accuracy. Recommendations improve over time as more data from your farm is collected.",
    },
    {
      question: "Can I use Kheti on my phone?",
      answer:
        "Absolutely! Kheti is fully mobile-responsive and works on any smartphone browser. We're also developing native Android and iOS apps for even better experience.",
    },
  ];

  return (
    <>
      <section className="py-12 bg-secondary/50 border-y border-border">
        <div className="container mx-auto px-4">
          {statsLoading && (
            <div className="text-center text-muted-foreground">Loading stats...</div>
          )}

          {statsError && (
            <div className="text-center text-muted-foreground">
              Unable to load stats right now.
            </div>
          )}

          {!statsLoading && !statsError && stats.length === 0 && (
            <div className="text-center text-muted-foreground">
              No stats available.
            </div>
          )}

          {!statsLoading && !statsError && stats.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <div
                  key={stat.key || stat.label}
                  className="text-center animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-muted-foreground font-medium">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-primary/15 bg-[#ececec] py-12 sm:py-16 lg:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_10%_40%,rgba(31,111,67,0.1),transparent_45%),radial-gradient(circle_at_85%_60%,rgba(227,170,42,0.12),transparent_42%)]" />

        <div className="container relative mx-auto px-4">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="animate-fade-in lg:col-span-5" style={{ animationDelay: "90ms" }}>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-primary/80">
                Platform Features
              </p>

              <h2 className="text-balance text-[2.1rem] font-semibold leading-[1.08] text-[#1f6f43] sm:text-5xl lg:text-[4rem]">
                <span className='font-["Playfair_Display",Georgia,serif] text-[0.86em] font-normal tracking-tight'>
                  Everything You
                </span>
                <span className="mt-2 block font-bold tracking-[-0.02em]">
                  Need to<br />
                  Succeed
                </span>
              </h2>

              <p
                className="mt-8 max-w-xl text-base leading-8 text-[#6a6d73] sm:text-[1.12rem]"
                style={{ animation: "fadeIn 0.7s ease-out 220ms both" }}
              >
                From real-time monitoring to AI-powered insights, Kheti provides all the tools modern farmers need to thrive and grow sustainable income.
              </p>
            </div>

            <div className="animate-fade-in lg:col-span-7" style={{ animationDelay: "180ms" }}>
              <div className="grid gap-4 sm:grid-cols-2">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div
                      key={feature.title}
                      className="group rounded-2xl border border-border/50 bg-white/90 p-5 shadow-sm backdrop-blur-sm transition-all duration-300 hover:border-emerald-500/50 hover:-translate-y-1 hover:shadow-md animate-fade-in"
                      style={{ animationDelay: `${index * 110}ms` }}
                    >
                      <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform duration-300 group-hover:scale-110">
                        <Icon className="h-6 w-6" />
                      </div>
                      <h3 className="mb-2 text-base font-semibold text-foreground">
                        {feature.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {feature.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-primary/15 bg-[#ececec] py-12 sm:py-16 lg:py-20">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_60%,rgba(31,111,67,0.1),transparent_45%),radial-gradient(circle_at_80%_20%,rgba(227,170,42,0.12),transparent_42%)]" />

        <div className="container relative mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in" style={{ animationDelay: "90ms" }}>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.24em] text-primary/80">
              Common Questions
            </p>
            <h2 className="text-3xl md:text-4xl font-bold text-[#1f6f43] mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to know to get started with Kheti.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="rounded-2xl border border-border/50 bg-white/90 px-6 backdrop-blur-sm transition-all duration-300 data-[state=open]:border-emerald-500/50 data-[state=open]:shadow-md animate-fade-in"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <AccordionTrigger className="text-left text-foreground hover:text-emerald-700 hover:no-underline py-5 cursor-pointer font-semibold">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5 leading-relaxed">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden py-20 sm:py-24 lg:py-28 bg-gradient-to-r from-emerald-700 via-emerald-700 to-emerald-600">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
        
        <div className="container relative mx-auto px-4 text-center">
          <div className="animate-fade-in" style={{ animationDelay: "90ms" }}>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
              Ready to Transform Your Farming?
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto leading-relaxed">
              Join thousands of farmers already using Kheti to grow smarter and sell better. Start free today, no credit card required.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8 animate-fade-in" style={{ animationDelay: "150ms" }}>
            <Link to="/register" className="cursor-pointer">
              <Button size="xl" className="bg-white text-emerald-700 hover:bg-white/90 cursor-pointer font-semibold">
                Create Free Account
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </Link>
          </div>

          <div className="flex items-center justify-center gap-6 text-white/70 text-sm animate-fade-in" style={{ animationDelay: "200ms" }}>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-white/80" />
              Free to start
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-white/80" />
              No credit card needed
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-white/80" />
              Full feature access
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Body;
