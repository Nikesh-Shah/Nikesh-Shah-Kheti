import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, Timer } from "lucide-react";

const AUTOPLAY_MS = 3500;
const CARD_GAP = 16;
const AUTOPAUSE_MS = 1500;

const BuyerFlashDealsSection = ({ products }) => {
  const deals = useMemo(() => {
    return products.slice(0, 8);
  }, [products]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [maxIndex, setMaxIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(220);
  const containerRef = useRef(null);
  const pauseRef = useRef(false);
  const pauseTimerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const updateMaxIndex = () => {
      const width = container.clientWidth || 0;
      const visibleCount = Math.max(1, Math.floor((width + CARD_GAP) / (220 + CARD_GAP)));
      const nextCardWidth = Math.max(180, Math.floor((width - CARD_GAP * (visibleCount - 1)) / visibleCount));
      const nextMaxIndex = Math.max(0, deals.length - visibleCount);
      setCardWidth(nextCardWidth);
      setMaxIndex(nextMaxIndex);
      setActiveIndex((prev) => Math.min(prev, nextMaxIndex));
    };

    updateMaxIndex();
    const observer = new ResizeObserver(updateMaxIndex);
    observer.observe(container);

    return () => observer.disconnect();
  }, [deals.length]);

  useEffect(() => {
    if (maxIndex <= 0) return undefined;
    const intervalId = setInterval(() => {
      if (pauseRef.current) return;
      setActiveIndex((prev) => {
        if (prev >= maxIndex) {
          setDirection(-1);
          return Math.max(prev - 1, 0);
        }
        if (prev <= 0) {
          setDirection(1);
          return Math.min(prev + 1, maxIndex);
        }
        return prev + direction;
      });
    }, AUTOPLAY_MS);
    return () => clearInterval(intervalId);
  }, [maxIndex, direction]);

  const slideStep = cardWidth + CARD_GAP;

  const pauseAutoplay = () => {
    pauseRef.current = true;
    if (pauseTimerRef.current) {
      clearTimeout(pauseTimerRef.current);
    }
    pauseTimerRef.current = setTimeout(() => {
      pauseRef.current = false;
    }, AUTOPAUSE_MS);
  };

  const handleNext = () => {
    if (maxIndex <= 0) return;
    pauseAutoplay();
    setActiveIndex((prev) => Math.min(prev + 1, maxIndex));
  };

  const handlePrev = () => {
    if (maxIndex <= 0) return;
    pauseAutoplay();
    setActiveIndex((prev) => Math.max(prev - 1, 0));
  };

  return (
    <section className="py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Flash Deals</p>
              <h2 className="text-2xl font-bold text-foreground">Limited-time offers</h2>
              <p className="text-sm text-muted-foreground">Swipe to explore the best deals today.</p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="flex items-center gap-2">
                <Timer className="h-4 w-4 text-primary" />
                Ends soon
              </Badge>
              <Button variant="outline" asChild>
                <Link to="/marketplace">View all deals</Link>
              </Button>
            </div>
          </div>

          <div className="relative overflow-hidden" ref={containerRef}>
            {maxIndex > 0 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-full border border-border bg-background/90 text-foreground shadow hover:bg-background"
                  aria-label="Previous product"
                >
                  <ChevronLeft className="h-4 w-4 mx-auto" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-10 h-9 w-9 rounded-full border border-border bg-background/90 text-foreground shadow hover:bg-background"
                  aria-label="Next product"
                >
                  <ChevronRight className="h-4 w-4 mx-auto" />
                </button>
              </>
            )}
            <div
              className="flex gap-4 pb-4 transition-transform duration-700 ease-in-out"
              style={{ transform: `translateX(-${activeIndex * slideStep}px)` }}
            >
              {deals.map((product, index) => (
                <Link
                  key={product.product_id}
                  to={`/product/${product.product_id}`}
                  className="shrink-0"
                  style={{ width: `${cardWidth}px` }}
                >
                  <Card className="h-full">
                    <CardContent className="p-3 space-y-3">
                      <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-secondary/40">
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
                        <span className="absolute left-2 top-2 rounded-full bg-primary text-primary-foreground text-[10px] px-2 py-0.5">
                          Hot
                        </span>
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
      </div>
    </section>
  );
};

export default BuyerFlashDealsSection;
