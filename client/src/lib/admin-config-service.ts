/**
 * Admin Configuration Service
 * Manages platform configuration and white-labeling settings
 */

import { supabase } from './supabase';
import { logger } from './logger';
import { AuditLogger } from './audit-logger';
import CryptoJS from 'crypto-js';

// ============================================================================
// Types
// ============================================================================

export interface PlatformConfig {
    id: number;
    key: string;
    value: string | null;
    category: 'api' | 'branding' | 'security' | 'business' | 'general';
    isEncrypted: boolean;
    description?: string;
    updatedBy?: string;
    updatedAt: string;
}

export interface WhiteLabelSettings {
    id: number;
    platformName: string;
    logoUrl?: string;
    logoDarkUrl?: string;
    faviconUrl?: string;
    primaryColor: string;
    secondaryColor: string;
    supportEmail?: string;
    supportPhone?: string;
    companyAddress?: string;
    socialLinks?: Record<string, string>;
    termsOfService?: string;
    privacyPolicy?: string;
    dataProtectionAgreement?: string;
    updatedBy?: string;
    updatedAt: string;
}

export interface ConfigUpdate {
    key: string;
    value: string;
    category?: string;
}

// ============================================================================
// Admin Configuration Service
// ============================================================================

export class AdminConfigService {
    /**
     * Get all platform configurations
     */
    static async getAllConfigs(): Promise<PlatformConfig[]> {
        try {
            const { data, error } = await supabase
                .from('platform_config')
                .select('*')
                .order('category', { ascending: true })
                .order('key', { ascending: true });

            if (error) throw error;

            return data || [];
        } catch (error) {
            logger.error('Failed to fetch platform configs', error as Record<string, unknown>);
            throw error;
        }
    }

    /**
     * Get configurations by category
     */
    static async getConfigsByCategory(category: string): Promise<PlatformConfig[]> {
        try {
            const { data, error } = await supabase
                .from('platform_config')
                .select('*')
                .eq('category', category)
                .order('key', { ascending: true });

            if (error) throw error;

            return data || [];
        } catch (error) {
            logger.error('Failed to fetch configs by category', error as Record<string, unknown>);
            throw error;
        }
    }

    /**
     * Get single configuration value
     */
    static async getConfig(key: string): Promise<string | null> {
        try {
            const { data, error } = await supabase
                .from('platform_config')
                .select('value')
                .eq('key', key)
                .single();

            if (error) throw error;

            return data?.value || null;
        } catch (error) {
            logger.error('Failed to fetch config', error as Record<string, unknown>);
            return null;
        }
    }

    /**
     * Update configuration value
     */
    static async updateConfig(
        key: string,
        value: string,
        userId: string
    ): Promise<{ success: boolean; error?: string }> {
        try {
            const { error } = await supabase
                .from('platform_config')
                .update({
                    value,
                    updated_by: userId,
                    updated_at: new Date().toISOString(),
                })
                .eq('key', key);

            if (error) throw error;

            // Log the change
            await AuditLogger.log({
                entityType: 'user',
                entityId: userId,
                action: 'updated',
                actorUserId: userId,
                actorType: 'admin',
                metadata: {
                    configKey: key,
                    action: 'config_updated',
                },
            });

            logger.info('Config updated', { key, userId });
            return { success: true };
        } catch (error: unknown) {
            logger.error('Failed to update config', error as Record<string, unknown>);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
    }

    /**
     * Update multiple configurations
     */
    static async updateConfigs(
        configs: ConfigUpdate[],
        userId: string
    ): Promise<{ success: boolean; error?: string }> {
        try {
            for (const config of configs) {
                await this.updateConfig(config.key, config.value, userId);
            }

            return { success: true };
        } catch (error: unknown) {
            logger.error('Failed to update configs', error as Record<string, unknown>);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
    }

    /**
     * Get white label settings
     */
    static async getWhiteLabelSettings(): Promise<WhiteLabelSettings | null> {
        try {
            const { data, error } = await supabase
                .from('white_label_settings')
                .select('*')
                .single();

            if (error) throw error;

            return data;
        } catch (error) {
            logger.error('Failed to fetch white label settings', error as Record<string, unknown>);
            return null;
        }
    }

    /**
     * Update white label settings
     */
    static async updateWhiteLabelSettings(
        settings: Partial<WhiteLabelSettings>,
        userId: string
    ): Promise<{ success: boolean; error?: string }> {
        try {
            const { error } = await supabase
                .from('white_label_settings')
                .update({
                    ...settings,
                    updated_by: userId,
                    updated_at: new Date().toISOString(),
                })
                .eq('id', 1); // Assuming single row

            if (error) throw error;

            // Log the change
            await AuditLogger.log({
                entityType: 'user',
                entityId: userId,
                action: 'updated',
                actorUserId: userId,
                actorType: 'admin',
                metadata: {
                    action: 'white_label_updated',
                    fields: Object.keys(settings),
                },
            });

            logger.info('White label settings updated', { userId });
            return { success: true };
        } catch (error: unknown) {
            logger.error('Failed to update white label settings', error as Record<string, unknown>);
            return { success: false, error: error instanceof Error ? error.message : 'Unknown error occurred' };
        }
    }

    /**
     * Test M-Pesa connection
     */
    static async testMpesaConnection(): Promise<{ success: boolean; message: string }> {
        try {
            // TODO: Implement actual M-Pesa connection test
            // This would attempt to get an OAuth token

            logger.info('Testing M-Pesa connection');

            return {
                success: true,
                message: 'M-Pesa connection test successful (placeholder)',
            };
        } catch (error: any) {
            logger.error('M-Pesa connection test failed', error);
            return {
                success: false,
                message: error.message,
            };
        }
    }

    /**
     * Test email configuration
     */
    static async testEmailConfig(testEmail: string): Promise<{ success: boolean; message: string }> {
        try {
            // TODO: Implement actual email test
            // This would send a test email using the configured SMTP settings

            logger.info('Testing email configuration', { testEmail });

            return {
                success: true,
                message: `Test email sent to ${testEmail} (placeholder)`,
            };
        } catch (error: any) {
            logger.error('Email configuration test failed', error);
            return {
                success: false,
                message: error.message,
            };
        }
    }

    /**
     * Encrypt sensitive value using AES
     */
    private static encryptValue(value: string): string {
        try {
            if (!value) return '';

            // Use environment variable for key, fallback to a default (but warn)
            const secretKey = import.meta.env.VITE_ENCRYPTION_KEY || 'default-dev-key-change-in-prod';

            if (secretKey === 'default-dev-key-change-in-prod') {
                logger.warn('Using default encryption key. precise VITE_ENCRYPTION_KEY in .env');
            }

            return CryptoJS.AES.encrypt(value, secretKey).toString();
        } catch (error) {
            logger.error('Encryption failed', error as Record<string, unknown>);
            return '';
        }
    }

    /**
     * Decrypt sensitive value using AES
     */
    private static decryptValue(encryptedValue: string): string {
        try {
            if (!encryptedValue) return '';

            const secretKey = import.meta.env.VITE_ENCRYPTION_KEY || 'default-dev-key-change-in-prod';
            const bytes = CryptoJS.AES.decrypt(encryptedValue, secretKey);
            return bytes.toString(CryptoJS.enc.Utf8);
        } catch (error) {
            logger.error('Decryption failed', error as Record<string, unknown>);
            return '';
        }
    }
}
