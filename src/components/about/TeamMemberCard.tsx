
import React from 'react';
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

interface TeamMemberProps {
  name: string;
  title: string;
  bio: string;
  image?: string;
}

const TeamMemberCard = ({ name, title, bio, image }: TeamMemberProps) => {
  return (
    <div className="text-center">
      <div className="w-48 h-48 rounded-full bg-primary/10 mx-auto mb-4 overflow-hidden">
        {image ? (
          <Avatar className="w-full h-full">
            <AvatarImage 
              src={image} 
              alt={name} 
              className="w-full h-full object-cover"
            />
            <AvatarFallback>{name.charAt(0)}</AvatarFallback>
          </Avatar>
        ) : (
          <img src="/src/assets/team-photo.jpg" alt={name} className="w-full h-full object-cover" />
        )}
      </div>
      <h3 className="text-xl font-semibold">{name}</h3>
      <p className="text-primary">{title}</p>
      <p className="text-sm text-muted-foreground mt-2">{bio}</p>
    </div>
  );
};

export default TeamMemberCard;
