/**
 * M-Pesa Payment Service
 * Integration structure for M-Pesa Daraja API
 */

import { supabase } from './supabase';
import { logger } from './logger';
import { AuditLogger } from './audit-logger';

// ============================================================================
// Types
// ============================================================================

export interface MpesaPaymentRequest {
    phoneNumber: string; // Format: 254XXXXXXXXX
    amount: number;
    accountReference: string;
    transactionDesc: string;
}

export interface MpesaPaymentResponse {
    success: boolean;
    transactionId?: string;
    checkoutRequestId?: string;
    error?: string;
}

export interface MpesaCallbackData {
    merchantRequestId: string;
    checkoutRequestId: string;
    resultCode: number;
    resultDesc: string;
    amount?: number;
    mpesaReceiptNumber?: string;
    transactionDate?: string;
    phoneNumber?: string;
}

// ============================================================================
// M-Pesa Service
// ============================================================================

export class MpesaService {
    private static readonly CONSUMER_KEY = import.meta.env.VITE_MPESA_CONSUMER_KEY;
    private static readonly CONSUMER_SECRET = import.meta.env.VITE_MPESA_CONSUMER_SECRET;
    private static readonly BUSINESS_SHORT_CODE = import.meta.env.VITE_MPESA_SHORTCODE;
    private static readonly PASSKEY = import.meta.env.VITE_MPESA_PASSKEY;
    private static readonly CALLBACK_URL = import.meta.env.VITE_MPESA_CALLBACK_URL;
    private static readonly API_URL = import.meta.env.VITE_MPESA_API_URL || 'https://sandbox.safaricom.co.ke';

    /**
     * Generate OAuth access token
     */
    private static async getAccessToken(): Promise<string> {
        // TODO: Implement OAuth token generation
        // This should be done server-side for security
        logger.warn('M-Pesa access token generation not implemented');
        throw new Error('M-Pesa integration not configured');
    }

    /**
     * Generate password for STK Push
     */
    private static generatePassword(): string {
        const timestamp = this.getTimestamp();
        const password = Buffer.from(
            `${this.BUSINESS_SHORT_CODE}${this.PASSKEY}${timestamp}`
        ).toString('base64');
        return password;
    }

    /**
     * Get current timestamp in M-Pesa format
     */
    private static getTimestamp(): string {
        const date = new Date();
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
        return `${year}${month}${day}${hours}${minutes}${seconds}`;
    }

    /**
     * Initiate STK Push for payment
     */
    static async initiatePayment(request: MpesaPaymentRequest): Promise<MpesaPaymentResponse> {
        try {
            // TODO: Implement actual M-Pesa STK Push
            // This is a placeholder structure

            logger.info('Initiating M-Pesa payment', {
                phoneNumber: request.phoneNumber,
                amount: request.amount,
                reference: request.accountReference,
            });

            // Simulate payment initiation
            const checkoutRequestId = `ws_CO_${Date.now()}`;

            // Log payment attempt
            await AuditLogger.log({
                entityType: 'payout',
                entityId: request.accountReference,
                action: 'created',
                actorUserId: 'system',
                actorType: 'system',
                metadata: {
                    phoneNumber: request.phoneNumber,
                    amount: request.amount,
                    checkoutRequestId,
                },
            });

            return {
                success: true,
                checkoutRequestId,
                transactionId: `MPESA_${Date.now()}`,
            };
        } catch (error: any) {
            logger.error('M-Pesa payment initiation failed', error);
            return {
                success: false,
                error: error.message,
            };
        }
    }

    /**
     * Query payment status
     */
    static async queryPaymentStatus(checkoutRequestId: string): Promise<{
        success: boolean;
        status?: 'pending' | 'completed' | 'failed';
        error?: string;
    }> {
        try {
            // TODO: Implement actual M-Pesa query
            logger.info('Querying M-Pesa payment status', { checkoutRequestId });

            // Simulate status query
            return {
                success: true,
                status: 'pending',
            };
        } catch (error: any) {
            logger.error('M-Pesa status query failed', error);
            return {
                success: false,
                error: error.message,
            };
        }
    }

    /**
     * Handle M-Pesa callback
     */
    static async handleCallback(callbackData: MpesaCallbackData): Promise<void> {
        try {
            logger.info('Processing M-Pesa callback', {
                checkoutRequestId: callbackData.checkoutRequestId,
                resultCode: callbackData.resultCode,
            });

            const success = callbackData.resultCode === 0;

            // Update payout status in database
            if (success && callbackData.mpesaReceiptNumber) {
                // TODO: Update payout record with transaction details
                await AuditLogger.log({
                    entityType: 'payout',
                    entityId: callbackData.merchantRequestId,
                    action: 'updated',
                    actorUserId: 'system',
                    actorType: 'system',
                    metadata: {
                        status: 'completed',
                        mpesaReceiptNumber: callbackData.mpesaReceiptNumber,
                        transactionDate: callbackData.transactionDate,
                        amount: callbackData.amount,
                    },
                });
            } else {
                // Payment failed
                await AuditLogger.log({
                    entityType: 'payout',
                    entityId: callbackData.merchantRequestId,
                    action: 'updated',
                    actorUserId: 'system',
                    actorType: 'system',
                    metadata: {
                        status: 'failed',
                        resultDesc: callbackData.resultDesc,
                    },
                });
            }
        } catch (error) {
            logger.error('M-Pesa callback processing failed', error);
        }
    }

    /**
     * Validate phone number format
     */
    static validatePhoneNumber(phone: string): boolean {
        // M-Pesa requires format: 254XXXXXXXXX
        const regex = /^254[17]\d{8}$/;
        return regex.test(phone);
    }

    /**
     * Format phone number for M-Pesa
     */
    static formatPhoneNumber(phone: string): string {
        // Remove any spaces, dashes, or plus signs
        let cleaned = phone.replace(/[\s\-+]/g, '');

        // If starts with 0, replace with 254
        if (cleaned.startsWith('0')) {
            cleaned = '254' + cleaned.substring(1);
        }

        // If starts with +254, remove the plus
        if (cleaned.startsWith('+254')) {
            cleaned = cleaned.substring(1);
        }

        return cleaned;
    }
}
