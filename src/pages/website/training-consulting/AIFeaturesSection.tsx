import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Bot, Sparkles, BookOpen, BarChart } from 'lucide-react';

const AIFeaturesSection: React.FC = () => {
  return (
    <section className="py-16 bg-primary/5">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">AI-Enhanced Training & Consulting</h2>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Our platform leverages cutting-edge artificial intelligence to revolutionize learning and business consulting.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">AI-Powered Course Creation</h3>
                <p className="text-muted-foreground">
                  Automatically generate content based on your preferences, industry trends, and training data. Our AI creates well-structured courses with interactive assessments.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Skill Gap Analysis</h3>
                <p className="text-muted-foreground">
                  AI identifies skill gaps and recommends personalized learning paths based on job roles and career progression goals, ensuring targeted development.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Virtual AI Mentors</h3>
                <p className="text-muted-foreground">
                  Interactive AI tutors provide real-time assistance, answer questions, and offer personalized feedback to enhance the learning experience.
                </p>
              </div>
            </div>
          </div>
          
          <div className="space-y-8">
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <BarChart className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">AI Business Insights</h3>
                <p className="text-muted-foreground">
                  Advanced dashboards track skill development, workforce efficiency, and company-wide knowledge retention to drive strategic decision-making.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Sparkles className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">AI-Generated Frameworks</h3>
                <p className="text-muted-foreground">
                  Access ready-to-use business templates, reports, and assessments created by AI to streamline your consulting and coaching processes.
                </p>
              </div>
            </div>
            
            <div className="flex items-start gap-4">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">AI-Proctored Assessments</h3>
                <p className="text-muted-foreground">
                  Our AI monitors and verifies exams to ensure fair assessments and provides real-time performance tracking for efficient learning.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIFeaturesSection;
