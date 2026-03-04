/**
 * Input Validation Schemas
 * Zod schemas for validating all user inputs
 */

import { z } from 'zod';

// ============================================================================
// Authentication Schemas
// ============================================================================

export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z
        .string()
        .min(8, 'Password must be at least 8 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number')
        .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
    phone: z.string().regex(/^\+254[17]\d{8}$/, 'Invalid Kenyan phone number (format: +254...)'),
});

export const otpSchema = z.object({
    otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d+$/, 'OTP must contain only numbers'),
});

// ============================================================================
// Chama Schemas
// ============================================================================

export const createChamaSchema = z.object({
    name: z
        .string()
        .min(3, 'Chama name must be at least 3 characters')
        .max(100, 'Chama name must not exceed 100 characters'),
    description: z.string().max(500, 'Description must not exceed 500 characters').optional(),
    contributionAmount: z
        .number()
        .min(100, 'Minimum contribution is KES 100')
        .max(1000000, 'Maximum contribution is KES 1,000,000'),
    contributionFrequency: z.enum(['weekly', 'monthly'], {
        errorMap: () => ({ message: 'Frequency must be weekly or monthly' }),
    }),
    maxMembers: z
        .number()
        .int('Maximum members must be a whole number')
        .min(2, 'Minimum 2 members required')
        .max(100, 'Maximum 100 members allowed'),
    durationCycles: z
        .number()
        .int('Duration must be a whole number')
        .min(1, 'Minimum 1 cycle required')
        .max(52, 'Maximum 52 cycles allowed'),
});

export const updateChamaSchema = createChamaSchema.partial();

// ============================================================================
// Member Schemas
// ============================================================================

export const inviteMemberSchema = z.object({
    email: z.string().email('Invalid email address'),
    phoneNumber: z.string().regex(/^\+254[17]\d{8}$/, 'Invalid Kenyan phone number').optional(),
    role: z.enum(['member', 'leader'], {
        errorMap: () => ({ message: 'Role must be member or leader' }),
    }),
});

// ============================================================================
// KYC Schemas
// ============================================================================

export const kycSchema = z.object({
    fullName: z.string().min(3, 'Full name must be at least 3 characters'),
    idNumber: z
        .string()
        .regex(/^\d{7,8}$/, 'ID number must be 7 or 8 digits')
        .min(7, 'ID number must be at least 7 digits')
        .max(8, 'ID number must not exceed 8 digits'),
    kraPin: z
        .string()
        .regex(/^[A-Z]\d{9}[A-Z]$/, 'Invalid KRA PIN format (e.g., A000000000X)')
        .optional()
        .or(z.literal('')),
    dateOfBirth: z.string().refine((date) => {
        const dob = new Date(date);
        const age = (new Date().getTime() - dob.getTime()) / (1000 * 60 * 60 * 24 * 365);
        return age >= 18 && age <= 120;
    }, 'You must be at least 18 years old'),
    phoneNumber: z.string().regex(/^\+254[17]\d{8}$/, 'Invalid Kenyan phone number'),
    address: z.string().min(5, 'Address must be at least 5 characters').optional().or(z.literal('')),
    signatureUrl: z.string().url('Invalid signature URL').optional().or(z.literal('')),
    kycTier: z.number().int().min(1).max(3),
});

// ============================================================================
// Contribution Schemas
// ============================================================================

export const createContributionSchema = z.object({
    chamaId: z.number().int().positive('Invalid Chama ID'),
    memberId: z.number().int().positive('Invalid Member ID'),
    amount: z.number().positive('Amount must be greater than 0'),
    cycleNumber: z.number().int().positive('Invalid cycle number'),
    dueDate: z.string().refine((date) => new Date(date) > new Date(), 'Due date must be in the future'),
});

// ============================================================================
// Payout Schemas
// ============================================================================

export const createPayoutSchema = z.object({
    chamaId: z.number().int().positive('Invalid Chama ID'),
    memberId: z.number().int().positive('Invalid Member ID'),
    amount: z.number().positive('Amount must be greater than 0'),
    cycleNumber: z.number().int().positive('Invalid cycle number'),
});

// ============================================================================
// Settings Schemas
// ============================================================================

export const chamaSettingsSchema = z.object({
    lateFeePercentage: z
        .number()
        .min(0, 'Late fee cannot be negative')
        .max(50, 'Late fee cannot exceed 50%'),
    defaultThresholdDays: z
        .number()
        .int('Threshold must be a whole number')
        .min(1, 'Minimum 1 day')
        .max(90, 'Maximum 90 days'),
    autoFreezeOnDefault: z.boolean(),
});

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Validate data against a schema and return formatted errors
 */
export function validateData<T>(schema: z.ZodSchema<T>, data: unknown): {
    success: boolean;
    data?: T;
    errors?: Record<string, string>;
} {
    const result = schema.safeParse(data);

    if (result.success) {
        return { success: true, data: result.data };
    }

    const errors: Record<string, string> = {};
    result.error.errors.forEach((err) => {
        const path = err.path.join('.');
        errors[path] = err.message;
    });

    return { success: false, errors };
}

/**
 * Get first error message from validation errors
 */
export function getFirstError(errors?: Record<string, string>): string | undefined {
    if (!errors) return undefined;
    const firstKey = Object.keys(errors)[0];
    return firstKey ? errors[firstKey] : undefined;
}
