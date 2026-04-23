import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface BookingFormField {
  id: string;
  workspace_id: string;
  service_id: string | null;
  field_key: string;
  label: string;
  field_type: 'text' | 'textarea' | 'select' | 'checkbox' | 'number' | 'date' | 'phone' | 'email';
  required: boolean;
  options: string[] | null;
  order_index: number;
  is_active: boolean;
}

export const useBookingFormFields = (serviceId?: string, workspaceId?: string) => {
  const queryClient = useQueryClient();

  const { data: fields = [], isLoading } = useQuery({
    queryKey: ['booking-form-fields', serviceId],
    queryFn: async () => {
      let query = supabase
        .from('booking_form_fields' as any)
        .select('*')
        .eq('is_active', true)
        .order('order_index', { ascending: true });

      if (serviceId) {
        query = query.or(`service_id.eq.${serviceId},service_id.is.null`);
      }

      const { data, error } = await query;
      if (error) throw error;
      return (data || []) as unknown as BookingFormField[];
    },
    enabled: !!serviceId,
  });

  const createField = useMutation({
    mutationFn: async (field: Omit<BookingFormField, 'id'>) => {
      const { data, error } = await supabase
        .from('booking_form_fields' as any)
        .insert(field as any)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-form-fields'] });
      toast.success('Field added');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const updateField = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<BookingFormField> & { id: string }) => {
      const { error } = await supabase
        .from('booking_form_fields' as any)
        .update(updates as any)
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-form-fields'] });
      toast.success('Field updated');
    },
    onError: (e: any) => toast.error(e.message),
  });

  const deleteField = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('booking_form_fields' as any)
        .delete()
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking-form-fields'] });
      toast.success('Field removed');
    },
    onError: (e: any) => toast.error(e.message),
  });

  return {
    fields,
    isLoading,
    createField: createField.mutate,
    updateField: updateField.mutate,
    deleteField: deleteField.mutate,
  };
};

export const saveBookingFormResponses = async (
  workspaceId: string,
  bookingId: string,
  serviceId: string,
  responses: Record<string, any>
) => {
  const { error } = await supabase
    .from('booking_form_responses' as any)
    .insert({
      workspace_id: workspaceId,
      booking_id: bookingId,
      service_id: serviceId,
      responses,
    } as any);
  if (error) throw error;
};
