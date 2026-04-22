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

const About = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitState, setSubmitState] = useState({ status: "idle", message: "" });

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

      setSubmitState({ status: "success", message: "Message sent! We'll get back to you within 24 hours." });
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      setSubmitState({ status: "error", message: error.message || "Something went wrong." });
    }
  };

  const stats = [
    { number: "10,000+", label: "Active Farmers", icon: Users },
    { number: "50,000+", label: "Products Listed", icon: Sprout },
    { number: "100,000+", label: "Happy Customers", icon: Heart },
    { number: "25+", label: "Districts Covered", icon: Globe },
  ];

  const values = [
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

  const team = [
    {
      name: "Nikesh Shah",
      role: "Founder & CEO",
      image: Img,
    },
    {
      name: "Rohan Poudel",
      role: "Head of Operations",
      image: Img,
    },
    {
      name: "Madan Acharya",
      role: "Tech Lead",
      image: Img,
    },
    {
      name: "Rajesh Shah",
      role: "Farmer Relations",
      image: Img,
    },
  ];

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
          <div className="max-w-3xl mx-auto text-center">

            <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
              Empowering Farmers,
              <span className="text-primary"> Connecting Communities</span>
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Kheti is a revolutionary agricultural platform that bridges the gap between farmers and consumers. We
              leverage cutting-edge AI technology to provide smart farming solutions, fair market access, and
              sustainable agricultural practices.
            </p>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <stat.icon className="h-8 w-8 text-primary mx-auto mb-3" />
                <div className="text-3xl md:text-4xl font-bold text-primary mb-1">{stat.number}</div>
                <div className="text-primary text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-6">Our Mission</h2>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                At Kheti, we believe every farmer deserves access to modern technology and fair markets. Our mission is
                to transform Nepali agriculture by providing farmers with AI-powered insights, direct market access, and
                sustainable farming practices.
              </p>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                We are committed to eliminating middlemen, ensuring farmers receive fair prices for their produce, and
                providing consumers with fresh, quality products directly from the source.
              </p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-primary">
                  <TrendingUp className="h-5 w-5" />
                  <span className="font-medium">40% Higher Farmer Income</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=600&h=400&fit=crop"
                alt="Farmers in field"
                className="rounded-2xl shadow-xl"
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
            {values.map((value, index) => (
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

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="text-center group">
                <div className="relative mb-4 inline-block">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-primary/20 group-hover:border-primary transition-colors"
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
            <h2 className="text-3xl font-bold text-foreground mb-4">Get In Touch</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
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
                        Itahari, Sunsari<br />
                        Province 1, Nepal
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
                        +977 025-123456
                        <br />
                        +977 9876543210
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
                        support@kheti.com
                        <br />
                        info@kheti.com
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

                    {submitState.status !== "idle" && (
                      <div
                        className={`text-sm ${
                          submitState.status === "error" ? "text-destructive" : "text-primary"
                        }`}
                      >
                        {submitState.message}
                      </div>
                    )}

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
