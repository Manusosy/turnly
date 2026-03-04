/**
 * Logger Service
 * Provides environment-aware logging with different levels
 * Production-safe: No console.log in production builds
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

// Proper type for log data instead of 'any'
type LogData = Record<string, unknown> | Error | string | number | boolean | null | undefined;

interface LogEntry {
    level: LogLevel;
    message: string;
    data?: LogData;
    timestamp: string;
}

class LoggerService {
    private isDevelopment = import.meta.env.DEV;
    private logs: LogEntry[] = [];
    private maxLogs = 1000; // Keep last 1000 logs in memory

    /**
     * Log debug information (development only)
     */
    debug(message: string, data?: LogData): void {
        if (this.isDevelopment) {
            this.log('debug', message, data);
            // Only log to console in development mode
            if (typeof window !== 'undefined' && window.console) {
                window.console.debug(`[DEBUG] ${message}`, data ?? '');
            }
        }
    }

    /**
     * Log informational messages
     */
    info(message: string, data?: LogData): void {
        this.log('info', message, data);
        if (this.isDevelopment && typeof window !== 'undefined' && window.console) {
            window.console.info(`[INFO] ${message}`, data ?? '');
        }
    }

    /**
     * Log warnings
     */
    warn(message: string, data?: LogData): void {
        this.log('warn', message, data);
        if (typeof window !== 'undefined' && window.console) {
            window.console.warn(`[WARN] ${message}`, data ?? '');
        }
    }

    /**
     * Log errors
     */
    error(message: string, error?: LogData): void {
        this.log('error', message, error);
        if (typeof window !== 'undefined' && window.console) {
            window.console.error(`[ERROR] ${message}`, error ?? '');
        }

        // In production, send to error tracking service (e.g., Sentry)
        if (!this.isDevelopment && typeof window !== 'undefined') {
            // TODO: Integrate with Sentry or similar service
            // Sentry.captureException(error, { extra: { message } });
        }
    }

    /**
     * Internal log method
     */
    private log(level: LogLevel, message: string, data?: LogData): void {
        const entry: LogEntry = {
            level,
            message,
            data,
            timestamp: new Date().toISOString(),
        };

        this.logs.push(entry);

        // Keep only the last maxLogs entries
        if (this.logs.length > this.maxLogs) {
            this.logs.shift();
        }
    }

    /**
     * Get recent logs (for debugging)
     */
    getRecentLogs(count: number = 50): LogEntry[] {
        return this.logs.slice(-count);
    }

    /**
     * Clear all logs
     */
    clearLogs(): void {
        this.logs = [];
    }

    /**
     * Export logs as JSON (for debugging)
     */
    exportLogs(): string {
        return JSON.stringify(this.logs, null, 2);
    }
}

// Export singleton instance
export const logger = new LoggerService();
