import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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
  Zap
} from "lucide-react";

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

  const stats = [
    { value: "5,000+", label: "Active Farmers" },
    { value: "15,000+", label: "Products Listed" },
    { value: "₹2Cr+", label: "Transactions" },
    { value: "98%", label: "Satisfaction" },
  ];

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
      {/* Stats Section */}
      <section className="py-12 bg-secondary/50 border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={stat.label} 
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
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-4">
              <Zap className="h-4 w-4" />
              Platform Features
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Everything You Need to Succeed
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              From real-time monitoring to AI-powered insights, Kheti provides all the tools 
              modern farmers need to thrive.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card 
                  key={feature.title} 
                  variant="interactive"
                  className="animate-fade-in group"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader>
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <CardDescription className="text-muted-foreground">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 lg:py-28 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Got questions? We've got answers.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="bg-card border border-border rounded-xl px-6 data-[state=open]:border-primary/50 transition-colors"
                >
                  <AccordionTrigger className="text-left text-foreground hover:text-primary hover:no-underline py-5">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground pb-5">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Ready to Transform Your Farming?
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Join thousands of farmers already using Kheti to grow smarter and sell better.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register">
              <Button size="xl" className="bg-primary-foreground text-primary hover:bg-primary-foreground/90">
                Create Free Account
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
          <div className="flex items-center justify-center gap-6 mt-8 text-primary-foreground/70 text-sm">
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
    </>
  );
};

export default Body;
