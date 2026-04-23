
import React, { useEffect, useState } from 'react';
import { lmsService } from '@/services/lmsService';
import { CourseCategory } from '@/types/lms';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { Book, Code, Briefcase, Camera, PieChart, Lightbulb, Zap } from 'lucide-react';

// Map to determine icons based on category name or content
const categoryIcons: Record<string, React.ReactNode> = {
  'programming': <Code className="h-5 w-5" />,
  'business': <Briefcase className="h-5 w-5" />,
  'design': <Camera className="h-5 w-5" />,
  'data-science': <PieChart className="h-5 w-5" />,
  'personal-development': <Lightbulb className="h-5 w-5" />,
  'default': <Book className="h-5 w-5" />
};

const CourseCategories: React.FC = () => {
  const [categories, setCategories] = useState<CourseCategory[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { toast } = useToast();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const data = await lmsService.getCategories();
        setCategories(data);
      } catch (error) {
        console.error('Error fetching categories:', error);
        toast({
          title: 'Error',
          description: 'Failed to load course categories. Please try again later.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, [toast]);

  // Get icon based on category slug or name
  const getCategoryIcon = (category: CourseCategory) => {
    if (category.icon) {
      return <img src={category.icon} alt={category.name} className="h-5 w-5" />;
    }

    // Try to match by slug first
    if (category.slug && categoryIcons[category.slug]) {
      return categoryIcons[category.slug];
    }

    // Try to find a matching key by name
    const matchingKey = Object.keys(categoryIcons).find(key => 
      category.name.toLowerCase().includes(key)
    );

    return matchingKey ? categoryIcons[matchingKey] : categoryIcons.default;
  };

  return (
    <div className="py-10 bg-muted/50">
      <div className="container mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-2">Browse Categories</h2>
          <p className="text-muted-foreground">Discover courses by topic</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="bg-background rounded-xl p-6 h-32 animate-pulse flex flex-col items-center justify-center">
                <div className="w-10 h-10 bg-gray-300 rounded-full mb-3" />
                <div className="h-4 bg-gray-300 rounded w-24" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map((category) => (
              <Button
                key={category.id}
                variant="outline"
                className="h-32 bg-background hover:bg-primary/5 border rounded-xl p-6 flex flex-col items-center justify-center gap-3 transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  {getCategoryIcon(category)}
                </div>
                <span className="font-medium">{category.name}</span>
              </Button>
            ))}

            {categories.length === 0 && (
              <div className="col-span-full text-center py-10">
                <Zap className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No categories available. Check back later!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseCategories;
