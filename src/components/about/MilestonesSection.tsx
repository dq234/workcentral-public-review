
import React from 'react';

const MilestonesSection = () => {
  const milestones = [
    {
      year: "2015",
      title: "Founded in Lagos",
      description: "Opened our first coworking space in Lagos with just 10 desks and a vision to create a supportive environment for entrepreneurs."
    },
    {
      year: "2017",
      title: "Expanded Services",
      description: "Launched virtual office services and business formation assistance, helping over 100 companies establish their operations."
    },
    {
      year: "2019",
      title: "National Expansion",
      description: "Opened locations in Abuja and Port Harcourt, bringing our flexible workspace solutions to entrepreneurs across Nigeria."
    },
    {
      year: "2021",
      title: "Digital Transformation",
      description: "Launched our digital tools platform, providing businesses with integrated software solutions to streamline their operations."
    },
    {
      year: "2023",
      title: "Holistic Business Solutions",
      description: "Integrated talent solutions and professional development programs, becoming a true one-stop shop for all business needs."
    },
    {
      year: "2026",
      title: "Workspace Solutions Company of the Year",
      description: "Recognized as the Workspace Solutions Company of the Year 2026 in West Africa, affirming our leadership in flexible workspace innovation across Nigeria and the region."
    }
  ];

  return (
    <section className="py-16 bg-primary/5">
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold mb-12 text-center">Our Milestones</h2>
        <div className="max-w-4xl mx-auto">
          <div className="space-y-8">
            {milestones.map((milestone, index) => (
              <div key={index} className="flex flex-col md:flex-row gap-4">
                <div className="md:w-1/4 flex flex-col items-center md:items-end">
                  <div className="bg-primary/10 text-primary font-bold px-4 py-2 rounded-full">
                    {milestone.year}
                  </div>
                </div>
                <div className="md:w-3/4 border-l-2 border-primary/20 pl-6 pb-8 relative">
                  <div className="absolute top-0 left-[-8px] w-4 h-4 rounded-full bg-primary"></div>
                  <h3 className="text-xl font-bold mb-2">{milestone.title}</h3>
                  <p className="text-muted-foreground">{milestone.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default MilestonesSection;
