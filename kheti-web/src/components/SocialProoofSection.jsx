import { useMemo } from "react";
import { Star, MapPin, Quote } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useGetTopRatingsQuery } from "@/store/api/reviewApi";

const SocialProofSection = () => {
  const { data: topReviews, isLoading, isError } = useGetTopRatingsQuery();

  const testimonials = useMemo(() => {
    if (!topReviews || topReviews.length === 0) {
      return [];
    }

    return topReviews.map((review) => {
      const buyer = review.user?.buyer;
      const farmer = review.user?.farmer;
      const firstName = buyer?.first_name || farmer?.first_name || "";
      const lastName = buyer?.last_name || farmer?.last_name || "";
      const fullName = `${firstName} ${lastName}`.trim();
      const role =
        farmer
          ? "Farmer"
          : buyer
          ? "Buyer"
          : review.user?.role
          ? `${review.user.role.charAt(0)}${review.user.role
              .slice(1)
              .toLowerCase()}`
          : "Customer";

      return {
        name: fullName || review.user?.email || "Anonymous",
        location: farmer?.district || buyer?.city || buyer?.address || "Nepal",
        role,
        quote: review.comment || "",
        rating: Number(review.rating) || 0,
        photoUrl: farmer?.profile_image || buyer?.profile_image || "",
      };
    });
  }, [topReviews]);

  return (
    <section className="py-12 lg:py-16 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Trusted by Farmers Across Nepal
          </h2>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            Join thousands of farmers already transforming their livelihoods
          </p>
        </div>

        {isLoading && (
          <div className="text-center text-muted-foreground">Loading reviews...</div>
        )}

        {isError && (
          <div className="text-center text-muted-foreground">
            Unable to load reviews right now.
          </div>
        )}

        {!isLoading && !isError && testimonials.length === 0 && (
          <div className="text-center text-muted-foreground">
            No reviews yet.
          </div>
        )}

        {!isLoading && !isError && testimonials.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {testimonials.map((testimonial, index) => (
              <Card
                key={`${testimonial.name}-${index}`}
                className="animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardContent className="p-4">
                  <div className="flex flex-col items-center text-center">
                    {testimonial.photoUrl ? (
                      <img
                        src={testimonial.photoUrl}
                        alt={testimonial.name}
                        className="w-16 h-16 rounded-full object-cover mb-3"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-3">
                        <span className="text-primary font-semibold">
                          {testimonial.name.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div className="font-semibold text-foreground">
                      {testimonial.name}
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {testimonial.location} • {testimonial.role}
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-1 mt-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-accent text-accent" />
                    ))}
                  </div>
                  <div className="mt-3 text-center">
                    <Quote className="h-6 w-6 text-primary/30 mx-auto mb-2" />
                    <p className="text-sm text-foreground italic">
                      {testimonial.quote ? `"${testimonial.quote}"` : ""}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default SocialProofSection;
