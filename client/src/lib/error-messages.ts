/**
 * Standardized Error Messages
 * Centralized error message constants for consistent UX
 */

// ============================================================================
// Authentication Errors
// ============================================================================

export const AUTH_ERRORS = {
    INVALID_CREDENTIALS: 'Invalid email or password. Please try again.',
    EMAIL_NOT_FOUND: 'No account found with this email address.',
    EMAIL_ALREADY_EXISTS: 'An account with this email already exists.',
    WEAK_PASSWORD: 'Password must be at least 8 characters with uppercase, lowercase, number, and special character.',
    INVALID_OTP: 'Invalid verification code. Please check and try again.',
    OTP_EXPIRED: 'Verification code has expired. Please request a new one.',
    SESSION_EXPIRED: 'Your session has expired. Please log in again.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    PHONE_ALREADY_EXISTS: 'This phone number is already registered.',
    INVALID_PHONE: 'Invalid phone number format. Use +254...',
} as const;

// ============================================================================
// Chama Errors
// ============================================================================

export const CHAMA_ERRORS = {
    NOT_FOUND: 'Chama not found.',
    ALREADY_MEMBER: 'You are already a member of this Chama.',
    NOT_MEMBER: 'You are not a member of this Chama.',
    NOT_LEADER: 'Only Chama leaders can perform this action.',
    INVALID_STATUS: 'Invalid Chama status for this operation.',
    MAX_MEMBERS_REACHED: 'This Chama has reached maximum capacity.',
    INSUFFICIENT_MEMBERS: 'Minimum 2 active members required to activate Chama.',
    CREATION_FAILED: 'Failed to create Chama. Please try again.',
    UPDATE_FAILED: 'Failed to update Chama. Please try again.',
    ALREADY_ACTIVE: 'This Chama is already active.',
    CANNOT_ACTIVATE: 'Cannot activate Chama. Check member count and status.',
    FROZEN: 'This Chama is frozen and cannot accept contributions.',
} as const;

// ============================================================================
// Contribution Errors
// ============================================================================

export const CONTRIBUTION_ERRORS = {
    INVALID_AMOUNT: 'Contribution amount must match Chama requirements.',
    ALREADY_PAID: 'Contribution for this cycle has already been paid.',
    LATE_CONTRIBUTION: 'This contribution is overdue. Late fees may apply.',
    CHAMA_INACTIVE: 'Cannot contribute to inactive Chama.',
    MEMBER_INACTIVE: 'Your membership is inactive. Contact Chama leader.',
    SUBMISSION_FAILED: 'Failed to submit contribution. Please try again.',
    VERIFICATION_FAILED: 'Failed to verify contribution. Contact support.',
} as const;

// ============================================================================
// Payout Errors
// ============================================================================

export const PAYOUT_ERRORS = {
    NOT_ELIGIBLE: 'You are not eligible for payout at this time.',
    PRECONDITIONS_FAILED: 'Payout preconditions not met. Check contribution status.',
    UNRESOLVED_DEFAULTS: 'Cannot process payout with unresolved defaults.',
    INSUFFICIENT_BALANCE: 'Insufficient Chama balance for payout.',
    RISK_FLAGS_ACTIVE: 'Active risk flags detected. Contact admin.',
    ALREADY_PAID: 'Payout for this cycle has already been processed.',
    PROCESSING_FAILED: 'Failed to process payout. Please try again.',
    APPROVAL_REQUIRED: 'This payout requires admin approval.',
} as const;

// ============================================================================
// KYC Errors
// ============================================================================

export const KYC_ERRORS = {
    ALREADY_VERIFIED: 'Your account is already verified.',
    INVALID_ID: 'Invalid ID number format.',
    INVALID_KRA: 'Invalid KRA PIN format. Use format: A000000000X',
    UNDERAGE: 'You must be at least 18 years old.',
    MISSING_DOCUMENTS: 'Required documents are missing.',
    VERIFICATION_PENDING: 'Your verification is pending admin review.',
    VERIFICATION_REJECTED: 'Your verification was rejected. Please resubmit.',
    SUBMISSION_FAILED: 'Failed to submit KYC. Please try again.',
} as const;

// ============================================================================
// Invitation Errors
// ============================================================================

