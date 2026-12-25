import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
})

export const registerSchema = z
  .object({
    full_name: z.string().min(2, 'Full name must be at least 2 characters.').max(120),
    email: z.string().email('Please enter a valid email address.'),
    password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
    confirm_password: z.string().min(8, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  })

export const complaintSubmitSchema = z.object({
  category_id: z.string().uuid('Please select a problem category.'),
  title: z.string().max(160, 'Title must be 160 characters or fewer.').optional().or(z.literal('')),
  description: z
    .string()
    .min(10, 'Please describe the problem in at least 10 characters.')
    .max(2000, 'Description cannot exceed 2000 characters.'),
  address_text: z.string().max(255, 'Landmark/address is too long.').optional().or(z.literal('')),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
})

export const assignmentSchema = z.object({
  assigned_to: z.string().uuid('Please select a field staff member.'),
  team_name: z.string().max(100).optional().or(z.literal('')),
  notes: z.string().max(1000).optional().or(z.literal('')),
})

export const evidenceSchema = z.object({
  note: z.string().min(3, 'Please enter a work or resolution note (at least 3 characters).').max(1000),
})

export const staffCreateSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters.').max(120),
  email: z.string().email('Valid email is required.'),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(128),
  role_slug: z.enum(['field_staff', 'complaint_officer', 'authority_admin']),
})

export const categoryCreateSchema = z.object({
  slug: z.string().min(2).max(64).regex(/^[a-z0-9_]+$/, 'Use lowercase letters, numbers, and underscores only.'),
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional().or(z.literal('')),
  default_priority_weight: z.coerce.number().int().min(1).max(50),
})

export type LoginFormValues = z.infer<typeof loginSchema>
export type RegisterFormValues = z.infer<typeof registerSchema>
export type ComplaintSubmitValues = z.infer<typeof complaintSubmitSchema>
export type AssignmentFormValues = z.infer<typeof assignmentSchema>
export type EvidenceFormValues = z.infer<typeof evidenceSchema>
export type StaffCreateValues = z.infer<typeof staffCreateSchema>
export type CategoryCreateValues = z.infer<typeof categoryCreateSchema>
