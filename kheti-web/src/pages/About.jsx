import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Leaf,
  Users,
  Target,
  Heart,
  MapPin,
  Phone,
  Mail,
  Clock,
  Send,
  Sprout,
  TrendingUp,
  Shield,
  Globe,
} from "lucide-react";
import { useState } from "react";
import Img from "/img.png";
import { useGetPublicStatsQuery } from "@/store/api/statsApi";
import { useToast } from "@/hooks/use-toast";
import { useGetAboutSettingsQuery } from "@/store/api/aboutApi";

const About = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitState, setSubmitState] = useState({ status: "idle", message: "" });
  const { toast } = useToast();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitState({ status: "loading", message: "" });

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Failed to send message");
      }

      setSubmitState({ status: "success", message: "" });
      setFormData({ name: "", email: "", subject: "", message: "" });
      toast({
        title: "Message sent!",
        description: "We'll get back to you within 24 hours.",
      });
    } catch (error) {
      setSubmitState({ status: "error", message: "" });
      toast({
        title: "Message failed",
        description: error.message || "Something went wrong.",
        variant: "destructive",
      });
    }
  };

  const { data: statsData, isLoading: statsLoading, isError: statsError } =
    useGetPublicStatsQuery();
  const { data: aboutSettings } = useGetAboutSettingsQuery();
  const stats = statsData?.stats || [];
  const statIcons = {
    activeFarmers: Users,
    productsListed: Sprout,
    transactions: TrendingUp,
    satisfaction: Heart,
  };

  const fallbackValues = [
    {
      icon: Leaf,
      title: "Sustainability",
      description: "We promote eco-friendly farming practices and sustainable agriculture for a greener future.",
    },
    {
      icon: Users,
      title: "Community",
      description:
        "Building strong connections between farmers and consumers, creating a thriving agricultural community.",
    },
    {
      icon: Target,
      title: "Innovation",
      description: "Leveraging AI and technology to provide smart farming solutions and better market access.",
    },
    {
      icon: Shield,
      title: "Trust",
      description: "Ensuring quality, transparency, and fair pricing in every transaction on our platform.",
    },
  ];

  const fallbackTeam = [
    {
      name: "Nikesh Shah",
      role: "Founder & CEO",
      image: Img,
    },
  ];

  const valueIcons = [Leaf, Users, Target, Shield];
  const aboutValues = (Array.isArray(aboutSettings?.values_json)
    ? aboutSettings.values_json
    : fallbackValues
  ).map((item, index) => ({
    icon: valueIcons[index] || Leaf,
    title: item?.title || fallbackValues[index]?.title || "",
    description: item?.description || fallbackValues[index]?.description || "",
  }));
  const aboutTeam = Array.isArray(aboutSettings?.team_json)
    ? aboutSettings.team_json.map((member) => ({
        name: member?.name || fallbackTeam[0].name,
        role: member?.role || fallbackTeam[0].role,
        image:
          member?.image_url || aboutSettings?.team_image_url || fallbackTeam[0].image,
      }))
    : fallbackTeam.map((member) => ({
        ...member,
        image: aboutSettings?.team_image_url || member.image,
      }));

  const heroTitle = aboutSettings?.hero_title || "Empowering Farmers,";
  const heroHighlight = aboutSettings?.hero_highlight || "Connecting Communities";
  const heroSubtitle =
    aboutSettings?.hero_subtitle ||
    "Kheti is a revolutionary agricultural platform that bridges the gap between farmers and consumers. We leverage cutting-edge AI technology to provide smart farming solutions, fair market access, and sustainable agricultural practices.";

  const missionTitle = aboutSettings?.mission_title || "Our Mission";
  const missionHighlight = aboutSettings?.mission_highlight || "40% Higher Farmer Income";
  const missionParagraphs =
    aboutSettings?.mission_paragraphs?.length > 0
      ? aboutSettings.mission_paragraphs
      : [
          "At Kheti, we believe every farmer deserves access to modern technology and fair markets. Our mission is to transform Nepali agriculture by providing farmers with AI-powered insights, direct market access, and sustainable farming practices.",
          "We are committed to eliminating middlemen, ensuring farmers receive fair prices for their produce, and providing consumers with fresh, quality products directly from the source.",
        ];

  const contactTitle = aboutSettings?.contact_title || "Get In Touch";
  const contactSubtitle =
    aboutSettings?.contact_subtitle ||
    "Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.";
  const contactOffice =
    aboutSettings?.contact_office || "Itahari, Sunsari\nProvince 1, Nepal";
  const contactPhonePrimary =
    aboutSettings?.contact_phone_primary || "+977 025-123456";
  const contactPhoneSecondary =
    aboutSettings?.contact_phone_secondary || "+977 9876543210";
  const contactEmailPrimary =
    aboutSettings?.contact_email_primary || "support@kheti.com";
  const contactEmailSecondary =
    aboutSettings?.contact_email_secondary || "info@kheti.com";

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-primary/10 via-background to-accent/10 overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-10 w-32 h-32 bg-primary rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-40 h-40 bg-accent rounded-full blur-3xl" />
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
                {heroTitle}
                <span className="text-primary"> {heroHighlight}</span>
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {heroSubtitle}
              </p>
            </div>
            <div className="relative flex justify-center lg:justify-end">
              <div className="pointer-events-none absolute -top-6 right-6 h-28 w-28 rounded-full bg-emerald-200/60 blur-2xl" />
              <div className="pointer-events-none absolute bottom-0 left-6 h-36 w-36 rounded-full bg-amber-200/60 blur-2xl" />
              <div className="pointer-events-none absolute inset-6 rounded-[2rem] bg-gradient-to-br from-emerald-50/70 via-white/0 to-amber-50/70" />
              <img
                src={aboutSettings?.hero_image_url || "/new.png"}
                alt="Kheti family using smart farming tools"
                className="relative z-10 w-full max-w-2xl object-contain transition-transform duration-500 hover:-translate-y-1 hover:scale-[1.05]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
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
              {stats.map((stat) => {
                const Icon = statIcons[stat.key] || Globe;
                return (
                  <div key={stat.key || stat.label} className="text-center">
                    <Icon className="h-8 w-8 text-primary mx-auto mb-3" />
                    <div className="text-3xl md:text-4xl font-bold text-primary mb-1">
                      {stat.value}
                    </div>
                    <div className="text-primary text-sm">{stat.label}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">{missionTitle}</h2>
              {missionParagraphs.map((paragraph, index) => (
                <p key={index} className="text-muted-foreground mb-6 leading-relaxed">
                  {paragraph}
                </p>
              ))}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-primary">
                  <TrendingUp className="h-5 w-5" />
                  <span className="font-medium">{missionHighlight}</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <img
                src={aboutSettings?.mission_image_url || "/dhanropai.png"}
                alt="Farmers in field"
                className="w-full max-w-2xl rounded-2xl shadow-xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-lg border">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Leaf className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="font-semibold text-foreground">Since 2020</div>
                    <div className="text-sm text-muted-foreground">Serving Farmers</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Our Core Values</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">These principles guide everything we do at Kheti</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {aboutValues.map((value, index) => (
              <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow bg-card">
                <CardContent className="p-6 text-center">
                  <div className="h-14 w-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <value.icon className="h-7 w-7 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">Meet Our Team</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Passionate individuals working to transform agriculture
            </p>
          </div>

          <div
            className={`grid gap-8 ${
              aboutTeam.length === 1
                ? "place-items-center"
                : "md:grid-cols-2 lg:grid-cols-4"
            }`}
          >
            {aboutTeam.map((member, index) => (
              <div
                key={index}
                className={`text-center group ${
                  aboutTeam.length === 1 ? "max-w-xs" : ""
                }`}
              >
                <div className="relative mb-4 inline-block">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-[24rem] h-[24rem] rounded-2xl object-cover object-top mx-auto border-4 border-primary/20 group-hover:border-primary transition-colors"
                  />
                </div>
                <h3 className="font-semibold text-foreground">{member.name}</h3>
                <p className="text-sm text-muted-foreground">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 bg-muted/30" id="contact">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-4">{contactTitle}</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              {contactSubtitle}
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
            {/* Contact Info */}
            <div className="grid h-full grid-rows-3 gap-6">
              <Card className="border-0 shadow-md bg-card h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                      <MapPin className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Our Office</h3>
                      <p className="text-sm text-muted-foreground">
                        {contactOffice.split("\n").map((line, index) => (
                          <span key={index}>
                            {line}
                            <br />
                          </span>
                        ))}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md bg-card h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                      <Phone className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Phone</h3>
                      <p className="text-sm text-muted-foreground">
                        {contactPhonePrimary}
                        <br />
                        {contactPhoneSecondary}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-md bg-card h-full">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                      <Mail className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">Email</h3>
                      <p className="text-sm text-muted-foreground">
                        {contactEmailPrimary}
                        <br />
                        {contactEmailSecondary}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>


            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2 h-full">
              <Card className="border-0 shadow-lg bg-card h-full">
                <CardContent className="p-8 h-full">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input
                          id="name"
                          placeholder="Enter your name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter your email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="subject">Subject</Label>
                      <Input
                        id="subject"
                        placeholder="What is this about?"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message">Message</Label>
                      <Textarea
                        id="message"
                        placeholder="Write your message here..."
                        rows={5}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        required
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full" disabled={submitState.status === "loading"}>
                      <Send className="h-4 w-4 mr-2" />
                      {submitState.status === "loading" ? "Sending..." : "Send Message"}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default About;
