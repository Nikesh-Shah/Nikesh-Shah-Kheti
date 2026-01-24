import { Star, MapPin, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const SocialProofSection = () => {
  const testimonials = [
    {
      name: "Ram Bahadur Thapa",
      location: "Chitwan",
      role: "Rice Farmer",
      quote: "Kheti's AI recommended I switch to SRI method. My yield increased by 35% in just one season!",
      rating: 5,
    },
    {
      name: "Sita Kumari Gurung",
      location: "Pokhara",
      role: "Vegetable Farmer",
      quote: "I now sell directly to restaurants in Kathmandu. No more middlemen—my income doubled.",
      rating: 5,
    },
    {
      name: "Bikash Sharma",
      location: "Jhapa",
      role: "Tea Farmer",
      quote: "The soil sensors alerted me to pH issues early. Saved my entire crop from failure.",
      rating: 5,
    },
  ];

  const stats = [
    { value: "5,000+", label: "Active Farmers" },
    { value: "25+", label: "Districts Covered" },
    { value: "₹2Cr+", label: "Farmer Earnings" },
    { value: "40%", label: "Avg. Yield Increase" },
  ];

  const regions = ["Chitwan", "Jhapa", "Morang", "Rupandehi", "Kaski", "Sunsari"];

  return (
    <section className="py-20 lg:py-28 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Trusted by Farmers Across Nepal
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Join thousands of farmers already transforming their livelihoods
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className="text-center p-6 rounded-2xl bg-card border border-border animate-fade-in"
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

        {/* Testimonials */}
        <div className="grid md:grid-cols-3 gap-6 mb-16">
          {testimonials.map((testimonial, index) => (
            <Card
              key={testimonial.name}
              className="animate-fade-in"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-6">
                <Quote className="h-8 w-8 text-primary/30 mb-4" />
                <p className="text-foreground mb-4 italic">"{testimonial.quote}"</p>
                <div className="flex items-center gap-1 mb-3">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-primary font-semibold">
                      {testimonial.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {testimonial.location} • {testimonial.role}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Regions */}
        <div className="text-center">
          <p className="text-sm text-muted-foreground mb-4">Active in regions:</p>
          <div className="flex flex-wrap justify-center gap-3">
            {regions.map((region) => (
              <span
                key={region}
                className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium"
              >
                📍 {region}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default SocialProofSection;
