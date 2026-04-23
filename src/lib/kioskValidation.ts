import { z } from 'zod';

export const visitorSchema = z.object({
  firstName: z.string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name must be less than 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'First name can only contain letters, spaces, hyphens, and apostrophes'),
  
  lastName: z.string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name must be less than 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Last name can only contain letters, spaces, hyphens, and apostrophes'),
  
  email: z.string()
    .email('Please enter a valid email address')
    .max(255, 'Email must be less than 255 characters'),
  
  phone: z.string()
    .min(1, 'Phone number is required')
    .refine(
      (value) => {
        // Remove all non-digit characters except + at start
        const cleaned = value.replace(/[^\d+]/g, '');
        const digitsOnly = cleaned.replace(/^\+/, '');
        return digitsOnly.length >= 10 && digitsOnly.length <= 15;
      },
      'Please enter a valid phone number (10-15 digits)'
    ),
  
  company: z.string()
    .max(100, 'Company name must be less than 100 characters')
    .optional(),
  
  visitorType: z.enum(['business', 'delivery', 'interview', 'service_provider', 'vip', 'other'], {
    errorMap: () => ({ message: 'Please select a valid visitor type' })
  }),
  
  purposeOfVisit: z.string()
    .min(3, 'Purpose of visit must be at least 3 characters')
    .max(500, 'Purpose of visit must be less than 500 characters'),
  
  locationId: z.string()
    .min(1, 'Please select a valid location'),
  
  workspaceId: z.string()
    .min(1, 'Workspace ID is required'),
  
  hostName: z.string()
    .max(100, 'Host name must be less than 100 characters')
    .optional(),
  
  hostId: z.string()
    .refine(
      (value) => !value || value === 'custom' || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value),
      'Please select a valid host'
    )
    .optional()
});

export type VisitorFormData = z.infer<typeof visitorSchema>;

export const validateVisitorForm = (data: Partial<VisitorFormData>) => {
  try {
    visitorSchema.parse(data);
    return { success: true, errors: null };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const fieldErrors: Record<string, string> = {};
      error.errors.forEach((err) => {
        if (err.path[0]) {
          fieldErrors[err.path[0] as string] = err.message;
        }
      });
      return { success: false, errors: fieldErrors };
    }
    return { success: false, errors: { general: 'Validation failed' } };
  }
};
