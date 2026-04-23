import { Card, CardContent } from "@/components/ui/card";

export const OurPeople = () => {
  const leaders = [
    {
      name: "Sadiq Bello",
      title: "Chief Executive Officer",
      image: "/lovable-uploads/9ad99693-979d-4b55-b7fa-b029bd20ad5d.png"
    },
    {
      name: "Rasheed Bello",
      title: "Chief Technical Officer",
      image: "/lovable-uploads/rasheed-bello.jpeg"
    },
    {
      name: "Micheal Soetan",
      title: "Chief Operation Officer",
      image: "/lovable-uploads/micheal-soetan.jpeg"
    }
  ];

  return (
    <section className="py-16">
      <div className="max-w-4xl mx-auto text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold mb-6">Our People</h2>
        <p className="text-muted-foreground text-lg mb-4">
          At WorkCentral, our people are the heart and soul of our vibrant community. We believe that it's the individuals who make a workplace truly exceptional. Our team comprises a diverse group of talented professionals who are passionate about creating an inclusive, innovative, and collaborative environment.
        </p>
        <p className="text-muted-foreground">
          With a robust team of over 14 dedicated professionals, WorkCentral operates across multiple locations to better serve our clients and community. Our primary offices are located in Lagos, Abuja and Port Harcourt and satellite Delaware, USA (Delaware).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {leaders.map((leader) => (
          <Card key={leader.name} className="text-center">
            <CardContent className="pt-6">
              <div className="w-32 h-32 rounded-full bg-primary/10 mx-auto mb-4 overflow-hidden">
                <img 
                  src={leader.image} 
                  alt={leader.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="text-xl font-semibold mb-2">{leader.name}</h3>
              <p className="text-primary font-medium">{leader.title}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
