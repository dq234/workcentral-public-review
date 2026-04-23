
import React, { useState } from 'react';
import { Helmet } from "react-helmet-async";
import { motion } from 'framer-motion';
import { 
  Book, MessageCircle, Phone, Mail, Clock, Search, FileText, Users,
  Building2, Globe, Video, Briefcase, CreditCard, HelpCircle, 
  MapPin, ArrowRight, ChevronDown, ChevronUp, ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Link } from 'react-router-dom';

const HelpPage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  const helpCategories = [
    {
      title: "Virtual Office",
      description: "Business address, mail handling & call services",
      icon: <Globe className="h-6 w-6" />,
      color: "from-primary to-primary/70",
      articles: [
        { title: "How to set up your virtual office address", link: "/services/virtual-office" },
        { title: "Using your address for CAC registration", link: "/faq" },
        { title: "Mail forwarding and collection options", link: "/faq" },
        { title: "Call answering and forwarding services", link: "/faq" }
      ]
    },
    {
      title: "Private Offices",
      description: "Dedicated workspace solutions",
      icon: <Building2 className="h-6 w-6" />,
      color: "from-secondary to-secondary/70",
      articles: [
        { title: "Choosing the right office size", link: "/services/physical-office" },
        { title: "What's included in your rental", link: "/faq" },
        { title: "Lease terms and scaling options", link: "/faq" },
        { title: "24/7 access and security", link: "/faq" }
      ]
    },
    {
      title: "Meeting & Training Rooms",
      description: "Booking spaces for your events",
      icon: <Video className="h-6 w-6" />,
      color: "from-primary to-secondary",
      articles: [
        { title: "How to book a meeting room", link: "/services/meeting-rooms" },
        { title: "Available equipment and amenities", link: "/faq" },
        { title: "Cancellation and rescheduling policy", link: "/faq" },
        { title: "Training room capacity options", link: "/services/training-rooms" }
      ]
    },
    {
      title: "Business Registration",
      description: "CAC registration and compliance",
      icon: <Briefcase className="h-6 w-6" />,
      color: "from-secondary to-primary",
      articles: [
        { title: "Business registration requirements", link: "/services/business-setup" },
        { title: "Documents needed for CAC registration", link: "/faq" },
        { title: "Timeline and process overview", link: "/faq" },
        { title: "Tax registration (TIN) assistance", link: "/faq" }
      ]
    },
    {
      title: "Billing & Payments",
      description: "Invoices, payments and subscriptions",
      icon: <CreditCard className="h-6 w-6" />,
      color: "from-primary to-primary/70",
      articles: [
        { title: "Understanding your invoice", link: "/faq" },
        { title: "Payment methods accepted", link: "/faq" },
        { title: "Subscription management", link: "/faq" },
        { title: "Refund and cancellation policy", link: "/faq" }
      ]
    },
    {
      title: "Getting Started",
      description: "New to WorkCentral? Start here",
      icon: <Book className="h-6 w-6" />,
      color: "from-secondary to-secondary/70",
      articles: [
        { title: "Creating your account", link: "/auth" },
        { title: "Choosing the right solution for you", link: "/services" },
        { title: "Your first visit to our hub", link: "/contact" },
        { title: "Community guidelines", link: "/faq" }
      ]
    }
  ];

  const quickFAQs = [
    {
      id: 1,
      question: "What is included in a virtual office package?",
      answer: "Our virtual office packages include a prestigious Lagos business address, mail handling and forwarding services, call answering service with a dedicated local number, and access to meeting rooms (hours vary by plan). You can use this address for CAC business registration and on all your marketing materials."
    },
    {
      id: 2,
      question: "Can I use the virtual office address for CAC registration?",
      answer: "Yes, absolutely! Our virtual office addresses at Alaka Estate and Ogunlana Drive are valid for Corporate Affairs Commission (CAC) business registration. We provide all necessary documentation including a utility bill and tenancy agreement to support your registration process."
    },
    {
      id: 3,
      question: "How do I book a meeting or training room?",
      answer: "You can book meeting rooms through our website, by calling +234 704 330 3377, or via WhatsApp at +234 916 215 7000. We recommend booking at least 24 hours in advance to ensure availability. Same-day bookings are subject to availability."
    },
    {
      id: 4,
      question: "What are your operating hours?",
      answer: "Our hubs are open Monday to Friday from 8:00 AM to 6:00 PM, and Saturday from 10:00 AM to 4:00 PM. We are closed on Sundays. Virtual office clients with 24/7 access packages can access the facility round the clock using their access cards."
    },
    {
      id: 5,
      question: "How long does business registration take?",
      answer: "With our business setup service, CAC registration typically takes 3-5 business days once all documents are submitted. We handle the entire process including name reservation, document preparation, and submission to CAC."
    },
    {
      id: 6,
      question: "What payment methods do you accept?",
      answer: "We accept bank transfers, card payments (Visa, Mastercard), and mobile payments. For subscriptions, we support both monthly and annual billing cycles. All payments can be made securely through our website or at our front desk."
    }
  ];

  const contactOptions = [
    {
      method: "WhatsApp",
      description: "Quick responses for general inquiries",
      availability: "Mon-Sat, 8AM-6PM",
      icon: <MessageCircle className="h-8 w-8" />,
      action: "Chat on WhatsApp",
      href: "https://wa.me/2349162157000",
      primary: true
    },
    {
      method: "Phone",
      description: "Speak directly with our team",
      availability: "Mon-Fri, 8AM-6PM",
      icon: <Phone className="h-8 w-8" />,
      action: "Call +234 704 330 3377",
      href: "tel:+2347043303377"
    },
    {
      method: "Email",
      description: "For detailed inquiries",
      availability: "Response within 24 hours",
      icon: <Mail className="h-8 w-8" />,
      action: "bookings@workcentral.ng",
      href: "mailto:bookings@workcentral.ng"
    }
  ];

  const quickActions = [
    { title: "Book Meeting Room", link: "/services/meeting-rooms", icon: <Video className="h-5 w-5" /> },
    { title: "Virtual Office Plans", link: "/services/virtual-office", icon: <Globe className="h-5 w-5" /> },
    { title: "View Locations", link: "/locations", icon: <MapPin className="h-5 w-5" /> },
    { title: "Submit Ticket", link: "/submit-ticket", icon: <FileText className="h-5 w-5" /> },
    { title: "Contact Us", link: "/contact", icon: <MessageCircle className="h-5 w-5" /> },
    { title: "View FAQ", link: "/faq", icon: <HelpCircle className="h-5 w-5" /> }
  ];

  const filteredFAQs = quickFAQs.filter(faq => 
    faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
    faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
  };

  return (
    <>
      <Helmet>
        <title>Help Center & Support | WorkCentral Nigeria</title>
        <meta name="description" content="Get help with WorkCentral services. Find answers about virtual offices, meeting rooms, business registration, and contact our Lagos-based support team." />
        <meta name="keywords" content="WorkCentral help, Lagos coworking support, virtual office help, meeting room booking, business setup Nigeria" />
        <link rel="canonical" href="https://workcentral.ng/help" />
        <meta property="og:title" content="Help Center & Support | WorkCentral Nigeria" />
        <meta property="og:description" content="Get help with WorkCentral services and find answers to your questions." />
      </Helmet>

      <div className="min-h-screen bg-background">
        {/* Hero Section */}
        <section className="relative bg-gradient-to-br from-foreground via-foreground/95 to-foreground py-20 overflow-hidden">
          <div className="absolute inset-0">
            <motion.div 
              className="absolute top-10 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
            <motion.div 
              className="absolute bottom-10 right-10 w-64 h-64 bg-secondary/10 rounded-full blur-3xl"
              animate={{ scale: [1.2, 1, 1.2], opacity: [0.5, 0.3, 0.5] }}
              transition={{ duration: 8, repeat: Infinity }}
            />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div 
              className="max-w-4xl mx-auto text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block bg-primary/20 text-primary px-4 py-1.5 rounded-full text-sm font-semibold mb-4">
                Help Center
              </span>
              <h1 className="text-4xl md:text-5xl font-bold mb-6 text-background">
                How Can We Help You?
              </h1>
              <p className="text-xl mb-8 text-background/70">
                Find answers, get support, and learn how to make the most of your WorkCentral experience.
              </p>
              
              {/* Search Bar */}
              <div className="max-w-2xl mx-auto">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
                  <Input
                    type="text"
                    placeholder="Search for help articles, FAQs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 text-lg rounded-xl bg-background border-0 focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="py-12 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 max-w-6xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {quickActions.map((action, index) => (
                <motion.div key={index} variants={itemVariants}>
                  <Link
                    to={action.link}
                    className="flex flex-col items-center gap-2 bg-card p-4 rounded-xl text-center hover:shadow-lg hover:border-primary/30 border border-border/50 transition-all duration-300 group"
                  >
                    <div className="p-3 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                      {action.icon}
                    </div>
                    <p className="font-medium text-sm">{action.title}</p>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Contact Support Options */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold mb-4">Get In Touch</h2>
              <p className="text-lg text-muted-foreground">
                Choose the best way to reach our support team in Lagos
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {contactOptions.map((option, index) => (
                <motion.div key={index} variants={itemVariants}>
                  <Card className={`text-center h-full hover:shadow-xl transition-all duration-300 ${option.primary ? 'border-primary border-2 bg-primary/5' : ''}`}>
                    <CardHeader>
                      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${option.primary ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                        {option.icon}
                      </div>
                      <CardTitle className="text-xl">{option.method}</CardTitle>
                      <CardDescription className="text-base">
                        {option.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground mb-4">
                        <Clock className="h-4 w-4" />
                        <span>{option.availability}</span>
                      </div>
                      <Button 
                        className="w-full"
                        variant={option.primary ? 'default' : 'outline'}
                        asChild
                      >
                        <a href={option.href} target={option.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer">
                          {option.action}
                          {option.href.startsWith('http') && <ExternalLink className="h-4 w-4 ml-2" />}
                        </a>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Help Categories */}
        <section className="py-20 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-16"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold mb-4">Browse Help Topics</h2>
              <p className="text-lg text-muted-foreground">
                Find detailed guides and tutorials organized by category
              </p>
            </motion.div>

            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {helpCategories.map((category, index) => (
                <motion.div key={index} variants={itemVariants}>
                  <Card className="h-full hover:shadow-xl hover:border-primary/30 transition-all duration-300 group">
                    <CardHeader>
                      <div className="flex items-center gap-3 mb-3">
                        <div className={`p-3 rounded-xl bg-gradient-to-br ${category.color} text-primary-foreground group-hover:scale-110 transition-transform`}>
                          {category.icon}
                        </div>
                        <div>
                          <CardTitle className="text-xl group-hover:text-primary transition-colors">{category.title}</CardTitle>
                          <CardDescription className="text-sm">
                            {category.description}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 mb-4">
                        {category.articles.map((article, idx) => (
                          <li key={idx}>
                            <Link 
                              to={article.link} 
                              className="text-muted-foreground hover:text-primary text-sm hover:underline flex items-center gap-1"
                            >
                              <ArrowRight className="h-3 w-3" />
                              {article.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* Quick FAQs */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <motion.div 
              className="text-center mb-12"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
              <p className="text-lg text-muted-foreground">
                Quick answers to common questions
              </p>
            </motion.div>

            <div className="max-w-3xl mx-auto">
              <motion.div 
                className="space-y-4"
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
              >
                {filteredFAQs.map((faq) => (
                  <motion.div key={faq.id} variants={itemVariants}>
                    <Card className="hover:shadow-md transition-shadow overflow-hidden">
                      <button
                        onClick={() => setOpenFAQ(openFAQ === faq.id ? null : faq.id)}
                        className="w-full text-left p-6 flex justify-between items-center hover:bg-muted/30 transition-colors"
                      >
                        <h3 className="font-semibold pr-4">{faq.question}</h3>
                        {openFAQ === faq.id ? (
                          <ChevronUp className="h-5 w-5 text-primary flex-shrink-0" />
                        ) : (
                          <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                        )}
                      </button>
                      
                      {openFAQ === faq.id && (
                        <motion.div 
                          className="px-6 pb-6"
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          transition={{ duration: 0.3 }}
                        >
                          <p className="text-muted-foreground leading-relaxed">{faq.answer}</p>
                        </motion.div>
                      )}
                    </Card>
                  </motion.div>
                ))}
              </motion.div>

              <motion.div 
                className="text-center mt-8"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
              >
                <Button variant="outline" size="lg" asChild>
                  <Link to="/faq" className="flex items-center gap-2">
                    View All FAQs
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Location Info */}
        <section className="py-16 bg-muted/30">
          <div className="container mx-auto px-4">
            <motion.div 
              className="max-w-4xl mx-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Card className="overflow-hidden">
                <div className="grid md:grid-cols-2">
                  <div className="p-8">
                    <h3 className="text-2xl font-bold mb-4">Visit Our Hub</h3>
                    <div className="space-y-4 text-muted-foreground">
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-foreground">Alaka Estate Hub</p>
                          <p>5 Alhaji Tokan Street,<br />Alaka Estate, Surulere,<br />Lagos, Nigeria</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-foreground">Business Hours</p>
                          <p>Monday - Friday: 8AM - 6PM<br />Saturday: 10AM - 4PM<br />Sunday: Closed</p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        <Phone className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-foreground">Phone</p>
                          <a href="tel:+2347043303377" className="hover:text-primary">+234 704 330 3377</a>
                        </div>
                      </div>
                    </div>
                    <div className="mt-6">
                      <Button asChild>
                        <a 
                          href="https://maps.google.com/?q=5+Alhaji+Tokan+Street+Alaka+Estate+Surulere+Lagos" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2"
                        >
                          Get Directions
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center p-8">
                    <div className="text-center">
                      <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/20 mb-4">
                        <Building2 className="h-10 w-10 text-primary" />
                      </div>
                      <h4 className="text-xl font-bold mb-2">Need a Tour?</h4>
                      <p className="text-muted-foreground mb-4">
                        Schedule a visit to see our facilities
                      </p>
                      <Button variant="secondary" asChild>
                        <Link to="/contact?type=tour">Book a Tour</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 bg-gradient-to-br from-primary to-primary/90 text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold mb-4">Still Need Help?</h2>
              <p className="text-xl mb-8 opacity-90 max-w-2xl mx-auto">
                Our support team is ready to assist you. Submit a ticket and we'll respond within 24 hours.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" variant="secondary" asChild>
                  <Link to="/submit-ticket">Submit a Ticket</Link>
                </Button>
                <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary" asChild>
                  <a href="https://wa.me/2349162157000" target="_blank" rel="noopener noreferrer">
                    Chat on WhatsApp
                  </a>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      </div>
    </>
  );
};

export default HelpPage;
