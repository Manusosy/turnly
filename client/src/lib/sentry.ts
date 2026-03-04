import { logger } from './logger';

/**
 * Sentry Error Tracking Service (Placeholder)
 * 
 * This service provides a structure for Sentry integration.
 * To enable Sentry:
 * 1. Install @sentry/react and @sentry/tracing
 * 2. Configure DSN in environment variables
 * 3. Initialize in main.tsx
 */

export const SentryService = {
    /**
     * Initialize Sentry
     */
    init: () => {
        const dsn = import.meta.env.VITE_SENTRY_DSN;
        if (!dsn) {
            logger.info('Sentry DSN not found, error tracking disabled');
            return;
        }

        // Sentry.init({
        //   dsn,
        //   integrations: [new Sentry.BrowserTracing()],
        //   tracesSampleRate: 1.0,
        // });
        logger.info('Sentry initialized');
    },

    /**
     * Capture exception
     */
    captureException: (error: unknown, context?: Record<string, unknown>) => {
        // if (import.meta.env.VITE_SENTRY_DSN) {
        //   Sentry.captureException(error, { extra: context });
        // }
        logger.error('Exception captured', { error, ...context });
    },

    /**
     * Capture message
     */
    captureMessage: (message: string, level: 'info' | 'warning' | 'error' = 'info') => {
        // if (import.meta.env.VITE_SENTRY_DSN) {
        //   Sentry.captureMessage(message, level);
        // }
        logger.info(`[${level.toUpperCase()}] ${message}`);
    }
};
