import { Link } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useGetActiveBannersQuery } from "@/store/api/bannerApi";
import { ChevronLeft, ChevronRight } from "lucide-react";

const AUTOPLAY_MS = 6000;

const BuyerHero = ({ categories }) => {
  const { data: banners = [] } = useGetActiveBannersQuery();
  const [currentIndex, setCurrentIndex] = useState(0);

  const activeBanners = useMemo(() => {
    return Array.isArray(banners) ? banners : [];
  }, [banners]);

  useEffect(() => {
    if (activeBanners.length <= 1) return undefined;
    const intervalId = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(intervalId);
  }, [activeBanners.length]);

  const handlePrev = () => {
    if (activeBanners.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  };

  const handleNext = () => {
    if (activeBanners.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  };

  const banner = activeBanners[currentIndex];
  const bannerStyle = banner?.image_url
    ? {
        backgroundImage: `linear-gradient(90deg, rgba(15, 23, 42, 0.65), rgba(15, 23, 42, 0.1)), url(${banner.image_url})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : {
        background: banner?.background_color || "#e7f5ec",
      };

  const textColor = banner?.text_color || "#0f172a";
  const buttonStyle = {
    backgroundColor: banner?.cta_bg_color || "#1f7a3e",
    color: banner?.cta_text_color || "#ffffff",
  };

  const ctaText = banner?.cta_text || "Explore more";
  const ctaLink = banner?.cta_link || "/marketplace";

  const trimmedCategories = Array.isArray(categories) ? categories.slice(0, 6) : [];

  return (
    <section className="border-b border-border bg-background">
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-6 lg:grid-cols-[0.24fr_0.76fr]">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm max-w-[260px]">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-semibold text-foreground">Categories</p>
              <Link to="/marketplace" className="text-xs text-primary hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-3">
              {trimmedCategories.length > 0 ? (
                trimmedCategories.map((category) => (
                  <Link
                    key={category.id}
                    to="/marketplace"
                    className="flex items-center justify-between text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-secondary/60 flex items-center justify-center overflow-hidden">
                        {category.image_url ? (
                          <img
                            src={category.image_url}
                            alt={category.label}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-semibold text-primary">
                            {String(category.label || "C").slice(0, 1)}
                          </span>
                        )}
                      </div>
                      <span>{category.label}</span>
                    </div>
                    <span className="text-xs">›</span>
                  </Link>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No categories available.</p>
              )}
            </div>
            <div className="mt-4">
              <Button asChild variant="outline" className="w-full">
                <Link to="/marketplace">Browse marketplace</Link>
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            <div
              className="relative overflow-hidden rounded-2xl border border-border shadow-sm min-h-[220px]"
              style={bannerStyle}
            >
              <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-12 max-w-2xl">
                <p className="text-xs uppercase tracking-[0.3em] text-white/80">Featured</p>
                <h1 className="mt-3 text-3xl sm:text-4xl font-semibold" style={{ color: textColor }}>
                  {banner?.title || "Seasonal picks from trusted farmers"}
                </h1>
                {banner?.subtitle && (
                  <p className="mt-3 text-base sm:text-lg" style={{ color: textColor }}>
                    {banner.subtitle}
                  </p>
                )}
                <Button asChild className="mt-6" style={buttonStyle}>
                  <Link to={ctaLink}>{ctaText}</Link>
                </Button>
              </div>

              {activeBanners.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="absolute left-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/80 text-foreground shadow hover:bg-white"
                    aria-label="Previous banner"
                  >
                    <ChevronLeft className="h-5 w-5 mx-auto" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="absolute right-4 top-1/2 -translate-y-1/2 h-10 w-10 rounded-full bg-white/80 text-foreground shadow hover:bg-white"
                    aria-label="Next banner"
                  >
                    <ChevronRight className="h-5 w-5 mx-auto" />
                  </button>
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                    {activeBanners.map((item, index) => (
                      <button
                        key={item.banner_id}
                        type="button"
                        onClick={() => setCurrentIndex(index)}
                        className={`h-2.5 w-2.5 rounded-full transition-colors ${
                          index === currentIndex ? "bg-white" : "bg-white/50"
                        }`}
                        aria-label={`Go to banner ${index + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

          </div>
        </div>
      </div>
    </section>
  );
};

export default BuyerHero;
