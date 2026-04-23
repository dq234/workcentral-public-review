import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Coffee, 
  Calendar, 
  Wifi, 
  MapPin, 
  ArrowRight, 
  Star, 
  Sparkles,
  Building2,
  TrendingUp,
  Heart,
  MessageCircle
} from 'lucide-react';

// Member Success Stories
const memberStories = [
  {
    name: "Sarah Okonkwo",
    role: "Founder, TechStart Lagos",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&h=150&fit=crop",
    quote: "I started at a hot desk, built my network, and now run a team of 12 from our private office. The community here opened doors I never imagined.",
    journey: "Hot Desk → Dedicated Desk → Private Office",
    timeframe: "18 months"
  },
  {
    name: "Emeka Nwosu",
    role: "Creative Director, BrandCraft",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop",
    quote: "The networking events alone have brought me 40% of my clients. This isn't just a workspace—it's a business accelerator.",
    journey: "Dedicated Desk → Team Suite",
    timeframe: "12 months"
  },
  {
    name: "Amina Yusuf",
    role: "Remote Product Manager",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop",
    quote: "Working from home was isolating. Here, I've found my tribe—professionals who understand the hustle and celebrate each win.",
    journey: "Hot Desk Member",
    timeframe: "6 months"
  }
];

// Community Events
const upcomingEvents = [
  {
    title: "Founder Fridays",
    description: "Weekly networking breakfast for entrepreneurs",
    frequency: "Every Friday, 8AM",
    icon: Coffee
  },
  {
    title: "Pitch Night",
    description: "Present your ideas to investors and mentors",
    frequency: "Monthly",
    icon: TrendingUp
  },
  {
    title: "Skill Share Sessions",
    description: "Learn from fellow members—marketing, tech, finance",
    frequency: "Bi-weekly",
    icon: Sparkles
  },
  {
    title: "Community Lunch",
    description: "Free lunch and conversations with the community",
    frequency: "Last Wednesday of month",
    icon: Heart
  }
];

// Journey Steps
const membershipJourney = [
  {
    level: "Hot Desk",
    description: "Flexible access to shared workspace",
    ideal: "Freelancers & remote workers",
    features: ["Pay-as-you-go", "Any available desk", "Community access", "High-speed WiFi"],
    price: "From ₦7,500/day",
    color: "bg-blue-500"
  },
  {
    level: "Dedicated Desk",
    description: "Your own permanent workspace",
    ideal: "Growing professionals",
    features: ["24/7 access", "Personal storage", "Mail handling", "Meeting room credits"],
    price: "From ₦112,500/month",
    color: "bg-purple-500"
  },
  {
    level: "Private Office",
    description: "Lockable office for your team",
    ideal: "Teams & established businesses",
    features: ["Private space", "Custom branding", "Dedicated phone line", "Priority support"],
    price: "From ₦250,000/month",
    color: "bg-primary"
  }
];

const CoworkingCommunityPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-purple-500/10" />
        <div className="container mx-auto px-4 relative">
          <div className="max-w-4xl mx-auto text-center">
            <Badge variant="secondary" className="mb-6 px-4 py-2">
              <Users className="w-4 h-4 mr-2 inline" />
              Join 500+ professionals in our community
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              More Than a Workspace.
              <br />
              <span className="text-primary">A Community That Grows With You.</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              From freelancer to founder, hot desk to headquarters—find your place in Lagos's most 
              vibrant professional community. Where connections become collaborations.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg px-8" asChild>
                <Link to="/book?service=trial-day">
                  <Calendar className="w-5 h-5 mr-2" />
                  Book a Trial Day
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8" asChild>
                <Link to="/book?service=tour">
                  <MapPin className="w-5 h-5 mr-2" />
                  Tour Our Community
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Community Vibe Section */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">The Community Vibe</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              It's not just about the desk—it's about the people sitting around you. 
              Entrepreneurs, creatives, tech professionals, and dreamers building together.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {upcomingEvents.map((event, index) => {
              const Icon = event.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{event.title}</h3>
                    <p className="text-muted-foreground text-sm mb-3">{event.description}</p>
                    <Badge variant="outline" className="text-xs">
                      {event.frequency}
                    </Badge>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Member Success Stories */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4">
              <Star className="w-4 h-4 mr-2 inline" />
              Member Stories
            </Badge>
            <h2 className="text-3xl font-bold mb-4">From Our Community</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Real stories from real members who started their journey with us.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {memberStories.map((story, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 mb-4">
                    <img 
                      src={story.image} 
                      alt={story.name}
                      className="w-16 h-16 rounded-full object-cover border-2 border-primary/20"
                    />
                    <div>
                      <h3 className="font-semibold">{story.name}</h3>
                      <p className="text-sm text-muted-foreground">{story.role}</p>
                    </div>
                  </div>
                  
                  <blockquote className="text-muted-foreground mb-4 italic">
                    "{story.quote}"
                  </blockquote>
                  
                  <div className="pt-4 border-t">
                    <div className="flex items-center gap-2 text-sm">
                      <TrendingUp className="w-4 h-4 text-primary" />
                      <span className="font-medium">{story.journey}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Member for {story.timeframe}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Membership Journey */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Your Growth Journey</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Start where you are, grow into where you're going. Our flexible memberships 
              evolve with your business.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {membershipJourney.map((level, index) => (
              <Card key={index} className="relative overflow-hidden hover:shadow-xl transition-all duration-300">
                <div className={`absolute top-0 left-0 right-0 h-1 ${level.color}`} />
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold mb-2">{level.level}</h3>
                  <p className="text-muted-foreground mb-4">{level.description}</p>
                  
                  <Badge variant="outline" className="mb-4">
                    Ideal for: {level.ideal}
                  </Badge>
                  
                  <ul className="space-y-2 mb-6">
                    {level.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  
                  <div className="pt-4 border-t">
                    <p className="font-semibold text-lg text-primary">{level.price}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-muted-foreground mb-6">
              Ready to find your perfect space? Browse all available options.
            </p>
            <Button size="lg" variant="outline" asChild>
              <Link to="/workspaces?category=coworking">
                View All Coworking Spaces
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Amenities Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Everything You Need</h2>
            <p className="text-muted-foreground">Work comfortably, connect seamlessly</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {[
              { icon: Wifi, label: "High-Speed WiFi" },
              { icon: Coffee, label: "Unlimited Coffee & Tea" },
              { icon: Building2, label: "Meeting Rooms" },
              { icon: Users, label: "Networking Events" },
              { icon: MapPin, label: "Prime Locations" },
              { icon: Calendar, label: "Flexible Booking" },
              { icon: MessageCircle, label: "Community Slack" },
              { icon: Sparkles, label: "Skill Workshops" }
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <div key={index} className="flex flex-col items-center text-center p-4">
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                    <Icon className="w-7 h-7 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Join the Community?
          </h2>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto mb-8">
            Start with a trial day. Meet the community, test the vibe, and see why hundreds 
            of professionals call this home.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="text-lg px-8" asChild>
              <Link to="/book?service=trial-day">
                Book Your Trial Day — ₦5,000
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="text-lg px-8 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10" asChild>
              <Link to="/contact">
                Questions? Let's Talk
              </Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CoworkingCommunityPage;
