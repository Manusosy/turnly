/**
 * Supabase Database Types
 * Auto-generated types for the database schema
 * 
 * Note: In production, these should be generated using:
 * npx supabase gen types typescript --project-id YOUR_PROJECT_ID > database.types.ts
 */

export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            profiles: {
                Row: {
                    id: number
                    user_id: string
                    full_name: string | null
                    id_number: string | null
                    kra_pin: string | null
                    date_of_birth: string | null
                    address: string | null
                    phone_number: string | null
                    avatar_url: string | null
                    signature_url: string | null
                    trust_level: number
                    is_verified: boolean
                    kyc_tier: number
                    kyc_approved_by: string | null
                    kyc_approved_at: string | null
                }
                Insert: {
                    id?: number
                    user_id: string
                    full_name?: string | null
                    id_number?: string | null
                    kra_pin?: string | null
                    date_of_birth?: string | null
                    address?: string | null
                    phone_number?: string | null
                    avatar_url?: string | null
                    signature_url?: string | null
                    trust_level?: number
                    is_verified?: boolean
                    kyc_tier?: number
                    kyc_approved_by?: string | null
                    kyc_approved_at?: string | null
                }
                Update: {
                    id?: number
                    user_id?: string
                    full_name?: string | null
                    id_number?: string | null
                    kra_pin?: string | null
                    date_of_birth?: string | null
                    address?: string | null
                    phone_number?: string | null
                    avatar_url?: string | null
                    signature_url?: string | null
                    trust_level?: number
                    is_verified?: boolean
                    kyc_tier?: number
                    kyc_approved_by?: string | null
                    kyc_approved_at?: string | null
                }
            }
            chamas: {
                Row: {
                    id: number
                    name: string
                    description: string | null
                    contribution_amount: number
                    contribution_frequency: string
                    max_members: number
                    duration_cycles: number
                    status: string
                    created_by: string
                    start_date: string | null
                    end_date: string | null
                    created_at: string
                }
                Insert: {
                    id?: number
                    name: string
                    description?: string | null
                    contribution_amount: number
                    contribution_frequency: string
                    max_members: number
                    duration_cycles: number
                    status?: string
                    created_by: string
                    start_date?: string | null
                    end_date?: string | null
                    created_at?: string
                }
                Update: {
                    id?: number
                    name?: string
                    description?: string | null
                    contribution_amount?: number
                    contribution_frequency?: string
                    max_members?: number
                    duration_cycles?: number
                    status?: string
                    created_by?: string
                    start_date?: string | null
                    end_date?: string | null
                    created_at?: string
                }
            }
            chama_members: {
                Row: {
                    id: number
                    chama_id: number
                    user_id: string
                    role: string
                    status: string
                    payout_order: number | null
                    joined_at: string
                }
                Insert: {
                    id?: number
                    chama_id: number
                    user_id: string
                    role?: string
                    status?: string
                    payout_order?: number | null
                    joined_at?: string
                }
                Update: {
                    id?: number
                    chama_id?: number
                    user_id?: string
                    role?: string
                    status?: string
                    payout_order?: number | null
                    joined_at?: string
                }
            }
            contributions: {
                Row: {
                    id: number
                    chama_id: number
                    member_id: number
                    amount: number
                    cycle_number: number
                    status: string
                    due_date: string
                    paid_date: string | null
                    created_at: string
                }
                Insert: {
                    id?: number
                    chama_id: number
                    member_id: number
                    amount: number
                    cycle_number: number
                    status?: string
                    due_date: string
                    paid_date?: string | null
                    created_at?: string
                }
                Update: {
                    id?: number
                    chama_id?: number
                    member_id?: number
                    amount?: number
                    cycle_number?: number
                    status?: string
                    due_date?: string
                    paid_date?: string | null
                    created_at?: string
                }
            }
            payouts: {
                Row: {
                    id: number
                    chama_id: number
                    member_id: number
                    amount: number
                    cycle_number: number
                    status: string
                    scheduled_date: string
                    paid_date: string | null
                    created_at: string
                }
                Insert: {
                    id?: number
                    chama_id: number
                    member_id: number
                    amount: number
                    cycle_number: number
                    status?: string
                    scheduled_date: string
                    paid_date?: string | null
                    created_at?: string
                }
                Update: {
                    id?: number
                    chama_id?: number
                    member_id?: number
                    amount?: number
                    cycle_number?: number
                    status?: string
                    scheduled_date?: string
                    paid_date?: string | null
                    created_at?: string
                }
            }
            invitations: {
                Row: {
                    id: number
                    chama_id: number
                    inviter_id: string
                    invitee_email: string
                    invitee_phone: string | null
                    role: string
                    status: string
                    token: string
                    created_at: string
                }
                Insert: {
                    id?: number
                    chama_id: number
                    inviter_id: string
                    invitee_email: string
                    invitee_phone?: string | null
                    role?: string
                    status?: string
                    token: string
                    created_at?: string
                }
                Update: {
                    id?: number
                    chama_id?: number
                    inviter_id?: string
                    invitee_email?: string
                    invitee_phone?: string | null
                    role?: string
                    status?: string
                    token?: string
                    created_at?: string
                }
            }
            audit_log: {
                Row: {
                    id: number
                    entity_type: string
                    entity_id: string
                    action: string
                    actor_user_id: string
                    actor_type: string
                    old_state: Json | null
                    new_state: Json | null
                    metadata: Json | null
                    created_at: string
                }
                Insert: {
                    id?: number
                    entity_type: string
                    entity_id: string
                    action: string
                    actor_user_id: string
                    actor_type?: string
                    old_state?: Json | null
                    new_state?: Json | null
                    metadata?: Json | null
                    created_at?: string
                }
                Update: {
                    id?: number
                    entity_type?: string
                    entity_id?: string
                    action?: string
                    actor_user_id?: string
                    actor_type?: string
                    old_state?: Json | null
                    new_state?: Json | null
                    metadata?: Json | null
                    created_at?: string
                }
            }
            penalties: {
                Row: {
                    id: number
                    chama_id: number
                    member_id: number
                    amount: number
                    reason: string
                    status: string
                    created_at: string
                }
                Insert: {
                    id?: number
                    chama_id: number
                    member_id: number
                    amount: number
                    reason: string
                    status?: string
                    created_at?: string
                }
                Update: {
                    id?: number
                    chama_id?: number
                    member_id?: number
                    amount?: number
                    reason?: string
                    status?: string
                    created_at?: string
                }
            }
            risk_flags: {
                Row: {
                    id: number
                    entity_type: string
                    entity_id: string
                    flag_type: string
                    severity: string
                    description: string
                    status: string
                    created_at: string
                }
                Insert: {
                    id?: number
                    entity_type: string
                    entity_id: string
                    flag_type: string
                    severity: string
                    description: string
                    status?: string
                    created_at?: string
                }
                Update: {
                    id?: number
                    entity_type?: string
                    entity_id?: string
                    flag_type?: string
                    severity?: string
                    description?: string
                    status?: string
                    created_at?: string
                }
            }
            chama_settings: {
                Row: {
                    id: number
                    chama_id: number
                    late_fee_percentage: number
                    default_threshold_days: number
                    auto_freeze_on_default: boolean
                    created_at: string
                }
                Insert: {
                    id?: number
                    chama_id: number
                    late_fee_percentage?: number
                    default_threshold_days?: number
                    auto_freeze_on_default?: boolean
                    created_at?: string
                }
                Update: {
                    id?: number
                    chama_id?: number
                    late_fee_percentage?: number
                    default_threshold_days?: number
                    auto_freeze_on_default?: boolean
                    created_at?: string
                }
            }
        }
        Views: {
            [_ in never]: never
        }
        Functions: {
            [_ in never]: never
        }
        Enums: {
            [_ in never]: never
        }
    }
}
