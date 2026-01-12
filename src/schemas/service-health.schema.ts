import { z } from 'zod';

/**
 * Schema for Kubernetes service health status
 * Used by getServiceHealth tool and validated by agents
 */
export const serviceHealthSchema = z.object({
  status: z
    .enum(['healthy', 'unhealthy', 'degraded', 'unknown'])
    .describe('Overall service health status'),

  replicas: z
    .object({
      desired: z.number().int().min(0).describe('Desired number of replicas'),
      ready: z.number().int().min(0).describe('Number of ready replicas'),
      available: z.number().int().min(0).describe('Number of available replicas'),
    })
    .describe('Replica status for the service'),

  cpu: z
    .object({
      usage: z.string().describe('Current CPU usage (e.g., "450m")'),
      limit: z.string().describe('CPU limit (e.g., "500m")'),
      utilizationPercent: z
        .number()
        .min(0)
        .max(100)
        .optional()
        .describe('CPU utilization as percentage'),
    })
    .describe('CPU resource metrics'),

  memory: z
    .object({
      usage: z.string().describe('Current memory usage (e.g., "850Mi")'),
      limit: z.string().describe('Memory limit (e.g., "1Gi")'),
      utilizationPercent: z
        .number()
        .min(0)
        .max(100)
        .optional()
        .describe('Memory utilization as percentage'),
    })
    .describe('Memory resource metrics'),

  readiness: z
    .enum(['ready', 'degraded', 'not_ready'])
    .describe('Readiness probe status'),

  timestamp: z
    .string()
    .datetime()
    .optional()
    .describe('Timestamp of health check'),
});

export type ServiceHealth = z.infer<typeof serviceHealthSchema>;

/**
 * Response schema for getServiceHealth tool
 */
export const serviceHealthResponseSchema = z.object({
  success: z.boolean(),
  data: serviceHealthSchema.optional(),
  error: z.string().optional(),
  code: z.string().optional(),
});

export type ServiceHealthResponse = z.infer<typeof serviceHealthResponseSchema>;
