
import React, { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Clock, Users, Check } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const locations = [
  "Lagos - Ikoyi",
  "Lagos - Victoria Island",
  "Abuja",
  "Port Harcourt"
];

const roomTypes = [
  { 
    id: "meeting-small", 
    name: "Small Meeting Room (up to 4 people)",
    image: "/placeholder.svg",
    pricePerHour: 5000
  },
  { 
    id: "meeting-medium", 
    name: "Medium Meeting Room (up to 8 people)",
    image: "/placeholder.svg", 
    pricePerHour: 8000
  },
  { 
    id: "meeting-large", 
    name: "Large Meeting Room (up to 12 people)",
    image: "/placeholder.svg",
    pricePerHour: 12000
  },
  { 
    id: "training-small", 
    name: "Small Training Room (up to 15 people)",
    image: "/placeholder.svg",
    pricePerHour: 15000
  },
  { 
    id: "training-large", 
    name: "Large Training Room (up to 30 people)",
    image: "/placeholder.svg", 
    pricePerHour: 25000
  }
];

const timeSlots = [
  "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", 
  "1:00 PM", "2:00 PM", "3:00 PM", "4:00 PM", "5:00 PM"
];

const durations = [1, 2, 3, 4, 8];

const BookARoomPage = () => {
  const [location, setLocation] = useState("");
  const [roomType, setRoomType] = useState("");
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState("");
  const [duration, setDuration] = useState<number>(1);
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Would normally handle the booking process here
    alert("Booking submitted! We'll contact you to confirm your reservation.");
  };
  
  const selectedRoom = roomTypes.find(room => room.id === roomType);
  const totalPrice = selectedRoom ? selectedRoom.pricePerHour * duration : 0;

  return (
    <>
      <Helmet>
        <title>Book a Room | Workcentral</title>
        <meta 
          name="description" 
          content="Book a meeting room or training space at any Workcentral location." 
        />
      </Helmet>
      
      <div className="min-h-screen pt-16">
        <section className="py-20 bg-brand-gray">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold text-center mb-8">
              Book a Room
            </h1>
            <p className="text-lg text-center max-w-3xl mx-auto text-muted-foreground mb-12">
              Reserve a meeting room or training space at any of our locations.
              Perfect for client meetings, team collaborations, or professional training sessions.
            </p>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-lg p-6 shadow-md">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label htmlFor="location" className="block text-sm font-medium">
                        Location
                      </label>
                      <Select value={location} onValueChange={setLocation}>
                        <SelectTrigger id="location">
                          <SelectValue placeholder="Select location" />
                        </SelectTrigger>
                        <SelectContent>
                          {locations.map(loc => (
                            <SelectItem key={loc} value={loc}>
                              {loc}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <label htmlFor="room-type" className="block text-sm font-medium">
                        Room Type
                      </label>
                      <Select value={roomType} onValueChange={setRoomType}>
                        <SelectTrigger id="room-type">
                          <SelectValue placeholder="Select room type" />
                        </SelectTrigger>
                        <SelectContent>
                          {roomTypes.map(room => (
                            <SelectItem key={room.id} value={room.id}>
                              {room.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <label className="block text-sm font-medium">
                        Date
                      </label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !date && "text-muted-foreground"
                            )}
                          >
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {date ? format(date, "PPP") : "Select a date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={date}
                            onSelect={setDate}
                            initialFocus
                            disabled={(date) => {
                              // Disable weekends and past dates
                              const now = new Date();
                              now.setHours(0, 0, 0, 0);
                              return (
                                date < now ||
                                date.getDay() === 0 ||
                                date.getDay() === 6
                              );
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    
                    <div className="space-y-2">
                      <label htmlFor="start-time" className="block text-sm font-medium">
                        Start Time
                      </label>
                      <Select value={startTime} onValueChange={setStartTime}>
                        <SelectTrigger id="start-time">
                          <SelectValue placeholder="Select start time" />
                        </SelectTrigger>
                        <SelectContent>
                          {timeSlots.map(time => (
                            <SelectItem key={time} value={time}>
                              {time}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <label htmlFor="duration" className="block text-sm font-medium">
                        Duration (hours)
                      </label>
                      <Select 
                        value={duration.toString()} 
                        onValueChange={(val) => setDuration(parseInt(val))}
                      >
                        <SelectTrigger id="duration">
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                        <SelectContent>
                          {durations.map(hours => (
                            <SelectItem key={hours} value={hours.toString()}>
                              {hours} {hours === 1 ? 'hour' : 'hours'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={!location || !roomType || !date || !startTime || !duration}
                  >
                    Book Now
                  </Button>
                </form>
              </div>
              
              <div>
                {selectedRoom ? (
                  <div className="bg-white rounded-lg p-6 shadow-md">
                    <h3 className="text-xl font-semibold mb-4">Booking Summary</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Room Type</p>
                        <p className="font-medium">{selectedRoom.name}</p>
                      </div>
                      
                      {location && (
                        <div>
                          <p className="text-sm text-muted-foreground">Location</p>
                          <p className="font-medium">{location}</p>
                        </div>
                      )}
                      
                      {date && (
                        <div>
                          <p className="text-sm text-muted-foreground">Date</p>
                          <p className="font-medium">{format(date, "PPP")}</p>
                        </div>
                      )}
                      
                      {startTime && (
                        <div>
                          <p className="text-sm text-muted-foreground">Time</p>
                          <p className="font-medium">{startTime} for {duration} {duration === 1 ? 'hour' : 'hours'}</p>
                        </div>
                      )}
                      
                      <div className="border-t pt-4 mt-4">
                        <p className="text-sm text-muted-foreground">Total Price</p>
                        <p className="text-2xl font-bold">₦{totalPrice.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground">
                          Price includes VAT and all amenities
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-6 space-y-2">
                      <h4 className="font-medium">What's included:</h4>
                      <ul className="space-y-1">
                        <li className="flex items-center text-sm">
                          <Check className="h-4 w-4 text-brand-green mr-2" />
                          High-speed internet
                        </li>
                        <li className="flex items-center text-sm">
                          <Check className="h-4 w-4 text-brand-green mr-2" />
                          HD projector & screen
                        </li>
                        <li className="flex items-center text-sm">
                          <Check className="h-4 w-4 text-brand-green mr-2" />
                          Whiteboard & markers
                        </li>
                        <li className="flex items-center text-sm">
                          <Check className="h-4 w-4 text-brand-green mr-2" />
                          Complimentary water
                        </li>
                        <li className="flex items-center text-sm">
                          <Check className="h-4 w-4 text-brand-green mr-2" />
                          Tech support if needed
                        </li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-lg p-6 shadow-md">
                    <h3 className="text-xl font-semibold mb-4">Room Features</h3>
                    <p className="text-muted-foreground mb-4">
                      All our meeting and training rooms come equipped with:
                    </p>
                    
                    <ul className="space-y-3">
                      <li className="flex items-center">
                        <Check className="h-5 w-5 text-brand-green mr-2" />
                        High-speed internet
                      </li>
                      <li className="flex items-center">
                        <Check className="h-5 w-5 text-brand-green mr-2" />
                        HD projector & screen
                      </li>
                      <li className="flex items-center">
                        <Check className="h-5 w-5 text-brand-green mr-2" />
                        Whiteboard & markers
                      </li>
                      <li className="flex items-center">
                        <Check className="h-5 w-5 text-brand-green mr-2" />
                        Complimentary water
                      </li>
                      <li className="flex items-center">
                        <Check className="h-5 w-5 text-brand-green mr-2" />
                        Tech support if needed
                      </li>
                    </ul>
                    
                    <div className="mt-6">
                      <p className="text-sm text-muted-foreground">
                        Select a room type to view pricing and details
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default BookARoomPage;
