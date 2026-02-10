import { z } from 'zod';
import { 
  insertChamaSchema, 
  insertProfileSchema,
  chamas, 
  profiles,
  chamaMembers,
  contributions,
  payouts,
  users
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  profiles: {
    get: {
      method: 'GET' as const,
      path: '/api/profiles/me' as const,
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'POST' as const,
      path: '/api/profiles' as const,
      input: insertProfileSchema.omit({ userId: true }),
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  chamas: {
    list: {
      method: 'GET' as const,
      path: '/api/chamas' as const,
      responses: {
        200: z.array(z.custom<typeof chamas.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/chamas' as const,
      input: insertChamaSchema.omit({ ownerId: true }),
      responses: {
        201: z.custom<typeof chamas.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/chamas/:id' as const,
      responses: {
        200: z.custom<typeof chamas.$inferSelect & { members: any[], contributions: any[], payouts: any[] }>(),
        404: errorSchemas.notFound,
      },
    },
    join: {
      method: 'POST' as const,
      path: '/api/chamas/:id/join' as const,
      responses: {
        200: z.custom<typeof chamaMembers.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    contribute: {
      method: 'POST' as const,
      path: '/api/chamas/:id/contribute' as const,
      input: z.object({
        amount: z.coerce.number(),
        phoneNumber: z.string(), // For M-Pesa STK push simulation
      }),
      responses: {
        200: z.object({ success: z.boolean(), message: z.string(), transactionId: z.string() }),
        400: errorSchemas.validation,
      },
    },
    members: {
      method: 'GET' as const,
      path: '/api/chamas/:id/members' as const,
      responses: {
        200: z.array(z.custom<typeof chamaMembers.$inferSelect & { user: typeof users.$inferSelect }>()),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
