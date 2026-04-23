import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, MapPin, Users, User } from 'lucide-react';

export const LocationSelectorSkeleton = () => (
  <div className="space-y-4">
    <div className="flex items-center space-x-2 mb-4">
      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
        <MapPin className="h-4 w-4 text-blue-600" />
      </div>
      <Skeleton className="h-6 w-32" />
    </div>
    <div className="space-y-3">
      {Array.from({ length: 3 }).map((_, i) => (
        <Skeleton key={i} className="h-20 w-full rounded-lg" />
      ))}
    </div>
  </div>
);

export const CompanySelectorSkeleton = () => (
  <div className="space-y-4">
    <div className="flex items-center space-x-2 mb-4">
      <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
        <Building2 className="h-4 w-4 text-indigo-600" />
      </div>
      <Skeleton className="h-6 w-40" />
    </div>
    <Skeleton className="h-12 w-full rounded-lg mb-3" />
    <div className="space-y-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <Skeleton key={i} className="h-16 w-full rounded-lg" />
      ))}
    </div>
  </div>
);

export const HostSelectorSkeleton = () => (
  <div className="space-y-4">
    <div className="flex items-center space-x-2 mb-4">
      <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
        <Users className="h-4 w-4 text-purple-600" />
      </div>
      <Skeleton className="h-6 w-32" />
    </div>
    <div className="space-y-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center space-x-3 p-3 border rounded-lg">
          <Skeleton className="h-10 w-10 rounded-full" />
          <div className="flex-1 space-y-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const FormDetailsSkeleton = () => (
  <div className="space-y-6">
    <div className="flex items-center space-x-2 mb-6">
      <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
        <User className="h-4 w-4 text-emerald-600" />
      </div>
      <Skeleton className="h-6 w-32" />
    </div>

    {/* Personal Information Grid */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>

    {/* Company */}
    <div className="space-y-2">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="h-12 w-full rounded-lg" />
    </div>

    {/* Visitor Type & Purpose */}
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </div>
    </div>

    {/* Photo Capture Section */}
    <div className="pt-6 border-t space-y-3">
      <Skeleton className="h-5 w-36" />
      <Skeleton className="h-48 w-full rounded-lg" />
    </div>

    {/* CAPTCHA Section */}
    <div className="pt-6 border-t space-y-3">
      <Skeleton className="h-5 w-24" />
      <Skeleton className="h-16 w-full rounded-lg" />
    </div>
  </div>
);

export const KioskCheckInSkeleton = ({ step = 1 }: { step?: number }) => {
  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {step === 1 && <LocationSelectorSkeleton />}
        {step === 2 && <CompanySelectorSkeleton />}
        {step === 3 && <HostSelectorSkeleton />}
        {step === 4 && <FormDetailsSkeleton />}
        
        {/* Action Buttons */}
        <div className="flex space-x-4 pt-8 border-t">
          <Skeleton className="h-12 w-32 rounded-lg" />
          <Skeleton className="h-12 flex-1 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
};
