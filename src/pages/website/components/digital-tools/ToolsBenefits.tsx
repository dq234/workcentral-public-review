
import React from 'react';
import { ArrowDownToLine, Zap, RefreshCw, PieChart, Shield, Github } from 'lucide-react';

const ToolsBenefits: React.FC = () => {
  const benefits = [
    {
      icon: <Zap className="h-10 w-10 text-amber-500" />,
      title: "Increased Productivity",
      description: "Automate repetitive tasks and streamline workflows to save time and focus on core business activities.",
    },
    {
      icon: <ArrowDownToLine className="h-10 w-10 text-green-500" />,
      title: "Reduced Costs",
      description: "Eliminate the need for multiple subscriptions with our all-in-one solution at a fraction of the cost.",
    },
    {
      icon: <RefreshCw className="h-10 w-10 text-blue-500" />,
      title: "Seamless Integration",
      description: "All tools work together perfectly, sharing data and creating unified workflows across your business.",
    },
    {
      icon: <PieChart className="h-10 w-10 text-purple-500" />,
      title: "Data-Driven Insights",
      description: "Make informed decisions with comprehensive analytics and reporting across all business areas.",
    },
    {
      icon: <Shield className="h-10 w-10 text-red-500" />,
      title: "Enterprise-Grade Security",
      description: "Rest easy knowing your business data is protected with state-of-the-art security measures.",
    },
    {
      icon: <Github className="h-10 w-10 text-slate-700" />,
      title: "Continuous Innovation",
      description: "Benefit from regular updates and new features based on customer feedback and market trends.",
    }
  ];

  return (
    <div>
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold mb-4">Why Choose Our Digital Tools</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Our integrated suite of digital tools provides everything your business needs to operate efficiently and grow rapidly.
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {benefits.map((benefit, index) => (
          <div 
            key={index} 
            className="bg-white p-6 rounded-xl shadow-sm border border-muted hover:shadow-md transition-shadow"
          >
            <div className="mb-4">{benefit.icon}</div>
            <h3 className="text-xl font-bold mb-2">{benefit.title}</h3>
            <p className="text-muted-foreground">{benefit.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ToolsBenefits;
