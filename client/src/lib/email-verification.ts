/**
 * Email Verification Service
 * Handles email verification flow for new users
 */

import { supabase } from './supabase';
import { logger } from './logger';
import { AuditLogger } from './audit-logger';

export class EmailVerificationService {
    /**
     * Send verification email to user
     */
    static async sendVerificationEmail(email: string): Promise<{ success: boolean; error?: string }> {
        try {
            const { error } = await supabase.auth.resend({
                type: 'signup',
                email,
            });

            if (error) throw error;

            logger.info('Verification email sent', { email });
            return { success: true };
        } catch (error: any) {
            logger.error('Failed to send verification email', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Verify email with token from URL
     */
    static async verifyEmail(token: string): Promise<{ success: boolean; error?: string }> {
        try {
            const { data, error } = await supabase.auth.verifyOtp({
                token_hash: token,
                type: 'email',
            });

            if (error) throw error;

            if (data.user) {
                await AuditLogger.log({
                    entityType: 'user',
                    entityId: data.user.id,
                    action: 'updated',
                    actorUserId: data.user.id,
                    metadata: { emailVerified: true },
                });
            }

            logger.info('Email verified successfully', { userId: data.user?.id });
            return { success: true };
        } catch (error: any) {
            logger.error('Email verification failed', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Check if user's email is verified
     */
    static async isEmailVerified(userId: string): Promise<boolean> {
        try {
            const { data, error } = await supabase.auth.getUser();

            if (error || !data.user) return false;

            return data.user.email_confirmed_at !== null;
        } catch (error) {
            logger.error('Failed to check email verification status', error);
            return false;
        }
    }

    /**
     * Require email verification before allowing certain actions
     */
    static async requireEmailVerification(): Promise<{ verified: boolean; userId?: string }> {
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { verified: false };
        }

        const verified = user.email_confirmed_at !== null;

        return { verified, userId: user.id };
    }
}
