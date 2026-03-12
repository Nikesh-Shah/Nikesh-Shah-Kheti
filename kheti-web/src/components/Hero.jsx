import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Leaf } from "lucide-react";
import heroImage from "/hero-farm.jpg";

const Hero = () => {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="Lush green terraced rice fields in Nepal"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/80 via-primary/45 to-primary/30" />
      </div>

      <div className="container relative mx-auto px-4 py-24 lg:py-32">
        <div className="max-w-2xl">
          {/* <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/10 border border-primary-foreground/20 text-primary-foreground text-sm font-medium mb-6 animate-fade-in">
            <Leaf className="h-4 w-4" />
            Smart Farming for Nepal
          </div> */}

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-primary-foreground leading-tight mb-6 animate-fade-in">
            Grow Smarter,
            <br />
            <span className="text-accent">Sell Better</span>
          </h1>

          <p className="text-lg md:text-xl text-primary-foreground/90 mb-8 leading-relaxed animate-fade-in delay-100">
            Kheti empowers Nepali farmers with IoT monitoring, AI crop
            recommendations, and a digital marketplace to maximize yields and
            connect directly with buyers.
          </p>

  <div className="flex flex-col sm:flex-row gap-4 animate-fade-in delay-200">
            <Link to="/register">
              <Button variant="hero" size="xl" className="w-full sm:w-auto">
                Start Free Today
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
            <Link to="/marketplace">
              <Button variant="outline" size="xl" className="w-full sm:w-auto border-2 border-white/80 text-white bg-transparent hover:bg-white/10 hover:border-white rounded-full font-semibold">
                Explore Marketplace
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
