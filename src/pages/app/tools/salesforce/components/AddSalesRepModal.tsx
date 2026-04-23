import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createSalesRep } from "../api/salesforceApi";
import { useWorkspace } from "@/hooks/useWorkspace";

interface AddSalesRepModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SalesRepFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  position?: string;
  territory?: string;
  quota?: number;
}

const AddSalesRepModal: React.FC<AddSalesRepModalProps> = ({ isOpen, onClose }) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { activeWorkspace } = useWorkspace();
  
  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm<SalesRepFormData>({
    defaultValues: {
      position: 'Sales Representative',
      quota: 200000
    }
  });

  const createSalesRepMutation = useMutation({
    mutationFn: (data: SalesRepFormData) => {
      if (!activeWorkspace?.id) throw new Error('No active workspace');
      return createSalesRep({
        ...data,
        workspaceId: activeWorkspace.id
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Sales representative added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ['salesReps'] });
      reset();
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to add sales representative",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SalesRepFormData) => {
    createSalesRepMutation.mutate(data);
  };

  const territories = [
    'North America',
    'South America', 
    'Europe',
    'Asia Pacific',
    'Middle East',
    'Africa',
    'Enterprise',
    'SMB',
    'Inside Sales',
    'Field Sales'
  ];

  const positions = [
    'Sales Representative',
    'Senior Sales Representative',
    'Account Executive',
    'Senior Account Executive',
    'Sales Manager',
    'Regional Sales Manager',
    'Territory Manager',
    'Business Development Representative',
    'Sales Development Representative'
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Add Sales Representative</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                placeholder="John"
                {...register("firstName", { required: "First name is required" })}
              />
              {errors.firstName && (
                <p className="text-sm text-destructive">{errors.firstName.message}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                placeholder="Doe"
                {...register("lastName", { required: "Last name is required" })}
              />
              {errors.lastName && (
                <p className="text-sm text-destructive">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              placeholder="john.doe@company.com"
              {...register("email", { 
                required: "Email is required",
                pattern: {
                  value: /^\S+@\S+$/i,
                  message: "Invalid email address"
                }
              })}
            />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              placeholder="+1 (555) 123-4567"
              {...register("phone")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">Position</Label>
            <Select onValueChange={(value) => setValue("position", value)} defaultValue="Sales Representative">
              <SelectTrigger>
                <SelectValue placeholder="Select position" />
              </SelectTrigger>
              <SelectContent>
                {positions.map((position) => (
                  <SelectItem key={position} value={position}>
                    {position}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="territory">Territory</Label>
            <Select onValueChange={(value) => setValue("territory", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select territory" />
              </SelectTrigger>
              <SelectContent>
                {territories.map((territory) => (
                  <SelectItem key={territory} value={territory}>
                    {territory}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quota">Annual Quota ($)</Label>
            <Input
              id="quota"
              type="number"
              min="0"
              step="1000"
              placeholder="200000"
              {...register("quota", { 
                valueAsNumber: true,
                min: { value: 0, message: "Quota must be positive" }
              })}
            />
            {errors.quota && (
              <p className="text-sm text-destructive">{errors.quota.message}</p>
            )}
          </div>

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createSalesRepMutation.isPending}
            >
              {createSalesRepMutation.isPending ? "Adding..." : "Add Sales Rep"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSalesRepModal;