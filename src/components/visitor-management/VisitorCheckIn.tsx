import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useReceptionData } from '@/hooks/useReceptionData';

export const VisitorCheckIn = () => {
  const { checkInVisitor, isCheckingIn } = useReceptionData();
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    company: '',
    visitor_type: 'business',
    purpose_of_visit: '',
    host_name: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    checkInVisitor(formData);
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Visitor Check-In</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="first_name">First Name</Label>
              <Input
                id="first_name"
                value={formData.first_name}
                onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="last_name">Last Name</Label>
              <Input
                id="last_name"
                value={formData.last_name}
                onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                required
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
            />
          </div>

          <div>
            <Label htmlFor="company">Company</Label>
            <Input
              id="company"
              value={formData.company}
              onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
            />
          </div>

          <div>
            <Label htmlFor="visitor_type">Visitor Type</Label>
            <Select value={formData.visitor_type} onValueChange={(value) => setFormData(prev => ({ ...prev, visitor_type: value }))}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="interview">Interview</SelectItem>
                <SelectItem value="delivery">Delivery</SelectItem>
                <SelectItem value="service_provider">Service Provider</SelectItem>
                <SelectItem value="vip">VIP</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="purpose_of_visit">Purpose of Visit</Label>
            <Input
              id="purpose_of_visit"
              value={formData.purpose_of_visit}
              onChange={(e) => setFormData(prev => ({ ...prev, purpose_of_visit: e.target.value }))}
              required
            />
          </div>

          <div>
            <Label htmlFor="host_name">Host Name</Label>
            <Input
              id="host_name"
              value={formData.host_name}
              onChange={(e) => setFormData(prev => ({ ...prev, host_name: e.target.value }))}
            />
          </div>

          <Button type="submit" className="w-full" disabled={isCheckingIn}>
            {isCheckingIn ? 'Checking In...' : 'Check In Visitor'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};