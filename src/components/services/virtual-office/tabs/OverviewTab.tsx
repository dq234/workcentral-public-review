
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CalendarIcon, Check, Mail, MapPinIcon, Phone } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { VirtualOfficeData } from '@/hooks/virtualOffice/types';

interface OverviewTabProps {
  virtualOffice: VirtualOfficeData;
}

const OverviewTab: React.FC<OverviewTabProps> = ({ virtualOffice }) => {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 grid-cols-1 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Plan</CardTitle>
            <CardDescription>Your current subscription</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize mb-2">{virtualOffice.plan}</div>
            <div className="text-sm text-muted-foreground mb-4">
              Activated on {new Date(virtualOffice.activatedAt).toLocaleDateString()}
            </div>
            <div className="flex items-center text-sm">
              <CalendarIcon className="mr-2 h-4 w-4" />
              <span>Renewal in {formatDistanceToNow(new Date(virtualOffice.subscription.nextBillingDate))}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Mail Summary</CardTitle>
            <CardDescription>Your mail activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold">{virtualOffice.mailStats.newItems}</div>
                <div className="text-xs text-muted-foreground">New</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{virtualOffice.mailStats.forwardedItems}</div>
                <div className="text-xs text-muted-foreground">Forwarded</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{virtualOffice.mailStats.totalItems}</div>
                <div className="text-xs text-muted-foreground">Total</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Phone Service</CardTitle>
            <CardDescription>Call handling statistics</CardDescription>
          </CardHeader>
          <CardContent>
            {virtualOffice.phoneService ? (
              <div className="space-y-4">
                <div className="text-md font-medium">{virtualOffice.phoneService.number}</div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>Calls this month:</div>
                  <div className="text-right">{virtualOffice.phoneService.callsThisMonth}</div>
                  <div>Minutes used:</div>
                  <div className="text-right">{virtualOffice.phoneService.minutesUsed} / {virtualOffice.phoneService.minutesTotal}</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4">
                <Phone className="mx-auto h-10 w-10 text-muted-foreground opacity-30 mb-2" />
                <p className="text-sm text-muted-foreground">No phone service active</p>
                <Button variant="outline" size="sm" className="mt-4">Add Phone Service</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Services</CardTitle>
          <CardDescription>Active features and add-ons included in your plan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <MapPinIcon className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Business Address</p>
                <p className="text-sm text-muted-foreground">{virtualOffice.address.street}, {virtualOffice.address.city}</p>
              </div>
            </div>

            <div className={`flex items-start gap-3 p-4 border rounded-lg ${virtualOffice.addOns.includes('Mail Handling') ? '' : 'opacity-50'}`}>
              <Mail className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Mail Scanning</p>
                <p className="text-sm text-muted-foreground">
                  {virtualOffice.addOns.includes('Mail Handling') ? 'Included in your plan' : 'Not included in your plan'}
                </p>
              </div>
            </div>

            <div className={`flex items-start gap-3 p-4 border rounded-lg ${virtualOffice.addOns.includes('Reception Service') ? '' : 'opacity-50'}`}>
              <Phone className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Receptionist</p>
                <p className="text-sm text-muted-foreground">
                  {virtualOffice.addOns.includes('Reception Service') ? 'Included in your plan' : 'Not included in your plan'}
                </p>
              </div>
            </div>

            <div className={`flex items-start gap-3 p-4 border rounded-lg ${virtualOffice.addOns.includes('Phone Service') ? '' : 'opacity-50'}`}>
              <Phone className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Call Forwarding</p>
                <p className="text-sm text-muted-foreground">
                  {virtualOffice.addOns.includes('Phone Service') ? 'Included in your plan' : 'Not included in your plan'}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 border rounded-lg">
              <MapPinIcon className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="font-medium">Premium Location</p>
                <p className="text-sm text-muted-foreground">
                  Available in your plan
                </p>
              </div>
            </div>

            {virtualOffice.meetingHours && (
              <div className="flex items-start gap-3 p-4 border rounded-lg">
                <CalendarIcon className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium">Meeting Room</p>
                  <p className="text-sm text-muted-foreground">{virtualOffice.meetingHours} hours per month included</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Plan Features</CardTitle>
          <CardDescription>All features included in your {virtualOffice.plan} plan</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-2 grid-cols-1 md:grid-cols-2">
            {virtualOffice.features?.map((feature, index) => (
              <li key={index} className="flex items-start gap-2">
                <Check className="h-5 w-5 text-green-500 mt-0.5" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default OverviewTab;
