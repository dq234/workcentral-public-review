
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Campaign } from '../../types';

interface CreateCampaignDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onCreateCampaign: (campaign: any) => void;
}

const CreateCampaignDialog: React.FC<CreateCampaignDialogProps> = ({
  isOpen,
  onClose,
  onCreateCampaign
}) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [status, setStatus] = useState('planning');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [budget, setBudget] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  
  const handleChannelChange = (channel: string, checked: boolean) => {
    if (checked) {
      setSelectedChannels(prev => [...prev, channel]);
    } else {
      setSelectedChannels(prev => prev.filter(c => c !== channel));
    }
  };
  
  const handleSubmit = () => {
    if (!name || !type || !status) return;
    
    const newCampaign = {
      name,
      type,
      status: status as any,
      start_date: startDate || null,
      end_date: endDate || null,
      budget: parseFloat(budget) || 0,
      spent: 0,
      metrics: {}
    };
    
    onCreateCampaign(newCampaign);
    resetForm();
  };
  
  const resetForm = () => {
    setName('');
    setType('');
    setStatus('planning');
    setStartDate('');
    setEndDate('');
    setBudget('');
    setSelectedChannels([]);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create Campaign</DialogTitle>
          <DialogDescription>
            Enter the details for your new marketing campaign.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Campaign Name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Summer Sale 2023"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="type">Campaign Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Brand">Brand Awareness</SelectItem>
                  <SelectItem value="Product">Product Launch</SelectItem>
                  <SelectItem value="Sales">Sales Promotion</SelectItem>
                  <SelectItem value="Content">Content Marketing</SelectItem>
                  <SelectItem value="Event">Event Marketing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger id="status">
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">Planning</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="budget">Budget</Label>
            <div className="relative">
              <span className="absolute left-3 top-2.5">$</span>
              <Input
                id="budget"
                type="number"
                placeholder="5000"
                className="pl-7"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>
          </div>
          
          <div className="grid gap-2">
            <Label>Marketing Channels</Label>
            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="channel-email" 
                  checked={selectedChannels.includes('email')}
                  onCheckedChange={(checked) => handleChannelChange('email', checked as boolean)}
                />
                <Label htmlFor="channel-email" className="font-normal">Email</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="channel-social" 
                  checked={selectedChannels.includes('social')}
                  onCheckedChange={(checked) => handleChannelChange('social', checked as boolean)}
                />
                <Label htmlFor="channel-social" className="font-normal">Social Media</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="channel-web" 
                  checked={selectedChannels.includes('web')}
                  onCheckedChange={(checked) => handleChannelChange('web', checked as boolean)}
                />
                <Label htmlFor="channel-web" className="font-normal">Website</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="channel-pr" 
                  checked={selectedChannels.includes('pr')}
                  onCheckedChange={(checked) => handleChannelChange('pr', checked as boolean)}
                />
                <Label htmlFor="channel-pr" className="font-normal">PR</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="channel-tv" 
                  checked={selectedChannels.includes('tv')}
                  onCheckedChange={(checked) => handleChannelChange('tv', checked as boolean)}
                />
                <Label htmlFor="channel-tv" className="font-normal">TV</Label>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="channel-print" 
                  checked={selectedChannels.includes('print')}
                  onCheckedChange={(checked) => handleChannelChange('print', checked as boolean)}
                />
                <Label htmlFor="channel-print" className="font-normal">Print</Label>
              </div>
            </div>
          </div>
        </div>
        
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>Create Campaign</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateCampaignDialog;
