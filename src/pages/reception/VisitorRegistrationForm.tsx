
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
import { useReceptionData } from "@/hooks/useReceptionData";

interface VisitorRegistrationFormProps {
  onRegistered?: () => void;
}

const initial = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  company: "",
  visitor_type: "business",
  purpose_of_visit: "",
  host_name: "",
  expected_duration: 60,
  emergency_contact_name: "",
  emergency_contact_phone: "",
  notes: "",
};

const VisitorRegistrationForm: React.FC<VisitorRegistrationFormProps> = ({ onRegistered }) => {
  const [form, setForm] = useState(initial);
  const { checkInVisitor, isCheckingIn } = useReceptionData();
  const { toast } = useToast();

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    try {
      await new Promise<void>((resolve, reject) => {
        checkInVisitor(form, {
          onSuccess: () => {
            setForm(initial);
            onRegistered?.();
            resolve();
          },
          onError: (error: Error) => {
            toast({
              title: "Check-in Failed",
              description: error.message || "Failed to check in visitor. Please try again.",
              variant: "destructive",
            });
            reject(error);
          }
        });
      });
    } catch (error) {
      console.error('Registration error:', error);
    }
  }

  return (
    <form className="bg-white p-6 rounded-xl shadow space-y-4 border" onSubmit={handleSubmit}>
      <h2 className="font-semibold text-lg mb-2">Register Walk-in Visitor</h2>
      <div className="grid grid-cols-1 gap-3">
        <Input name="first_name" value={form.first_name} onChange={handleChange} placeholder="First Name" required />
        <Input name="last_name" value={form.last_name} onChange={handleChange} placeholder="Last Name" required />
        <Input name="email" value={form.email} onChange={handleChange} type="email" placeholder="Email (optional)" />
        <Input name="phone" value={form.phone} onChange={handleChange} type="tel" placeholder="Phone *" required />
        <Input name="company" value={form.company} onChange={handleChange} placeholder="Company (optional)" />
        <select
          className="border rounded px-3 py-2"
          name="visitor_type"
          value={form.visitor_type}
          onChange={handleChange}
        >
          <option value="business">Business</option>
          <option value="interview">Interview</option>
          <option value="delivery">Delivery</option>
          <option value="service_provider">Service Provider</option>
          <option value="vip">VIP</option>
        </select>
        <Textarea name="purpose_of_visit" value={form.purpose_of_visit} onChange={handleChange} placeholder="Purpose of Visit" required rows={2} />
        <Input name="host_name" value={form.host_name} onChange={handleChange} placeholder="Host Name" />
        <Input 
          name="expected_duration" 
          type="number" 
          value={form.expected_duration} 
          onChange={handleChange} 
          placeholder="Expected Duration (minutes)" 
        />
        <Input name="emergency_contact_name" value={form.emergency_contact_name} onChange={handleChange} placeholder="Emergency Contact Name" />
        <Input name="emergency_contact_phone" value={form.emergency_contact_phone} onChange={handleChange} placeholder="Emergency Contact Phone" />
        <Textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Additional Notes (optional)" rows={2} />
      </div>
      <Button type="submit" disabled={isCheckingIn}>
        {isCheckingIn ? "Registering..." : "Register Visitor"}
      </Button>
    </form>
  );
};

export default VisitorRegistrationForm;
