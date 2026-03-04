/**
 * TypeScript Type Definitions
 * Centralized type definitions to replace 'any' types throughout the codebase
 */

import type { Database } from './database.types';

// ============================================================================
// Database Types (from Supabase schema)
// ============================================================================

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type InsertProfile = Database['public']['Tables']['profiles']['Insert'];
export type UpdateProfile = Database['public']['Tables']['profiles']['Update'];

export type Chama = Database['public']['Tables']['chamas']['Row'];
export type InsertChama = Database['public']['Tables']['chamas']['Insert'];
export type UpdateChama = Database['public']['Tables']['chamas']['Update'];

export type ChamaMember = Database['public']['Tables']['chama_members']['Row'];
export type InsertChamaMember = Database['public']['Tables']['chama_members']['Insert'];
export type UpdateChamaMember = Database['public']['Tables']['chama_members']['Update'];

export type Contribution = Database['public']['Tables']['contributions']['Row'];
export type InsertContribution = Database['public']['Tables']['contributions']['Insert'];
export type UpdateContribution = Database['public']['Tables']['contributions']['Update'];

export type Payout = Database['public']['Tables']['payouts']['Row'];
export type InsertPayout = Database['public']['Tables']['payouts']['Insert'];
export type UpdatePayout = Database['public']['Tables']['payouts']['Update'];

export type Invitation = Database['public']['Tables']['invitations']['Row'];
export type InsertInvitation = Database['public']['Tables']['invitations']['Insert'];
export type UpdateInvitation = Database['public']['Tables']['invitations']['Update'];

export type AuditLog = Database['public']['Tables']['audit_log']['Row'];
export type InsertAuditLog = Database['public']['Tables']['audit_log']['Insert'];

export type Penalty = Database['public']['Tables']['penalties']['Row'];
export type InsertPenalty = Database['public']['Tables']['penalties']['Insert'];

export type RiskFlag = Database['public']['Tables']['risk_flags']['Row'];
export type InsertRiskFlag = Database['public']['Tables']['risk_flags']['Insert'];

export type ChamaSettings = Database['public']['Tables']['chama_settings']['Row'];
export type InsertChamaSettings = Database['public']['Tables']['chama_settings']['Insert'];
export type UpdateChamaSettings = Database['public']['Tables']['chama_settings']['Update'];

// ============================================================================
// Enums
// ============================================================================

export type ChamaStatus = 'draft' | 'active' | 'paused' | 'frozen' | 'completed';
export type MemberStatus = 'invited' | 'pending' | 'active' | 'late' | 'defaulted' | 'removed' | 'completed';
export type ContributionStatus = 'pending' | 'paid' | 'late' | 'defaulted';
export type PayoutStatus = 'pending' | 'processing' | 'paid' | 'failed' | 'cancelled';
export type InvitationStatus = 'pending' | 'accepted' | 'declined' | 'expired';
export type UserRole = 'user' | 'admin';
export type KYCTier = 1 | 2 | 3;

// ============================================================================
// Extended Types (with relations)
// ============================================================================

export interface ChamaWithMembers extends Chama {
    members: ChamaMember[];
}

export interface ChamaWithDetails extends Chama {
    members: ChamaMemberWithProfile[];
    contributions: Contribution[];
    payouts: Payout[];
    settings?: ChamaSettings;
}

export interface ChamaMemberWithProfile extends ChamaMember {
    profile: Profile;
}

export interface ContributionWithDetails extends Contribution {
    member: ChamaMemberWithProfile;
    chama: Chama;
}

export interface PayoutWithDetails extends Payout {
    member: ChamaMemberWithProfile;
    chama: Chama;
}

// ============================================================================
// Form Data Types
// ============================================================================

export interface LoginFormData {
    email: string;
    password: string;
}

export interface RegisterFormData {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone: string;
}

export interface KYCFormData {
    fullName: string;
    idNumber: string;
    kraPin?: string;
    dateOfBirth: string;
    address: string;
    phoneNumber: string;
    kycTier: KYCTier;
    signatureUrl?: string;
}

export interface CreateChamaFormData {
    name: string;
    description?: string;
    contributionAmount: number;
    contributionFrequency: 'weekly' | 'monthly';
    maxMembers: number;
    durationCycles: number;
}

export interface InviteMemberFormData {
    email: string;
    phoneNumber: string;
    role: 'member' | 'leader';
}

// ============================================================================
// API Response Types
// ============================================================================

export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    pageSize: number;
    hasMore: boolean;
}

// ============================================================================
// State Machine Types
// ============================================================================

export interface StateTransitionResult {
    success: boolean;
    newState?: ChamaStatus | MemberStatus;
    error?: string;
}

export interface PayoutPreconditions {
    chamaActive: boolean;
    recipientActive: boolean;
    noUnresolvedDefaults: boolean;
    contributionWindowClosed: boolean;
    ledgerBalanced: boolean;
    noRiskFlags: boolean;
}

export interface PayoutValidationResult {
    valid: boolean;
    conditions: PayoutPreconditions;
    errors: string[];
}

// ============================================================================
// Component Props Types
// ============================================================================

export interface ChamaCardProps {
    chama: ChamaWithMembers;
    onClick?: () => void;
}

export interface MemberCardProps {
    member: ChamaMemberWithProfile;
    onRemove?: (memberId: number) => void;
}

export interface ContributionCardProps {
    contribution: ContributionWithDetails;
}

export interface PayoutCardProps {
    payout: PayoutWithDetails;
    onApprove?: (payoutId: number) => void;
    onReject?: (payoutId: number) => void;
}

// ============================================================================
// Hook Return Types
// ============================================================================

export interface UseAuthReturn {
    user: Profile | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    isLoggingOut: boolean;
    logout: () => Promise<void>;
}

export interface UseChamasReturn {
    chamas: ChamaWithMembers[];
    isLoading: boolean;
    error: Error | null;
    refetch: () => void;
}

// ============================================================================
// Utility Types
// ============================================================================

export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};
