
import React from 'react';
import TeamMemberCard from './TeamMemberCard';

const LeadershipSection = () => {
  const teamMembers = [
    {
      name: "Sadiq Bello",
      title: "Founder & CEO",
      bio: "Visionary entrepreneur with 20+ years experience in Sales, Technology and business development",
      image: "/lovable-uploads/9ad99693-979d-4b55-b7fa-b029bd20ad5d.png"
    },
    {
      name: "Bolaji Soetan",
      title: "Chief Operations Officer",
      bio: "Operations expert specializing in streamlining business processes",
      image: "/lovable-uploads/40eba8a7-5916-4d9c-a3fd-432bad2daeda.png"
    }
  ];

  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold mb-12">Meet Our Leadership Team</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          {teamMembers.map((member, index) => (
            <TeamMemberCard
              key={index}
              name={member.name}
              title={member.title}
              bio={member.bio}
              image={member.image}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default LeadershipSection;
