
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Briefcase, Code, Lightbulb, LineChart, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CourseCategoriesSection: React.FC = () => {
  const categories = [
    {
      icon: <Briefcase className="h-10 w-10 text-primary" />,
      title: "Business Management",
      courses: ["Strategic Planning", "Financial Analysis", "Operations Management", "Business Model Innovation"]
    },
    {
      icon: <Users className="h-10 w-10 text-primary" />,
      title: "Leadership & HR",
      courses: ["Executive Leadership", "Team Management", "Talent Acquisition", "Performance Management"]
    },
    {
      icon: <LineChart className="h-10 w-10 text-primary" />,
      title: "Marketing & Sales",
      courses: ["Digital Marketing", "Sales Strategy", "Customer Experience", "Market Research"]
    },
    {
      icon: <Code className="h-10 w-10 text-primary" />,
      title: "Technology",
      courses: ["Digital Transformation", "Data Analytics", "AI Implementation", "Cybersecurity"]
    },
    {
      icon: <Lightbulb className="h-10 w-10 text-primary" />,
      title: "Innovation",
      courses: ["Design Thinking", "Product Development", "Agile Methodologies", "Innovation Management"]
    },
    {
      icon: <BookOpen className="h-10 w-10 text-primary" />,
      title: "Specialized Programs",
      courses: ["Industry Certifications", "Compliance Training", "Custom Corporate Programs", "Executive Coaching"]
    }
  ];
  
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Explore Course Categories</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Discover our comprehensive range of courses and training programs designed to enhance skills and drive business growth.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((category, index) => (
            <Card key={index} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="bg-primary/5 p-6 flex justify-center">
                  <div className="h-20 w-20 rounded-full bg-background flex items-center justify-center">
                    {category.icon}
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-4 text-center">{category.title}</h3>
                  <ul className="space-y-2 mb-6">
                    {category.courses.map((course, courseIndex) => (
                      <li key={courseIndex} className="flex items-center">
                        <div className="h-2 w-2 rounded-full bg-primary mr-3"></div>
                        <span>{course}</span>
                      </li>
                    ))}
                  </ul>
                  <Button variant="outline" className="w-full" asChild>
                    <a href="https://learning.recraft.ng/#/home" target="_blank" rel="noopener noreferrer">
                      View Courses
                    </a>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <Button size="lg" asChild>
            <a href="https://learning.recraft.ng/#/home" target="_blank" rel="noopener noreferrer">
              Browse All Courses
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default CourseCategoriesSection;