export const INVITATION_ERRORS = {
    INVALID_TOKEN: 'Invalid or expired invitation link.',
    ALREADY_ACCEPTED: 'This invitation has already been accepted.',
    ALREADY_DECLINED: 'This invitation has already been declined.',
    EXPIRED: 'This invitation has expired.',
    SEND_FAILED: 'Failed to send invitation. Please try again.',
    NOT_FOUND: 'Invitation not found.',
} as const;

// ============================================================================
// File Upload Errors
// ============================================================================

export const UPLOAD_ERRORS = {
    FILE_TOO_LARGE: 'File size exceeds maximum limit.',
    INVALID_TYPE: 'Invalid file type. Please upload a supported format.',
    UPLOAD_FAILED: 'File upload failed. Please try again.',
    NO_FILE_SELECTED: 'Please select a file to upload.',
} as const;

// ============================================================================
// General Errors
// ============================================================================

export const GENERAL_ERRORS = {
    NETWORK_ERROR: 'Network error. Please check your connection and try again.',
    SERVER_ERROR: 'Server error. Please try again later.',
    UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    PERMISSION_DENIED: 'You do not have permission to perform this action.',
    NOT_FOUND: 'The requested resource was not found.',
    RATE_LIMIT: 'Too many requests. Please wait and try again.',
    MAINTENANCE: 'System is under maintenance. Please try again later.',
} as const;

// ============================================================================
// Success Messages
// ============================================================================

export const SUCCESS_MESSAGES = {
    // Auth
    LOGIN_SUCCESS: 'Welcome back to Turnly!',
    REGISTER_SUCCESS: 'Account created successfully!',
    LOGOUT_SUCCESS: 'Logged out successfully.',
    OTP_SENT: 'Verification code sent to your phone.',
    PHONE_VERIFIED: 'Phone number verified successfully!',

    // Chama
    CHAMA_CREATED: 'Chama created successfully!',
    CHAMA_UPDATED: 'Chama updated successfully.',
    CHAMA_ACTIVATED: 'Chama activated successfully!',
    CHAMA_PAUSED: 'Chama paused.',
    CHAMA_RESUMED: 'Chama resumed.',

    // Contribution
    CONTRIBUTION_SUBMITTED: 'Contribution submitted successfully!',
    CONTRIBUTION_VERIFIED: 'Contribution verified.',

    // Payout
    PAYOUT_REQUESTED: 'Payout requested successfully.',
    PAYOUT_APPROVED: 'Payout approved.',
    PAYOUT_COMPLETED: 'Payout completed successfully!',

    // KYC
    KYC_SUBMITTED: 'KYC submitted for review.',
    KYC_APPROVED: 'KYC approved! You are now verified.',
    KYC_AUTO_VERIFIED: 'Account verified successfully!',

    // Invitation
    INVITATION_SENT: 'Invitation sent successfully.',
    INVITATION_ACCEPTED: 'Invitation accepted!',

    // Upload
    UPLOAD_SUCCESS: 'File uploaded successfully.',

    // General
    SAVE_SUCCESS: 'Changes saved successfully.',
    DELETE_SUCCESS: 'Deleted successfully.',
    UPDATE_SUCCESS: 'Updated successfully.',
} as const;

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get user-friendly error message from error object
 */
export function getErrorMessage(error: unknown): string {
    // Handle Error objects
    if (error instanceof Error) {
        // Supabase auth errors
        if (error.message.includes('Invalid login credentials')) {
            return AUTH_ERRORS.INVALID_CREDENTIALS;
        }
        if (error.message.includes('User already registered')) {
            return AUTH_ERRORS.EMAIL_ALREADY_EXISTS;
        }
        if (error.message.includes('Email not confirmed')) {
            return 'Please verify your email address first.';
        }

        // Network errors
        if (error.message.includes('fetch') || error.message.includes('network')) {
            return GENERAL_ERRORS.NETWORK_ERROR;
        }

        return error.message;
    }

    // Handle error objects with message property
    if (error && typeof error === 'object' && 'message' in error) {
        const message = (error as { message: unknown }).message;
        if (typeof message === 'string') {
            return message;
        }
    }

    // Default to generic error
    return GENERAL_ERRORS.UNKNOWN_ERROR;
}

/**
 * Format validation errors for display
 */
export function formatValidationErrors(errors: Record<string, string>): string {
    const messages = Object.values(errors);
    return messages.length > 0 ? messages[0] : GENERAL_ERRORS.VALIDATION_ERROR;
}
