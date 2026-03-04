import { supabase } from './supabase';

/**
 * Audit Logger Service
 * Provides comprehensive audit trail for all critical operations
 */

export interface AuditLogEntry {
    entityType: 'chama' | 'member' | 'contribution' | 'payout' | 'user' | 'kyc';
    entityId: number | string;
    action: 'created' | 'updated' | 'deleted' | 'state_transition' | 'approved' | 'rejected';
    actorUserId: string;
    actorType?: 'user' | 'admin' | 'system';
    oldState?: Record<string, any>;
    newState?: Record<string, any>;
    metadata?: Record<string, any>;
}

export class AuditLogger {
    /**
     * Log an audit event to the database
     */
    static async log(entry: AuditLogEntry): Promise<void> {
        try {
            const { error } = await supabase
                .from('audit_log')
                .insert({
                    entity_type: entry.entityType,
                    entity_id: entry.entityId.toString(),
                    action: entry.action,
                    actor_user_id: entry.actorUserId,
                    actor_type: entry.actorType || 'user',
                    old_state: entry.oldState || null,
                    new_state: entry.newState || null,
                    metadata: entry.metadata || null,
                    created_at: new Date().toISOString(),
                });

            if (error) {
                console.error('[AUDIT LOG ERROR]', error);
                // Don't throw - audit logging should not break application flow
                // But log to error tracking service in production
            }
        } catch (error) {
            console.error('[AUDIT LOG EXCEPTION]', error);
        }
    }

    /**
     * Log a state transition
     */
    static async logStateTransition(
        entityType: 'chama' | 'member',
        entityId: number,
        fromState: string,
        toState: string,
        actorUserId: string,
        reason?: string
    ): Promise<void> {
        await this.log({
            entityType,
            entityId,
            action: 'state_transition',
            actorUserId,
            oldState: { status: fromState },
            newState: { status: toState },
            metadata: reason ? { reason } : undefined,
        });
    }

    /**
     * Log a payout operation
     */
    static async logPayout(
        payoutId: number,
        action: 'created' | 'approved' | 'rejected' | 'executed',
        actorUserId: string,
        metadata?: Record<string, any>
    ): Promise<void> {
        await this.log({
            entityType: 'payout',
            entityId: payoutId,
            action: action === 'created' ? 'created' : action === 'executed' ? 'updated' : 'approved',
            actorUserId,
            actorType: action === 'approved' || action === 'rejected' ? 'admin' : 'user',
            metadata,
        });
    }

    /**
     * Log KYC approval/rejection
     */
    static async logKYC(
        userId: string,
        action: 'approved' | 'rejected',
        adminUserId: string,
        tier: number
    ): Promise<void> {
        await this.log({
            entityType: 'kyc',
            entityId: userId,
            action,
            actorUserId: adminUserId,
            actorType: 'admin',
            metadata: { tier },
        });
    }

    /**
     * Log contribution
     */
    static async logContribution(
        contributionId: number,
        chamaId: number,
        memberId: number,
        amount: number,
        actorUserId: string
    ): Promise<void> {
        await this.log({
            entityType: 'contribution',
            entityId: contributionId,
            action: 'created',
            actorUserId,
            metadata: { chamaId, memberId, amount },
        });
    }

    /**
     * Get audit logs for an entity
     */
    static async getLogsForEntity(
        entityType: string,
        entityId: number | string,
        limit: number = 50
    ): Promise<any[]> {
        const { data, error } = await supabase
            .from('audit_log')
            .select('*')
            .eq('entity_type', entityType)
            .eq('entity_id', entityId.toString())
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) {
            console.error('[AUDIT LOG FETCH ERROR]', error);
            return [];
        }

        return data || [];
    }

    /**
     * Get recent audit logs (for admin dashboard)
     */
    static async getRecentLogs(limit: number = 100): Promise<any[]> {
        const { data, error } = await supabase
            .from('audit_log')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(limit);

        if (error) {
            console.error('[AUDIT LOG FETCH ERROR]', error);
            return [];
        }

        return data || [];
    }
}
