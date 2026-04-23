
import React from 'react';
import { MeetingRoom } from '@/types/workspace';
import { TouchOptimizedButton } from '@/components/mobile/TouchOptimizedButton';
import { Clock, MapPin, Users } from 'lucide-react';
import RoomGalleryPreview from '@/components/workspace/RoomGalleryPreview';

interface MobileMeetingRoomCardProps {
  room: MeetingRoom;
  onBookingClick: (roomId: string) => void;
  onViewGallery?: () => void;
}

export const MobileMeetingRoomCard: React.FC<MobileMeetingRoomCardProps> = ({
  room,
  onBookingClick,
  onViewGallery
}) => {
  return (
    <div className="bg-card rounded-lg shadow-md overflow-hidden mb-4">
      {/* Gallery Preview */}
      <RoomGalleryPreview
        images={room.images || []}
        roomName={room.room_name}
        onViewGallery={onViewGallery}
        className="h-48"
        gallery={room.gallery}
      />
      
      {/* Content Section */}
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-3">{room.room_name}</h3>
        
        {/* Quick Info Grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
            <span className="truncate">{room.location_name}</span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground">
            <Users className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>{room.capacity} persons</span>
          </div>
          
          <div className="flex items-center text-sm text-muted-foreground col-span-2">
            <Clock className="w-4 h-4 mr-2 flex-shrink-0" />
            <span>₦{room.hourly_rate?.toLocaleString()} per hour</span>
          </div>
        </div>
        
        {/* Features */}
        <div className="mb-4">
          <div className="flex flex-wrap gap-1">
            {room.features?.slice(0, 2).map((feature, index) => (
              <span key={index} className="bg-muted text-xs px-2 py-1 rounded">
                {feature}
              </span>
            ))}
            {room.features && room.features.length > 2 && (
              <span className="bg-muted text-xs px-2 py-1 rounded">
                +{room.features.length - 2} more
              </span>
            )}
          </div>
        </div>
        
        {/* Action Button */}
        <TouchOptimizedButton 
          className="w-full"
          onClick={() => onBookingClick(room.id)}
          disabled={room.status !== 'available'}
        >
          {room.status === 'available' ? 'Book This Room' : 'Currently Unavailable'}
        </TouchOptimizedButton>
      </div>
    </div>
  );
};
