import { Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight } from "lucide-react";

const CARD_GAP = 16;

const BuyerRecommendationsSection = ({ products }) => {
  const containerRef = useRef(null);
  const [cardWidth, setCardWidth] = useState(220);
  const [maxIndex, setMaxIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const updateSizing = () => {
      const width = container.clientWidth || 0;
      const visibleCount = Math.max(1, Math.floor((width + CARD_GAP) / (220 + CARD_GAP)));
      const nextCardWidth = Math.max(180, Math.floor((width - CARD_GAP * (visibleCount - 1)) / visibleCount));
      const nextMaxIndex = Math.max(0, products.length - visibleCount);
      setCardWidth(nextCardWidth);
      setMaxIndex(nextMaxIndex);
      setActiveIndex((prev) => Math.min(prev, nextMaxIndex));
    };

    updateSizing();
    const observer = new ResizeObserver(updateSizing);
    observer.observe(container);

    return () => observer.disconnect();
  }, [products.length]);

  const slideStep = cardWidth + CARD_GAP;

  const handlePrev = () => {
    if (maxIndex <= 0) return;
    setActiveIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNext = () => {
    if (maxIndex <= 0) return;
    setActiveIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  return (
    <section className="py-10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-foreground">Recommendations for you</h2>
          <Badge variant="secondary">Powered by smart picks</Badge>
        </div>
        <div className="relative overflow-hidden" ref={containerRef}>
          {maxIndex > 0 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-full border border-border bg-background/90 text-foreground shadow hover:bg-background"
                aria-label="Previous recommendations"
              >
                <ChevronLeft className="h-4 w-4 mx-auto" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-full border border-border bg-background/90 text-foreground shadow hover:bg-background"
                aria-label="Next recommendations"
              >
                <ChevronRight className="h-4 w-4 mx-auto" />
              </button>
            </>
          )}
          <div
            className="flex gap-4 pb-2 transition-transform duration-500 ease-in-out"
            style={{ transform: `translateX(-${activeIndex * slideStep}px)` }}
          >
            {products.map((product) => (
              <Link
                key={product.product_id}
                to={`/product/${product.product_id}`}
                className="shrink-0"
                style={{ width: `${cardWidth}px` }}
              >
                <Card className="h-full">
                  <CardContent className="p-4 space-y-3">
                    <div className="aspect-square rounded-lg overflow-hidden bg-secondary/40">
                      {product.image_url ? (
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm">
                          No image
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground line-clamp-1">{product.name}</p>
                      <p className="text-xs text-muted-foreground">Rs. {product.price} / {product.unit}</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default BuyerRecommendationsSection;
